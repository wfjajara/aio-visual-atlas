'use strict';

/**
 * Inventory report rendering (GHCLI-001a slice).
 * Deterministic: repos sorted by updated_at desc (then full_name), fixed
 * section order, no locale-dependent formatting.
 */

const fs = require('fs');
const path = require('path');

function dateOnly(iso) {
  return iso && String(iso).slice(0, 10) ? String(iso).slice(0, 10) : '—';
}

function escCell(value) {
  if (value === null || value === undefined || value === '') return '—';
  return String(value).replace(/\|/g, '\\|').replace(/\s+/g, ' ').trim().slice(0, 160);
}

function visibilityLabel(repo) {
  let label = repo.private ? 'privado' : 'público';
  if (repo.fork) label += ' (fork)';
  if (repo.archived) label += ' (archived)';
  return label;
}

function sortedRepos(repos) {
  return [...(repos || [])].sort((a, b) => {
    const byUpdated = String(b.updated_at || '').localeCompare(String(a.updated_at || ''));
    if (byUpdated !== 0) return byUpdated;
    return String(a.full_name || '').localeCompare(String(b.full_name || ''));
  });
}

function languageCounts(repos) {
  const counts = {};
  for (const repo of repos) {
    const lang = repo.language || 'null';
    counts[lang] = (counts[lang] || 0) + 1;
  }
  return counts;
}

function renderInventoryMarkdown(document) {
  const repos = sortedRepos(document.repos);
  const user = document.user || {};
  const orgs = Array.isArray(document.orgs) ? document.orgs : [];
  const date = String(document.generated_at_utc || '').slice(0, 10);
  const lines = [];

  lines.push(`# GitHub Inventory — ${date}`);
  lines.push('');
  lines.push(`- Gerado (UTC): \`${document.generated_at_utc}\` via \`gh api\` (somente leitura)`);
  lines.push(`- Conta: **${escCell(user.login)}** (${escCell(user.name)}) — tipo \`${escCell(user.type)}\`, URL: ${escCell(user.html_url)}`);
  lines.push(`- Orgs: **${orgs.length}**; Memberships: **${Array.isArray(document.memberships) ? document.memberships.length : 0}**`);
  lines.push(`- Rate limit core (fim): ${JSON.stringify(document.rate_limit_core || null)}`);
  lines.push(`- Repositórios acessíveis: **${repos.length}**`);
  if (Array.isArray(document.errors) && document.errors.length > 0) {
    lines.push(`- Erros de coleta (não-fatais): ${document.errors.length} — ver seção Erros no JSON`);
  }
  lines.push('');
  lines.push('## Totais');
  lines.push('');
  lines.push(`- Privados: ${repos.filter((r) => r.private).length} | Públicos: ${repos.filter((r) => !r.private).length} | Forks: ${repos.filter((r) => r.fork).length} | Arquivados: ${repos.filter((r) => r.archived).length}`);
  lines.push(`- Linguagens (primária): ${JSON.stringify(languageCounts(repos))}`);
  lines.push(`- Issues abertas (API, inclui PRs; campo open_issues_count): **${repos.reduce((sum, r) => sum + (r.open_issues_count || 0), 0)}**`);
  lines.push('');
  lines.push('## Tabela — todos os repositórios');
  lines.push('');
  lines.push('| Repo | Vis. | Linguagem | Branch padrão | Criado | Último push | ★/⑂ | Issues (API) | Tamanho KB |');
  lines.push('|---|---|---|---|---|---|---|---|---|');
  for (const repo of repos) {
    lines.push(
      `| [${escCell(repo.full_name)}](${repo.html_url || ''}) | ${visibilityLabel(repo)} | ${escCell(repo.language)} | \`${escCell(repo.default_branch)}\` | ${dateOnly(repo.created_at)} | ${dateOnly(repo.pushed_at)} | ${repo.stargazers_count || 0}/${repo.forks_count || 0} | ${repo.open_issues_count || 0} | ${repo.size === null || repo.size === undefined ? '—' : repo.size} |`,
    );
  }
  lines.push('');
  lines.push('## Observações (derivadas dos dados)');
  lines.push('');
  let noted = false;
  for (const repo of repos) {
    if (!repo.language) {
      lines.push(`- \`${escCell(repo.full_name)}\`: linguagem primária \`null\` na API.`);
      noted = true;
    }
    if (repo.default_branch && repo.default_branch !== 'main') {
      lines.push(`- \`${escCell(repo.full_name)}\`: branch padrão é \`${escCell(repo.default_branch)}\` (diferente de \`main\`).`);
      noted = true;
    }
  }
  if (orgs.length === 0) {
    lines.push('- Nenhuma organização/membership retornada para esta conta nas consultas `/user/orgs` e `/user/memberships/orgs`.');
    noted = true;
  }
  if (!noted) lines.push('- Nenhuma observação automática.');
  lines.push('');
  lines.push('---');
  lines.push('Gerado localmente via `gh api` autenticado; nenhum dado foi alterado no GitHub (somente leitura).');
  lines.push('');
  return `${lines.join('\n')}`;
}

function renderInventoryJson(document) {
  return `${JSON.stringify(document, null, 2)}\n`;
}

function writeInventory({ document, format = 'both', outDir }) {
  const date = String(document.generated_at_utc || '').slice(0, 10);
  const base = `github-inventory-${date}`;
  fs.mkdirSync(outDir, { recursive: true });
  const paths = [];
  if (format === 'md' || format === 'both') {
    const mdPath = path.join(outDir, `${base}.md`);
    fs.writeFileSync(mdPath, renderInventoryMarkdown(document), 'utf8');
    paths.push(mdPath);
  }
  if (format === 'json' || format === 'both') {
    const jsonPath = path.join(outDir, `${base}.json`);
    fs.writeFileSync(jsonPath, renderInventoryJson(document), 'utf8');
    paths.push(jsonPath);
  }
  return paths;
}

function ageDays(iso, nowIso) {
  const d = iso ? new Date(iso) : null;
  const now = nowIso ? new Date(nowIso) : null;
  if (!d || !now || Number.isNaN(d.getTime())) return null;
  return Math.floor((now - d) / 86400000);
}

function severityCounts(findings) {
  const counts = { HIGH: 0, MEDIUM: 0, LOW: 0, INFO: 0 };
  for (const f of findings || []) {
    if (counts[f.severity] !== undefined) counts[f.severity] += 1;
  }
  return counts;
}

function renderAuditMarkdown(document) {
  const findings = Array.isArray(document.findings) ? document.findings : [];
  const counts = severityCounts(findings);
  const repos = sortedRepos(document.repos);
  const auditsByFull = new Map((document.audits || []).map((a) => [a.full_name, a]));
  const user = document.user || {};
  const date = String(document.generated_at_utc || '').slice(0, 10);
  const lines = [];

  lines.push(`# GitHub Audit — ${date}`);
  lines.push('');
  lines.push(`- Gerado (UTC): \`${document.generated_at_utc}\` via \`gh api\` (somente leitura; nenhum valor de secret/variável é lido — apenas nomes)`);
  lines.push(`- Conta: **${escCell(user.login)}** · Repos auditados: **${repos.length}** · Modo deep: **${document.deep ? 'sim' : 'não'}**`);
  lines.push(`- Achados: **HIGH ${counts.HIGH} · MEDIUM ${counts.MEDIUM} · LOW ${counts.LOW} · INFO ${counts.INFO}**`);
  lines.push('');
  lines.push('## Postura por repositório');
  lines.push('');
  lines.push('| Repo | Findings H/M/L/I | Proteção | Suite dep/sec/code | PRs abertos (checks falhando) | Branches | Workflows | Health |');
  lines.push('|---|---|---|---|---|---|---|---|');
  for (const repo of repos) {
    const audit = auditsByFull.get(repo.full_name) || {};
    const mine = findings.filter((f) => f.repo === repo.full_name);
    const mc = severityCounts(mine);
    const pulls = Array.isArray(audit.open_pulls) ? audit.open_pulls.length : '—';
    const details = Array.isArray(audit.open_pr_details) ? audit.open_pr_details : null;
    const failing = details ? details.filter((p) => p.checks && Array.isArray(p.checks.failing) && p.checks.failing.length > 0).length : '—';
    const branches = Array.isArray(audit.branches_detail) ? audit.branches_detail.length : '—';
    const wfTotal = audit.workflows && audit.workflows.total_count !== undefined ? audit.workflows.total_count : '—';
    const health = audit.community && typeof audit.community.health_percentage === 'number' ? `${audit.community.health_percentage}%` : '—';
    lines.push(
      `| [${escCell(repo.full_name)}](${repo.html_url || ''}) | ${mc.HIGH}/${mc.MEDIUM}/${mc.LOW}/${mc.INFO} | HTTP ${audit.protection ? audit.protection.status : '—'} | ${(audit.dependabot_alerts || {}).status ?? '—'}/#{(audit.secret_scanning_alerts || {}).status ?? '—'}/#{(audit.code_scanning_alerts || {}).status ?? '—'} | ${pulls} (${failing}) | ${branches} | ${wfTotal} | ${health} |`,
    );
  }
  lines.push('');
  lines.push('## Achados');
  lines.push('');
  if (findings.length === 0) {
    lines.push('- Nenhum achado nas regras aplicadas.');
  } else {
    lines.push('| ID | Sev. | Repo | Categoria | Achado | Evidência | Recomendação | Agente |');
    lines.push('|---|---|---|---|---|---|---|---|');
    for (const f of findings) {
      lines.push(`| ${f.id} | **${f.severity}** | ${escCell(f.repo)} | ${escCell(f.category)} | ${escCell(f.title, 220)} | ${escCell(f.evidence, 220)} | ${escCell(f.recommendation, 220)} | ${escCell(f.suggested_agent)} |`);
    }
  }
  lines.push('');
  lines.push('## Detalhe por repositório');
  for (const repo of repos) {
    const audit = auditsByFull.get(repo.full_name) || {};
    lines.push('');
    lines.push(`### ${repo.full_name}`);
    lines.push('');
    lines.push(`- Descrição: ${escCell(repo.description)} | Homepage: ${escCell(repo.homepage)} | Tópicos: ${JSON.stringify(repo.topics || [])} | Licença (repo): ${escCell(repo.license && repo.license.spdx_id)}`);
    lines.push(`- Flags: issues=${repo.has_issues} wiki=${repo.has_wiki} projects=${repo.has_projects} discussions=${repo.has_discussions} pages=${repo.has_pages} archived=${repo.archived} disabled=${repo.disabled}`);
    lines.push(`- Criado: ${repo.created_at || '—'} | Último push: ${repo.pushed_at || '—'} | Linguagem: ${escCell(repo.language)} | Branch padrão: \`${escCell(repo.default_branch)}\``);
    const sc = audit.search_counts || {};
    const scText = Object.entries(sc).map(([k, v]) => `${k}=${v && v.total !== null && v.total !== undefined ? v.total : `HTTP ${v ? v.status : '—'}`}`).join(', ');
    if (scText) lines.push(`- Contagens (search): ${scText}`);
    const secNames = audit.actions_secret_names || {};
    if (Array.isArray(secNames.names) && secNames.names.length > 0) lines.push(`- Actions secrets (nomes): ${secNames.names.join(', ')}`);
    const varNames = audit.actions_variable_names || {};
    if (Array.isArray(varNames.names) && varNames.names.length > 0) lines.push(`- Actions variables (nomes): ${varNames.names.join(', ')}`);
    const envs = audit.environments || {};
    if (Array.isArray(envs.names) && envs.names.length > 0) {
      lines.push(`- Environments: ${envs.names.join(', ')}`);
      if (Array.isArray(audit.environments_detail)) {
        for (const e of audit.environments_detail) {
          if (e.protection_rules) {
            lines.push(`  - ${escCell(e.name)}: protection_rules=${JSON.stringify(e.protection_rules)} branch_policy=${e.deployment_branch_policy ? 'definida' : 'null'} can_admins_bypass=${e.can_admins_bypass}`);
          }
        }
      }
    }
    const hooks = audit.hooks || {};
    if (Array.isArray(hooks.hooks)) {
      lines.push(`- Hooks (${hooks.hooks.length}): ${hooks.hooks.map((h) => `${h.name} eventos=${JSON.stringify(h.events)} status=${h.last_status} url=${escCell(h.url)}`).join('; ') || 'nenhum'}`);
    }
    const keys = audit.deploy_keys || {};
    if (Array.isArray(keys.keys) && keys.keys.length > 0) {
      lines.push(`- Deploy keys (${keys.keys.length}): ${keys.keys.map((k) => `${k.title} (read_only=${k.read_only}, ${dateOnly(k.created_at)})`).join('; ')}`);
    }
    const collabs = Array.isArray(audit.collaborators) ? audit.collaborators : null;
    if (collabs) lines.push(`- Colaboradores (${collabs.length}): ${collabs.map((c) => `@${c.login}`).join(', ')}`);
    const comm = audit.community || {};
    if (comm.status === 200) {
      const expected = ['license', 'readme', 'code_of_conduct', 'contributing', 'issue_template', 'pull_request_template', 'security_policy', 'codeowners'];
      const files = comm.files || {};
      const missing = expected.filter((k) => files[k] !== true);
      lines.push(`- Community health: ${comm.health_percentage}% (ausentes: ${missing.join(', ') || 'nenhum'})`);
    }
    lines.push(`- Licença (endpoint): HTTP ${audit.license_probe ? audit.license_probe.status : '—'}${audit.license_probe && audit.license_probe.spdx_id ? ` (${audit.license_probe.spdx_id})` : ''}`);
    const depAlerts = audit.dependabot_alerts || {};
    if (Array.isArray(depAlerts.alerts)) {
      const bySev = {};
      for (const a of depAlerts.alerts) {
        const s = String(a.severity || 'unknown').toLowerCase();
        bySev[s] = (bySev[s] || 0) + 1;
      }
      lines.push(`- Dependabot alerts abertos: ${depAlerts.alerts.length} ${JSON.stringify(bySev)}`);
    }
    if (Array.isArray(audit.open_pr_details)) {
      lines.push('');
      lines.push(`#### PRs abertos — detalhe (${audit.open_pr_details.length})`);
      for (const p of audit.open_pr_details) {
        const age = ageDays(p.created_at, document.generated_at_utc);
        const chk = p.checks && Array.isArray(p.checks.failing) && p.checks.failing.length > 0
          ? `checks falhando: ${p.checks.failing.map((c) => c.name).slice(0, 3).join(', ')}`
          : p.checks && p.checks.total_count ? `checks: ${JSON.stringify(p.checks.by_conclusion || {})}` : 'sem checks';
        lines.push(`- #${p.number} [${escCell(p.title, 120)}](${p.html_url || ''}) — draft=${p.draft}, ${age === null ? '?' : `${age}d`}, \`${escCell(p.head_ref)} → ${escCell(p.base_ref)}\`, +${p.additions ?? '?'}/-${p.deletions ?? '?'}, mergeable=${escCell(p.mergeable_state || p.mergeable)}, ${chk}`);
      }
    }
    if (Array.isArray(audit.branches_detail)) {
      lines.push('');
      lines.push(`#### Branches (${audit.branches_detail.length})`);
      for (const b of [...audit.branches_detail].sort((x, y) => String(y.commit_date || '').localeCompare(String(x.commit_date || '')))) {
        const age = ageDays(b.commit_date, document.generated_at_utc);
        lines.push(`- \`${escCell(b.name)}\` — protected=${b.protected}, último commit ${dateOnly(b.commit_date)}${age === null ? '' : ` (${age}d)`}`);
      }
    }
    if (Array.isArray(audit.workflows_static)) {
      lines.push('');
      lines.push('#### Actions — análise estática');
      for (const s of audit.workflows_static) {
        if (s.error_status) {
          lines.push(`- \`${escCell(s.path)}\` — erro ao ler conteúdo: HTTP ${s.error_status}`);
          continue;
        }
        const actionable = (s.findings || []).filter((x) => x.type !== 'pr_head_ref_usage');
        lines.push(`- \`${escCell(s.path)}\` — permissions_block=${s.has_permissions_block}, write_scopes=${JSON.stringify(s.write_permission_scopes || [])}, triggers=${JSON.stringify(s.triggers || [])}${(s.secrets_referenced || []).length ? `, secrets: ${s.secrets_referenced.join(', ')}` : ''}`);
        for (const x of actionable) {
          lines.push(`  - [${x.severity_hint}] linha ${x.line}: \`${x.type}\` — ${escCell(x.evidence)}`);
        }
      }
    }
    const runs = audit.runs_sample || {};
    if (runs.status === 200) {
      lines.push(`- Runs (amostra): total histórico=${runs.total_count_all}, conclusões=${JSON.stringify(runs.by_conclusion || {})}`);
    }
  }
  lines.push('');
  lines.push('---');
  lines.push('Gerado localmente via `gh api` autenticado; nenhum dado foi alterado no GitHub (somente leitura). Probes 403/404 significam “não verificável”, nunca “seguro”.');
  lines.push('');
  return lines.join('\n');
}

function writeAudit({ document, format = 'both', outDir }) {
  const date = String(document.generated_at_utc || '').slice(0, 10);
  const base = `github-audit-${date}`;
  fs.mkdirSync(outDir, { recursive: true });
  const paths = [];
  if (format === 'md' || format === 'both') {
    const mdPath = path.join(outDir, `${base}.md`);
    fs.writeFileSync(mdPath, renderAuditMarkdown(document), 'utf8');
    paths.push(mdPath);
  }
  if (format === 'json' || format === 'both') {
    const jsonPath = path.join(outDir, `${base}.json`);
    fs.writeFileSync(jsonPath, `${JSON.stringify(document, null, 2)}\n`, 'utf8');
    paths.push(jsonPath);
  }
  return paths;
}

module.exports = {
  renderInventoryMarkdown,
  renderInventoryJson,
  writeInventory,
  renderAuditMarkdown,
  writeAudit,
  sortedRepos,
  severityCounts,
};
