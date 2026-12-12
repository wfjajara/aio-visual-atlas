'use strict';

/**
 * GitHub inventory collector (GHCLI-001a).
 *
 * Read-only by construction: every call goes through the injected runner as
 * `gh api <path>` GETs or `gh --version` / `gh auth status` preflight checks.
 * No secret or variable values are ever requested in this slice.
 */

const { execFile } = require('child_process');
const { redactUrl } = require('./redact');
const { analyzeWorkflowContent } = require('./rules');

const PER_PAGE = 100;
const MAX_PAGES = 200;

class GhUnavailableError extends Error {
  constructor(message, cause) {
    super(message);
    this.name = 'GhUnavailableError';
    this.code = 'GH_UNAVAILABLE';
    this.cause = cause;
  }
}

class GhUnauthenticatedError extends Error {
  constructor(message) {
    super(message);
    this.name = 'GhUnauthenticatedError';
    this.code = 'GH_UNAUTHENTICATED';
  }
}

class CollectorError extends Error {
  constructor(endpoint, status, detail) {
    super(`gh api ${endpoint} failed${status ? ` (HTTP ${status})` : ''}: ${detail}`);
    this.name = 'CollectorError';
    this.code = 'COLLECTOR_ERROR';
    this.endpoint = endpoint;
    this.status = status;
  }
}

function defaultRunner(args) {
  return new Promise((resolve, reject) => {
    execFile('gh', args, { maxBuffer: 64 * 1024 * 1024, windowsHide: true }, (err, stdout, stderr) => {
      if (err && err.code === 'ENOENT') {
        const spawnErr = new Error('spawn gh ENOENT');
        spawnErr.code = 'ENOENT';
        reject(spawnErr);
        return;
      }
      const status = err ? (typeof err.code === 'number' ? err.code : 1) : 0;
      resolve({ status, stdout: stdout || '', stderr: stderr || '' });
    });
  });
}

function httpStatusFrom(text) {
  const match = /HTTP (\d{3})/.exec(text || '');
  return match ? Number(match[1]) : null;
}

function slimUser(user) {
  if (!user || typeof user !== 'object') return null;
  return {
    login: user.login || null,
    name: user.name || null,
    type: user.type || null,
    html_url: user.html_url || null,
    public_repos: typeof user.public_repos === 'number' ? user.public_repos : null,
    created_at: user.created_at || null,
  };
}

function slimOrg(org) {
  if (!org || typeof org !== 'object') return null;
  return {
    login: org.login || null,
    name: org.name || null,
    html_url: org.html_url || null,
    description: org.description || null,
  };
}

function slimMembership(membership) {
  if (!membership || typeof membership !== 'object') return null;
  const org = membership.organization || {};
  return {
    organization: { login: org.login || null, html_url: org.html_url || null },
    role: membership.role || null,
    state: membership.state || null,
  };
}

function slimRepo(repo) {
  if (!repo || typeof repo !== 'object') return null;
  const owner = repo.owner || {};
  return {
    id: repo.id || null,
    name: repo.name || null,
    full_name: repo.full_name || null,
    html_url: repo.html_url || null,
    description: repo.description || null,
    homepage: repo.homepage || null,
    private: Boolean(repo.private),
    fork: Boolean(repo.fork),
    archived: Boolean(repo.archived),
    disabled: Boolean(repo.disabled),
    language: repo.language || null,
    default_branch: repo.default_branch || null,
    topics: Array.isArray(repo.topics) ? repo.topics : [],
    license: repo.license ? { spdx_id: repo.license.spdx_id || null, name: repo.license.name || null } : null,
    owner: { login: owner.login || null, type: owner.type || null, html_url: owner.html_url || null },
    permissions: repo.permissions || null,
    created_at: repo.created_at || null,
    updated_at: repo.updated_at || null,
    pushed_at: repo.pushed_at || null,
    size: typeof repo.size === 'number' ? repo.size : null,
    stargazers_count: repo.stargazers_count || 0,
    forks_count: repo.forks_count || 0,
    watchers_count: repo.watchers_count || 0,
    open_issues_count: repo.open_issues_count || 0,
    has_issues: Boolean(repo.has_issues),
    has_wiki: Boolean(repo.has_wiki),
    has_projects: Boolean(repo.has_projects),
    has_discussions: Boolean(repo.has_discussions),
    has_pages: Boolean(repo.has_pages),
    allow_forking: Boolean(repo.allow_forking),
    allow_merge_commit: Boolean(repo.allow_merge_commit),
    allow_squash_merge: Boolean(repo.allow_squash_merge),
    allow_rebase_merge: Boolean(repo.allow_rebase_merge),
    delete_branch_on_merge: Boolean(repo.delete_branch_on_merge),
    web_commit_signoff_required: Boolean(repo.web_commit_signoff_required),
    is_template: Boolean(repo.is_template),
  };
}

function createCollector(runner = defaultRunner) {
  async function run(args) {
    try {
      return await runner(args);
    } catch (err) {
      if (err && err.code === 'ENOENT') {
        throw new GhUnavailableError(
          'GitHub CLI (`gh`) was not found in PATH. Install it and run `gh auth login`, then retry.',
          err,
        );
      }
      throw err;
    }
  }

  async function preflight() {
    const version = await run(['--version']);
    if (version.status !== 0) {
      throw new GhUnavailableError(
        `GitHub CLI (gh) is not usable: ${String(version.stderr || version.stdout || 'unknown error').trim()}`,
      );
    }
    const auth = await run(['auth', 'status']);
    if (auth.status !== 0) {
      throw new GhUnauthenticatedError(
        'GitHub CLI is not authenticated. Run `gh auth login` (scopes: repo, read:org) and retry.',
      );
    }
  }

  async function apiJson(endpoint) {
    const res = await run(['api', endpoint]);
    if (res.status !== 0) {
      throw new CollectorError(endpoint, httpStatusFrom(res.stderr) || httpStatusFrom(res.stdout), String(res.stderr || res.stdout || '').trim().slice(0, 300));
    }
    try {
      return res.stdout.trim() ? JSON.parse(res.stdout) : {};
    } catch (parseErr) {
      throw new CollectorError(endpoint, res.status, `invalid JSON response: ${parseErr.message}`);
    }
  }

  async function bestEffort(endpoint, slimFn, fallbackValue = null) {
    try {
      const data = await apiJson(endpoint);
      return { value: slimFn(data), error: null };
    } catch (err) {
      return {
        value: fallbackValue,
        error: { endpoint, status: err.status || null, message: err.message },
      };
    }
  }

  async function listRepos({ org, limit }) {
    const base = org
      ? `orgs/${encodeURIComponent(org)}/repos?per_page=${PER_PAGE}&sort=updated&direction=desc`
      : `user/repos?affiliation=owner,collaborator,organization_member&visibility=all&sort=updated&direction=desc&per_page=${PER_PAGE}`;
    const repos = [];
    let truncated = false;
    for (let page = 1; ; page += 1) {
      const items = await apiJson(`${base}&page=${page}`);
      if (!Array.isArray(items)) {
        throw new CollectorError(`${base}&page=${page}`, 200, 'expected a JSON array of repositories');
      }
      repos.push(...items);
      if (limit && repos.length >= limit) return { repos: repos.slice(0, limit).map(slimRepo), truncated: false };
      if (items.length < PER_PAGE) break;
      if (page >= MAX_PAGES) {
        // One probe page past the cap distinguishes "exactly at cap" from truncated.
        const extra = await apiJson(`${base}&page=${page + 1}`);
        truncated = Array.isArray(extra) && extra.length > 0;
        break;
      }
    }
    return { repos: repos.map(slimRepo), truncated };
  }

  async function collectInventory({ org = null, limit = null } = {}) {
    await preflight();
    const errors = [];
    const user = slimUser(await apiJson('user'));

    const orgsResult = await bestEffort('user/orgs', (data) => (Array.isArray(data) ? data : []).map(slimOrg).filter(Boolean), []);
    if (orgsResult.error) errors.push(orgsResult.error);
    const membershipsResult = await bestEffort('user/memberships/orgs', (data) => (Array.isArray(data) ? data : []).map(slimMembership).filter(Boolean), []);
    if (membershipsResult.error) errors.push(membershipsResult.error);

    const listed = await listRepos({ org, limit });
    const repos = listed.repos;
    if (listed.truncated) {
      errors.push({
        endpoint: org ? `orgs/${org}/repos` : 'user/repos',
        status: null,
        message: `pagination truncated at MAX_PAGES=${MAX_PAGES} (${repos.length} repositories collected)`,
      });
    }

    const rateResult = await bestEffort('rate_limit', (data) => (data && data.resources && data.resources.core) || null, null);
    if (rateResult.error) errors.push(rateResult.error);

    return {
      user,
      orgs: orgsResult.value || [],
      memberships: membershipsResult.value || [],
      repos,
      rate_limit_core: rateResult.value || null,
      errors,
    };
  }

  async function apiCall(endpoint) {
    const res = await run(['api', endpoint]);
    const httpStatus = httpStatusFrom(res.stderr) || httpStatusFrom(res.stdout) || (res.status === 0 ? 200 : res.status);
    let data = null;
    if (res.stdout && res.stdout.trim()) {
      try {
        data = JSON.parse(res.stdout);
      } catch {
        data = null;
      }
    }
    return {
      status: httpStatus,
      data,
      errorMessage: res.status !== 0 ? String(res.stderr || res.stdout || '').trim().slice(0, 300) : null,
    };
  }

  async function probe(endpoint) {
    const res = await apiCall(endpoint);
    return { status: res.status, data: res.data, message: res.data && res.data.message ? res.data.message : res.errorMessage };
  }

  async function pagedList(endpoint, slimFn) {
    const sep = endpoint.includes('?') ? '&' : '?';
    const items = [];
    for (let page = 1; page <= MAX_PAGES; page += 1) {
      const pageItems = await apiJson(`${endpoint}${sep}per_page=${PER_PAGE}&page=${page}`);
      if (!Array.isArray(pageItems)) {
        throw new CollectorError(`${endpoint}&page=${page}`, 200, 'expected a JSON array');
      }
      items.push(...pageItems);
      if (pageItems.length < PER_PAGE) break;
    }
    return slimFn ? items.map(slimFn).filter((x) => x !== null && x !== undefined) : items;
  }

  async function cursorPages(endpoint) {
    // Dependabot alerts use cursor pagination (Link header); `page` is rejected (HTTP 400).
    let url = endpoint;
    const items = [];
    let status = 200;
    for (let i = 0; i < 20; i += 1) {
      const res = await run(['api', '-i', url]);
      // gh -i separates headers from body with a blank line: LF on POSIX, CRLF on Windows.
      const sepMatch = /\r?\n\r?\n/.exec(res.stdout);
      const head = sepMatch ? res.stdout.slice(0, sepMatch.index) : '';
      const body = sepMatch ? res.stdout.slice(sepMatch.index + sepMatch[0].length) : res.stdout;
      const statusMatch = /^HTTP\/[\d.]+ (\d{3})/m.exec(head);
      status = statusMatch ? Number(statusMatch[1]) : res.status === 0 ? 200 : res.status;
      if (status >= 400) {
        let message = body.trim().slice(0, 200);
        try {
          message = JSON.parse(body).message || message;
        } catch {
          /* keep raw body snippet */
        }
        return { status, items, message };
      }
      let parsed;
      try {
        parsed = body.trim() ? JSON.parse(body) : [];
      } catch (parseErr) {
        throw new CollectorError(url, status, `invalid JSON in cursor page: ${parseErr.message}`);
      }
      if (!Array.isArray(parsed)) return { status, items, message: 'expected a JSON array' };
      items.push(...parsed);
      const nextMatch = /<([^>]+)>;\s*rel="next"/.exec(head);
      if (!nextMatch) break;
      url = nextMatch[1];
    }
    return { status, items };
  }

  async function textContent(endpoint) {
    const res = await run(['api', '-H', 'Accept: application/vnd.github.raw', endpoint]);
    if (res.status !== 0) {
      throw new CollectorError(endpoint, httpStatusFrom(res.stderr) || res.status, String(res.stderr || '').trim().slice(0, 200));
    }
    return res.stdout;
  }

  async function section(fn, fallback) {
    try {
      return await fn();
    } catch (err) {
      return fallback(err);
    }
  }

  const probeFallback = (err) => ({ status: err.status || null, message: err.message });

  async function collectRepoAudit(fullName, meta, { deep = false } = {}) {
    const enc = fullName;
    const defaultBranch = meta.default_branch || 'main';
    const audit = { full_name: fullName };

    const prot = await probe(`repos/${enc}/branches/${encodeURIComponent(defaultBranch)}/protection`);
    audit.protection = prot.status === 200 ? { status: 200, data: prot.data } : { status: prot.status, message: prot.message };
    const rulesetsRes = await probe(`repos/${enc}/rulesets`);
    audit.rulesets = rulesetsRes.status === 200 && Array.isArray(rulesetsRes.data)
      ? { status: 200, count: rulesetsRes.data.length }
      : { status: rulesetsRes.status, message: rulesetsRes.message };
    audit.vulnerability_alerts = { status: (await probe(`repos/${enc}/vulnerability-alerts`)).status };
    audit.automated_security_fixes = { status: (await probe(`repos/${enc}/automated-security-fixes`)).status };
    const sbomRes = await probe(`repos/${enc}/dependency-graph/sbom`);
    audit.sbom = sbomRes.status === 200 && sbomRes.data && sbomRes.data.sbom
      ? { status: 200, packages_count: (sbomRes.data.sbom.packages || []).length }
      : { status: sbomRes.status, message: sbomRes.message };

    const depCursor = await cursorPages(`repos/${enc}/dependabot/alerts?state=open&per_page=100`);
    audit.dependabot_alerts = depCursor.status === 200
      ? {
        status: 200,
        alerts: depCursor.items.map((x) => ({
          number: x.number || null,
          severity: ((x.security_advisory || {}).severity || null),
          ecosystem: ((x.dependency || {}).package || {}).ecosystem || null,
          package: ((x.dependency || {}).package || {}).name || null,
          state: x.state || null,
          created_at: x.created_at || null,
          html_url: x.html_url || null,
        })),
      }
      : { status: depCursor.status, message: depCursor.message || null };

    audit.secret_scanning_alerts = await section(async () => ({
      status: 200,
      alerts: await pagedList(`repos/${enc}/secret-scanning/alerts?state=open`, (x) => ({
        number: x.number || null, secret_type: x.secret_type || null, state: x.state || null, created_at: x.created_at || null, validities: x.validities || null,
      })),
    }), probeFallback);
    audit.code_scanning_alerts = await section(async () => ({
      status: 200,
      alerts: await pagedList(`repos/${enc}/code-scanning/alerts?state=open`, (x) => ({
        number: x.number || null,
        rule_id: (x.rule || {}).id || null,
        severity: (x.rule || {}).severity || null,
        tool: (x.tool || {}).name || null,
        state: x.state || null,
        created_at: x.created_at || null,
      })),
    }), probeFallback);

    const apRes = await probe(`repos/${enc}/actions/permissions`);
    audit.actions_permissions = apRes.status === 200
      ? { status: 200, enabled: apRes.data.enabled, allowed_actions: apRes.data.allowed_actions, sha_pinning_required: apRes.data.sha_pinning_required }
      : { status: apRes.status, message: apRes.message };
    const wpRes = await probe(`repos/${enc}/actions/permissions/workflow`);
    audit.actions_workflow_permissions = wpRes.status === 200
      ? { status: 200, default_workflow_permissions: wpRes.data.default_workflow_permissions, can_approve_pull_request_reviews: wpRes.data.can_approve_pull_request_reviews }
      : { status: wpRes.status, message: wpRes.message };

    const secRes = await probe(`repos/${enc}/actions/secrets?per_page=100`);
    audit.actions_secret_names = secRes.status === 200 && secRes.data
      ? { status: 200, total_count: secRes.data.total_count || 0, names: (secRes.data.secrets || []).map((s) => s.name).filter(Boolean).sort() }
      : { status: secRes.status, message: secRes.message };
    const varRes = await probe(`repos/${enc}/actions/variables?per_page=100`);
    audit.actions_variable_names = varRes.status === 200 && varRes.data
      ? { status: 200, total_count: varRes.data.total_count || 0, names: (varRes.data.variables || []).map((v) => v.name).filter(Boolean).sort() }
      : { status: varRes.status, message: varRes.message };

    const envRes = await probe(`repos/${enc}/environments?per_page=100`);
    audit.environments = envRes.status === 200 && envRes.data
      ? { status: 200, total_count: envRes.data.total_count || 0, names: (envRes.data.environments || []).map((e) => e.name).filter(Boolean) }
      : { status: envRes.status, message: envRes.message };

    audit.hooks = await section(async () => ({
      status: 200,
      hooks: await pagedList(`repos/${enc}/hooks`, (h) => ({
        id: h.id || null,
        name: h.name || null,
        active: h.active,
        events: h.events || [],
        url: redactUrl((h.config || {}).url || null),
        insecure_ssl: (h.config || {}).insecure_ssl || null,
        last_status: (h.last_response || {}).status || null,
        created_at: h.created_at || null,
        updated_at: h.updated_at || null,
      })),
    }), probeFallback);

    audit.deploy_keys = await section(async () => ({
      status: 200,
      keys: await pagedList(`repos/${enc}/keys`, (k) => ({
        id: k.id || null, title: k.title || null, read_only: k.read_only, created_at: k.created_at || null,
      })),
    }), probeFallback);

    const licRes = await probe(`repos/${enc}/license`);
    audit.license_probe = licRes.status === 200 && licRes.data
      ? { status: 200, spdx_id: (licRes.data.license || {}).spdx_id || null, name: licRes.data.name || null, path: licRes.data.path || null }
      : { status: licRes.status, message: licRes.message };

    const commRes = await probe(`repos/${enc}/community/profile`);
    if (commRes.status === 200 && commRes.data) {
      const files = {};
      for (const [key, val] of Object.entries(commRes.data.files || {})) {
        files[key] = val ? (val.exists !== undefined ? Boolean(val.exists) : Boolean(val.html_url || val.path)) : false;
      }
      audit.community = { status: 200, health_percentage: commRes.data.health_percentage, files };
    } else {
      audit.community = { status: commRes.status, message: commRes.message };
    }

    const rootRes = await probe(`repos/${enc}/contents?ref=${encodeURIComponent(defaultBranch)}`);
    audit.contents_root = rootRes.status === 200 && Array.isArray(rootRes.data)
      ? { status: 200, names: rootRes.data.map((x) => x.name).filter(Boolean).sort() }
      : { status: rootRes.status, message: rootRes.message };
    const ghDirRes = await probe(`repos/${enc}/contents/.github?ref=${encodeURIComponent(defaultBranch)}`);
    audit.github_dir = ghDirRes.status === 200 && Array.isArray(ghDirRes.data)
      ? { status: 200, names: ghDirRes.data.map((x) => x.name).filter(Boolean).sort() }
      : { status: ghDirRes.status, message: ghDirRes.message };

    audit.collaborators = await section(
      () => pagedList(`repos/${enc}/collaborators?affiliation=all`, (c) => ({ login: c.login || null, type: c.type || null, permissions: c.permissions || null })),
      probeFallback,
    );
    const teamsRes = await probe(`repos/${enc}/teams?per_page=100`);
    audit.teams = teamsRes.status === 200 && Array.isArray(teamsRes.data)
      ? { status: 200, teams: teamsRes.data.map((t) => ({ slug: t.slug || null, name: t.name || null, permission: t.permission || null })) }
      : { status: teamsRes.status, message: teamsRes.message };
    const invRes = await probe(`repos/${enc}/invitations?per_page=100`);
    audit.invitations_count = { status: invRes.status, count: Array.isArray(invRes.data) ? invRes.data.length : null };
    audit.forks_count = { status: 200, count: typeof meta.forks_count === 'number' ? meta.forks_count : 0 };

    audit.open_pulls = await section(
      () => pagedList(`repos/${enc}/pulls?state=open`, (p) => ({
        number: p.number, title: p.title || null, draft: Boolean(p.draft), html_url: p.html_url || null,
        created_at: p.created_at || null, updated_at: p.updated_at || null,
        user: (p.user || {}).login || null,
        head_ref: (p.head || {}).ref || null, head_sha: (p.head || {}).sha || null,
        base_ref: (p.base || {}).ref || null,
        labels: (p.labels || []).map((l) => l.name).filter(Boolean),
      })),
      probeFallback,
    );
    audit.open_issues = await section(async () => {
      const all = await pagedList(`repos/${enc}/issues?state=open`, (i) => (i.pull_request
        ? null
        : {
          number: i.number, title: i.title || null, html_url: i.html_url || null,
          created_at: i.created_at || null, updated_at: i.updated_at || null,
          user: (i.user || {}).login || null,
          labels: (i.labels || []).map((l) => l.name).filter(Boolean),
        }));
      return all;
    }, probeFallback);

    audit.releases = await section(
      () => pagedList(`repos/${enc}/releases`, (r) => ({
        tag_name: r.tag_name || null, name: r.name || null, draft: Boolean(r.draft), prerelease: Boolean(r.prerelease),
        created_at: r.created_at || null, published_at: r.published_at || null, html_url: r.html_url || null,
      })),
      probeFallback,
    );
    audit.tags = await section(
      () => pagedList(`repos/${enc}/tags`, (t) => t.name || null),
      probeFallback,
    );

    const searchDefs = [
      ['merged_prs', 'is:pr+is:merged'],
      ['closed_prs_total', 'is:pr+is:closed'],
      ['closed_issues', 'is:issue+is:closed'],
      ['open_issues_search', 'is:issue+is:open'],
    ];
    audit.search_counts = {};
    for (const [label, q] of searchDefs) {
      const res = await probe(`search/issues?q=repo:${enc}+${q}&per_page=1`);
      audit.search_counts[label] = { status: res.status, total: res.status === 200 && res.data ? (res.data.total_count ?? null) : null };
    }

    const wfRes = await probe(`repos/${enc}/actions/workflows?per_page=100`);
    audit.workflows = wfRes.status === 200 && wfRes.data
      ? {
        status: 200,
        total_count: wfRes.data.total_count || 0,
        workflows: (wfRes.data.workflows || []).map((w) => ({ name: w.name || null, path: w.path || null, state: w.state || null })),
      }
      : { status: wfRes.status, message: wfRes.message };

    if (deep) {
      const pullsForDetail = Array.isArray(audit.open_pulls) ? audit.open_pulls : [];
      const details = [];
      for (const pull of pullsForDetail) {
        const detailRes = await probe(`repos/${enc}/pulls/${pull.number}`);
        const d = detailRes.status === 200 && detailRes.data ? detailRes.data : {};
        let checks = null;
        const headSha = (d.head || {}).sha || pull.head_sha || null;
        if (headSha) {
          const crRes = await probe(`repos/${enc}/commits/${headSha}/check-runs?per_page=100`);
          if (crRes.status === 200 && crRes.data) {
            const runs = crRes.data.check_runs || [];
            const byConclusion = {};
            const failing = [];
            for (const r of runs) {
              const c = r.conclusion || r.status || 'unknown';
              byConclusion[c] = (byConclusion[c] || 0) + 1;
              if (['failure', 'timed_out', 'cancelled', 'action_required'].includes(r.conclusion)) {
                failing.push({ name: r.name || null, conclusion: r.conclusion, status: r.status || null });
              }
            }
            checks = { total_count: crRes.data.total_count ?? runs.length, by_conclusion: byConclusion, failing };
          } else {
            checks = { status: crRes.status, error: crRes.message || null };
          }
        }
        details.push({
          number: pull.number,
          title: pull.title,
          html_url: pull.html_url,
          draft: pull.draft,
          created_at: pull.created_at,
          updated_at: pull.updated_at,
          age_days: null,
          user: pull.user,
          head_ref: (d.head || {}).ref || pull.head_ref,
          head_sha: headSha,
          base_ref: (d.base || {}).ref || pull.base_ref,
          mergeable: d.mergeable === undefined ? null : d.mergeable,
          mergeable_state: d.mergeable_state || null,
          commits: d.commits === undefined ? null : d.commits,
          additions: d.additions === undefined ? null : d.additions,
          deletions: d.deletions === undefined ? null : d.deletions,
          changed_files: d.changed_files === undefined ? null : d.changed_files,
          requested_reviewers: (d.requested_reviewers || []).map((u) => u.login).filter(Boolean),
          checks,
        });
      }
      audit.open_pr_details = details;

      const branchList = await section(
        () => pagedList(`repos/${enc}/branches`, (b) => ({ name: b.name || null, protected: Boolean(b.protected), sha: (b.commit || {}).sha || null })),
        probeFallback,
      );
      if (Array.isArray(branchList)) {
        const withDates = [];
        for (const b of branchList) {
          let commitDate = null;
          if (b.sha) {
            const cRes = await probe(`repos/${enc}/commits/${b.sha}`);
            commitDate = cRes.status === 200 && cRes.data ? ((cRes.data.commit || {}).committer || {}).date || null : null;
          }
          withDates.push({ ...b, commit_date: commitDate });
        }
        audit.branches_detail = withDates;
      } else {
        audit.branches_detail = branchList;
      }

      const runsRes = await probe(`repos/${enc}/actions/runs?per_page=100`);
      if (runsRes.status === 200 && runsRes.data && Array.isArray(runsRes.data.workflow_runs)) {
        const byConclusion = {};
        const failCounts = {};
        for (const r of runsRes.data.workflow_runs) {
          const c = r.conclusion || r.status || 'unknown';
          byConclusion[c] = (byConclusion[c] || 0) + 1;
          if (r.conclusion === 'failure' || r.conclusion === 'timed_out') failCounts[r.name] = (failCounts[r.name] || 0) + 1;
        }
        audit.runs_sample = {
          status: 200,
          total_count_all: runsRes.data.total_count || 0,
          sample_size: runsRes.data.workflow_runs.length,
          by_conclusion: byConclusion,
          top_failing_workflows: Object.entries(failCounts).sort((a, b) => b[1] - a[1]).slice(0, 5),
          recent_5: runsRes.data.workflow_runs.slice(0, 5).map((r) => ({
            name: r.name || null, conclusion: r.conclusion || null, status: r.status || null,
            head_branch: r.head_branch || null, event: r.event || null, created_at: r.created_at || null, html_url: r.html_url || null,
          })),
        };
      } else {
        audit.runs_sample = { status: runsRes.status, message: runsRes.message };
      }

      const statics = [];
      for (const wf of (audit.workflows && audit.workflows.workflows) || []) {
        if (!wf.path) continue;
        try {
          const text = await textContent(`repos/${enc}/contents/${wf.path}`);
          statics.push(analyzeWorkflowContent(text, wf.path));
        } catch (err) {
          statics.push({ path: wf.path, error_status: err.status || null, error: err.message });
        }
      }
      audit.workflows_static = statics;

      const envDetails = [];
      for (const envName of (audit.environments && audit.environments.names) || []) {
        const eRes = await probe(`repos/${enc}/environments/${encodeURIComponent(envName)}`);
        if (eRes.status === 200 && eRes.data) {
          envDetails.push({
            name: envName,
            protection_rules: (eRes.data.protection_rules || []).map((r) => r.type || null).filter(Boolean),
            deployment_branch_policy: eRes.data.deployment_branch_policy || null,
            can_admins_bypass: eRes.data.can_admins_bypass,
          });
        } else {
          envDetails.push({ name: envName, status: eRes.status, message: eRes.message });
        }
      }
      audit.environments_detail = envDetails;
    }

    return audit;
  }

  async function collectAudit({ org = null, limit = null, deep = false } = {}) {
    const base = await collectInventory({ org, limit });
    const audits = [];
    for (const repo of base.repos) {
      audits.push(await collectRepoAudit(repo.full_name, repo, { deep }));
    }
    return { ...base, audits, deep: Boolean(deep) };
  }

  return { preflight, apiJson, apiCall, probe, listRepos, collectInventory, collectRepoAudit, collectAudit };
}

module.exports = {
  createCollector,
  defaultRunner,
  slimRepo,
  slimUser,
  slimOrg,
  slimMembership,
  CollectorError,
  GhUnavailableError,
  GhUnauthenticatedError,
};
