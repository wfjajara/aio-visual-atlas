'use strict';

/**
 * Audit classification rules (GHCLI-001b).
 *
 * Pure functions over the collected audit document (see collector.js shapes).
 * Every finding traces to observed data: probe failures are recorded with
 * their HTTP status and never reported as "secure" (Constitution Art. IV).
 */

const SEVERITY_ORDER = { HIGH: 0, MEDIUM: 1, LOW: 2, INFO: 3 };
const DEFAULT_THRESHOLDS = { draftLowDays: 30, draftMediumDays: 90, branchStaleDays: 60, branchStaleMediumDays: 180 };

function parseDate(iso) {
  if (!iso) return null;
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? null : d;
}

function ageDays(iso, now) {
  const d = parseDate(iso);
  return d ? Math.floor((now - d) / 86400000) : null;
}

function countBy(items, keyFn) {
  const out = {};
  for (const item of items) {
    const key = keyFn(item) || 'unknown';
    out[key] = (out[key] || 0) + 1;
  }
  return out;
}

// ---------------------------------------------------------------------------
// Static workflow analysis (ported from the proven audit-script patterns)
// ---------------------------------------------------------------------------

const USE_RE = /uses:\s*([^\s#]+)/g;
const SECRET_REF_RE = /secrets\.([A-Za-z_][A-Za-z0-9_]*)/g;
const WRITE_SCOPE_RE = /^\s*([a-z][a-z0-9-]*):\s*write\s*$/gm;

function analyzeWorkflowContent(content, filePath) {
  const findings = [];
  if (typeof content !== 'string') {
    return { path: filePath, findings, uses: [], write_permission_scopes: [], has_permissions_block: false, secrets_referenced: [], triggers: [] };
  }
  const lines = content.split('\n');
  const uses = [];
  lines.forEach((line, idx) => {
    const lineNo = idx + 1;
    for (const match of line.matchAll(USE_RE)) {
      const use = match[1].trim().replace(/^['"]|['"]$/g, '');
      uses.push(use);
      if (!use.startsWith('docker://') && !use.startsWith('./')) {
        if (!use.includes('@')) {
          findings.push({ type: 'unpinned_no_ref', line: lineNo, evidence: use, severity_hint: 'MEDIUM' });
        } else {
          const ref = use.rsplit ? use.rsplit('@', 1)[1] : use.slice(use.lastIndexOf('@') + 1);
          const isSha = /^[0-9a-f]{40}$/.test(ref);
          const isTag = /^v\d+(\.\d+){0,2}([-.][A-Za-z0-9.-]+)?$/.test(ref);
          if (!isSha && !isTag) {
            findings.push({ type: 'mutable_ref', line: lineNo, evidence: use, severity_hint: ref === 'main' || ref === 'master' || ref === 'HEAD' ? 'MEDIUM' : 'LOW' });
          }
        }
      }
    }
    if (/pull_request_target\s*:/.test(line)) {
      findings.push({ type: 'pull_request_target', line: lineNo, evidence: line.trim(), severity_hint: 'MEDIUM' });
    }
    if (/permissions:\s*write-all/.test(line)) {
      findings.push({ type: 'permissions_write_all', line: lineNo, evidence: line.trim(), severity_hint: 'HIGH' });
    }
    if (/\b(curl|wget)\b.*\|\s*(sudo\s+)?(ba)?sh\b/.test(line)) {
      findings.push({ type: 'curl_pipe_shell', line: lineNo, evidence: line.trim().slice(0, 160), severity_hint: 'HIGH' });
    }
    const hasPrHead = line.includes('github.event.pull_request.head') || line.includes('github.head_ref');
    if (hasPrHead) {
      const context = lines.slice(Math.max(0, idx - 4), idx + 1).join('\n').toLowerCase();
      if (/^\s*run:/.test(line) || context.includes('checkout')) {
        findings.push({ type: 'pr_head_in_run_or_checkout_ctx', line: lineNo, evidence: line.trim().slice(0, 160), severity_hint: 'MEDIUM' });
      }
      findings.push({ type: 'pr_head_ref_usage', line: lineNo, evidence: line.trim().slice(0, 160), severity_hint: 'INFO' });
    }
    if (/^\s*run:.*\$\{\{\s*github\.event\./.test(line)) {
      findings.push({ type: 'github_event_in_run', line: lineNo, evidence: line.trim().slice(0, 160), severity_hint: 'MEDIUM' });
    }
  });

  const writeScopes = new Set();
  for (const m of content.matchAll(WRITE_SCOPE_RE)) writeScopes.add(m[1]);
  const secrets = new Set();
  for (const m of content.matchAll(SECRET_REF_RE)) secrets.add(m[1]);
  const triggers = new Set();
  for (const m of content.matchAll(/^\s{0,4}(pull_request_target|pull_request|push|workflow_dispatch|workflow_run|schedule|release|issues|issue_comment)\s*:/gm)) {
    triggers.add(m[1]);
  }

  return {
    path: filePath,
    findings,
    uses: [...new Set(uses)].sort(),
    write_permission_scopes: [...writeScopes].sort(),
    has_permissions_block: /^\s*permissions\s*:/m.test(content),
    secrets_referenced: [...secrets].sort(),
    triggers: [...triggers].sort(),
  };
}

// ---------------------------------------------------------------------------
// Findings classification
// ---------------------------------------------------------------------------

function buildFindings(document, thresholds = {}) {
  const th = { ...DEFAULT_THRESHOLDS, ...thresholds };
  const now = parseDate(document.generated_at_utc) || new Date();
  const reposByFull = new Map((document.repos || []).map((r) => [r.full_name, r]));
  const findings = [];

  for (const audit of document.audits || []) {
    const full = audit.full_name;
    const meta = reposByFull.get(full) || {};
    const add = (severity, category, title, evidence, recommendation, suggestedAgent = '@devops') => {
      findings.push({ severity, category, repo: full, title, evidence, recommendation, suggested_agent: suggestedAgent });
    };

    // Branch protection / rulesets (incl. plan limitation)
    const prot = audit.protection || {};
    const rulesets = audit.rulesets || {};
    const protMsg = String(prot.message || '');
    const rulesMsg = String(rulesets.message || '');
    if (prot.status === 403 && (protMsg + rulesMsg).includes('Upgrade')) {
      add('MEDIUM', 'Branch protection', 'Proteção de branch e rulesets indisponíveis no plano atual (privado/free)',
        `branches/${meta.default_branch || 'main'}/protection → HTTP 403 (${protMsg}); rulesets → HTTP 403 (${rulesMsg}).`,
        'Decisão de plano: GitHub Pro (ou repo público) para habilitar protection/rulesets; até lá, compensar com revisão manual obrigatória e nunca mergear sem CI verde. Registrar exceção consciente.', '@devops');
    } else if (prot.status === 404) {
      add('MEDIUM', 'Branch protection', 'Branch padrão sem proteção configurada',
        `Endpoint de protection retornou 404 para ${meta.default_branch || 'main'}.`,
        'Configurar protection na branch padrão (requer plano/visibilidade compatível): exigir checks, revisão, bloquear force-push.', '@devops');
    } else if (prot.status === 200 && prot.data && typeof prot.data === 'object') {
      const rev = (prot.data.required_pull_request_reviews || {}).required_approving_review_count;
      if (!rev) {
        add('LOW', 'Branch protection', 'Proteção existe mas sem revisão obrigatória',
          `required_approving_review_count=${rev}.`, 'Exigir ao menos 1 revisão/aprovação (ou CODEOWNER) para branches sensíveis.', '@devops');
      }
    }

    // Security suite availability + open alerts
    const dep = audit.dependabot_alerts || {};
    const sec = audit.secret_scanning_alerts || {};
    const cod = audit.code_scanning_alerts || {};
    const vuln = audit.vulnerability_alerts || {};
    const sbom = audit.sbom || {};
    const disabled = [];
    if (dep.status !== 200) disabled.push(`dependabot-alerts HTTP ${dep.status} (${dep.message || 'disabled'})`);
    if (sec.status !== 200) disabled.push(`secret-scanning HTTP ${sec.status} (${sec.message || 'disabled'})`);
    if (cod.status !== 200) disabled.push(`code-scanning HTTP ${cod.status} (${cod.message || 'disabled'})`);
    if (vuln.status !== 200 && vuln.status !== 204) disabled.push(`vulnerability-alerts HTTP ${vuln.status}`);
    if (sbom.status !== 200) disabled.push(`dependency-graph/sbom HTTP ${sbom.status}`);
    if (disabled.length > 0) {
      add('MEDIUM', 'Security suite', 'Suite de segurança do GitHub desabilitada/não verificável neste repo',
        `${disabled.join('; ')}. API não retorna alertas — ausência de alertas NÃO significa ausência de vulnerabilidades.`,
        'Habilitar dependency graph + Dependabot alerts/security updates e secret scanning (e code scanning via CodeQL) nas configurações do repo; reauditar após habilitar.', '@devops');
    }
    if (Array.isArray(dep.alerts) && dep.alerts.length > 0) {
      const bySev = countBy(dep.alerts, (a) => String(a.severity || 'unknown').toLowerCase());
      if (bySev.critical || bySev.high) {
        add('HIGH', 'Dependabot', `${dep.alerts.length} alertas Dependabot abertos (critical/high presentes: ${JSON.stringify(bySev)})`,
          `Por severidade: ${JSON.stringify(bySev)}; ecossistemas: ${JSON.stringify(countBy(dep.alerts, (a) => a.ecosystem))}.`,
          'Corrigir dependências vulneráveis críticas/altas imediatamente; habilitar security updates automáticos.', '@devops');
      } else {
        add('LOW', 'Dependabot', `${dep.alerts.length} alertas Dependabot abertos`, `Por severidade: ${JSON.stringify(bySev)}.`, 'Triar e atualizar dependências afetadas.', '@devops');
      }
    }
    if (Array.isArray(sec.alerts) && sec.alerts.length > 0) {
      add('HIGH', 'Secret scanning', `${sec.alerts.length} alertas de secret scanning abertos`,
        `Tipos: ${JSON.stringify(countBy(sec.alerts, (a) => a.secret_type))}. Revogar/rotacionar qualquer segredo exposto antes de apenas fechar o alerta.`,
        'Rotacionar segredos afetados, purgar do histórico se necessário e fechar com causa raiz.', '@devops');
    }
    if (Array.isArray(cod.alerts) && cod.alerts.length > 0) {
      const bySev = countBy(cod.alerts, (a) => String(a.severity || 'unknown').toLowerCase());
      const sev = bySev.error || bySev.critical ? 'HIGH' : 'MEDIUM';
      add(sev, 'Code scanning', `${cod.alerts.length} alertas de code scanning abertos`,
        `Por severidade: ${JSON.stringify(bySev)}; tools: ${JSON.stringify(countBy(cod.alerts, (a) => a.tool))}.`,
        'Corrigir alertas por severidade; revisar regras custom.', '@qa');
    }

    // Actions policy
    const ap = audit.actions_permissions || {};
    if (ap.status === 200 && ap.enabled) {
      const issues = [];
      if (ap.allowed_actions === 'all') issues.push('allowed_actions=all (qualquer action do marketplace pode ser usada)');
      if (ap.sha_pinning_required === false) issues.push('sha_pinning_required=false');
      if (issues.length > 0) {
        add('LOW', 'Actions policy', 'Política de Actions permissiva (marketplace aberto, sem SHA pinning obrigatório)',
          issues.join('; '), 'Adotar allowlist de actions confiáveis e exigir pinning por SHA em workflows críticos; ao menos pinar actions de terceiros por SHA no repo.', '@devops');
      }
    }
    const wp = audit.actions_workflow_permissions || {};
    if (wp.status === 200 && wp.default_workflow_permissions === 'write') {
      add('MEDIUM', 'Actions policy', 'Permissão default de workflows = write',
        `default_workflow_permissions=write; can_approve_pull_request_reviews=${wp.can_approve_pull_request_reviews}.`,
        'Reduzir default para read e conceder write apenas por job quando necessário.', '@devops');
    }

    // Hooks / deploy keys
    const hooks = audit.hooks || {};
    if (Array.isArray(hooks.hooks) && hooks.hooks.length > 0) {
      const httpHooks = hooks.hooks.filter((h) => String(h.url || '').startsWith('http://'));
      if (httpHooks.length > 0) {
        add('HIGH', 'Webhooks', `${httpHooks.length} webhook(s) com URL HTTP (sem TLS)`, `URLs: ${httpHooks.map((h) => h.url).join(', ')}.`,
          'Migrar webhooks para HTTPS; remover insecure_ssl se ativo.', '@devops');
      } else {
        add('INFO', 'Webhooks', `${hooks.hooks.length} webhook(s) configurados para revisão manual`,
          `Eventos: ${JSON.stringify(hooks.hooks.map((h) => h.events))}; último status: ${JSON.stringify(hooks.hooks.map((h) => h.last_status))}.`,
          'Confirmar que cada webhook é necessário e que o destino valida assinatura HMAC.', '@devops');
      }
    } else if (hooks.status && hooks.status !== 200) {
      add('INFO', 'Webhooks', 'Webhooks não auditáveis com o escopo atual do token',
        `GET /hooks → HTTP ${hooks.status} (${hooks.message || 'scope insuficiente'}).`,
        'Se quiser auditar webhooks, gerar token com admin:repo_hook — não feito automaticamente por segurança.', '@devops');
    }
    const dkeys = audit.deploy_keys || {};
    if (Array.isArray(dkeys.keys) && dkeys.keys.length > 0) {
      add('LOW', 'Deploy keys', `${dkeys.keys.length} deploy key(s) cadastrada(s)`,
        `Read-only flags: ${JSON.stringify(dkeys.keys.map((k) => k.read_only))}; criadas em ${JSON.stringify(dkeys.keys.map((k) => k.created_at))}.`,
        'Confirmar necessidade de cada chave; preferir GitHub Apps/fine-grained tokens com escopo mínimo e rotation.', '@devops');
    }

    // Static workflow analysis (--deep data)
    const statics = Array.isArray(audit.workflows_static) ? audit.workflows_static.filter((s) => s && Array.isArray(s.findings)) : [];
    if (statics.length > 0) {
      const flat = statics.flatMap((s) => s.findings.map((x) => ({ path: s.path, ...x })));
      const prtFiles = [...new Set(flat.filter((x) => x.type === 'pull_request_target').map((x) => x.path))];
      const headCtx = flat.filter((x) => x.type === 'pr_head_in_run_or_checkout_ctx');
      if (prtFiles.length > 0 && headCtx.length > 0) {
        add('HIGH', 'Actions supply-chain', 'Workflow com pull_request_target em contexto de código do PR',
          `Arquivos com pull_request_target: ${prtFiles.join(', ')}; ocorrências de ref do PR em run/checkout: ${headCtx.length}.`, 
          'Revisar manualmente cada pull_request_target: nunca fazer checkout de código não confiável com token privilegiado; preferir pull_request + artefatos.', '@devops');
      } else if (prtFiles.length > 0) {
        add('MEDIUM', 'Actions supply-chain', 'Workflows usam pull_request_target (revisão manual necessária)',
          `Arquivos: ${prtFiles.join(', ')}.`, 'Confirmar que nenhum código do PR é executado com token privilegiado nesse contexto.', '@devops');
      }
      const writeAll = flat.filter((x) => x.type === 'permissions_write_all');
      if (writeAll.length > 0) {
        add('HIGH', 'Actions supply-chain', 'Workflow com permissions: write-all',
          `Ocorrências: ${writeAll.map((x) => `${x.path}:${x.line}`).join(', ')}.`,
          'Substituir write-all pelo mínimo escopo por job (contents/pull-requests/issues conforme necessário).', '@devops');
      }
      const curlPipe = flat.filter((x) => x.type === 'curl_pipe_shell');
      if (curlPipe.length > 0) {
        add('HIGH', 'Actions supply-chain', 'Download remoto executado via shell (curl/wget | sh)',
          `Ocorrências: ${curlPipe.map((x) => `${x.path}:${x.line}`).join(', ')}.`,
          'Fixar versão, verificar checksum/assinatura, ou substituir por action oficial versionada.', '@devops');
      }
      const mut = flat.filter((x) => x.type === 'mutable_ref' || x.type === 'unpinned_no_ref');
      const medMut = mut.filter((x) => x.severity_hint === 'MEDIUM');
      if (medMut.length > 0) {
        add('MEDIUM', 'Actions supply-chain', `${mut.length} uso(s) de actions sem pinning imutável (mutable/sem ref em destaque)`,
          `Refs mutáveis (@main/@master/sem @): ${medMut.length}; refs por branch/outras não-SHA: ${mut.length - medMut.length}.`,
          'Pinar actions de terceiros por SHA (com comentário da versão) em todos os workflows; automatizar updates via Dependabot.', '@devops');
      } else if (mut.length > 0) {
        add('LOW', 'Actions supply-chain', `${mut.length} uso(s) de actions sem pinning por SHA (tags de versão)`,
          'Nenhuma ref @main/@master encontrada; apenas tags/versões. Tags podem ser movidas.',
          'Considerar pinning por SHA para actions de terceiros; manter Dependabot para actions.', '@devops');
      }
      const runInj = flat.filter((x) => x.type === 'github_event_in_run');
      if (runInj.length > 0) {
        add('MEDIUM', 'Actions supply-chain', 'Interpolação direta de github.event em comandos run (risco de injection)',
          `${runInj.length} ocorrência(s).`, 'Passar dados de evento via env: e referenciar como variável shell, nunca interpolar contexto não confiável direto no script.', '@devops');
      }
      const noPerm = statics.filter((s) => !s.has_permissions_block);
      if (noPerm.length > 0 && statics.length >= 5) {
        add('LOW', 'Actions supply-chain', `${noPerm.length}/${statics.length} workflows sem bloco permissions explícito`,
          'Na ausência de bloco, vale o default do repositório.',
          'Declarar permissions mínimas por workflow (top-level read ou escopos necessários por job).', '@devops');
      }
    }

    // Secrets names (never values) / environments
    const secNames = audit.actions_secret_names || {};
    if (secNames.status === 200 && Array.isArray(secNames.names) && secNames.names.length > 0) {
      const risky = secNames.names.filter((n) => /PROD|TOKEN|SECRET|PASSWORD|PRIVATE|API_?KEY|AWS|GCP|AZURE/i.test(n));
      if (risky.length > 0) {
        add('INFO', 'Actions secrets', `${secNames.names.length} secret(s) de Actions cadastrado(s) (valores não lidos)`,
          `Nomes com cara de sensível/produção: ${risky.join(', ')}.`,
          'Garantir que secrets de produção vivam em Environments com protection rules, não como secrets genéricos do repo; rotacionar periodicamente.', '@devops');
      }
    }
    const envs = audit.environments || {};
    if (envs.status === 200 && Array.isArray(envs.names) && envs.names.length > 0) {
      add('INFO', 'Environments', `Environments configurados: ${envs.names.join(', ')}`,
        'Detalhe de protection rules requer --deep (environments_detail).',
        'Confirmar required reviewers/branch policies nos environments de produção.', '@devops');
    }

    // PR hygiene
    const details = Array.isArray(audit.open_pr_details) ? audit.open_pr_details : null;
    const pulls = Array.isArray(audit.open_pulls) ? audit.open_pulls : [];
    if (details && details.length > 0) {
      const failing = details.filter((p) => p.checks && Array.isArray(p.checks.failing) && p.checks.failing.length > 0);
      if (failing.length > 0) {
        add('MEDIUM', 'PR hygiene', `${failing.length}/${details.length} PR(s) aberto(s) com check(s) falhando/cancelados no head`,
          `PRs: ${JSON.stringify(failing.map((p) => [p.number, (p.checks.failing || []).map((c) => c.name).slice(0, 3)]))}.`,
          'Não mergear com checks vermelhos; corrigir CI ou fechar PRs obsoletos. @qa revisa causa dos testes.', '@qa');
      }
      const nochecks = details.filter((p) => !p.checks || !p.checks.total_count);
      if (nochecks.length === details.length && details.length > 0) {
        add('LOW', 'PR hygiene', 'PRs abertos sem nenhum check-run no head',
          `PRs: ${nochecks.map((p) => p.number).join(', ')}.`,
          'Garantir que workflows disparem em pull_request e que o resultado seja exigido antes do merge.', '@qa');
      }
    }
    if (pulls.length > 0) {
      const aged = pulls.map((p) => ({ ...p, age: ageDays(p.created_at, now) })).filter((p) => (p.age || 0) > th.draftLowDays);
      if (aged.length > 0) {
        const sev = aged.some((p) => (p.age || 0) > th.draftMediumDays) ? 'MEDIUM' : 'LOW';
        add(sev, 'PR hygiene', `${aged.length}/${pulls.length} PR(s) draft aberto(s) há mais de ${th.draftLowDays} dias (mais antigo: ${Math.max(...aged.map((p) => p.age || 0))}d)`,
          `PRs antigos: ${JSON.stringify(aged.map((p) => [p.number, p.age]))}. Todos os PRs abertos deste inventário são draft.`,
          'Decidir por PR: mergear, fechar como obsoleto ou transformar em issue. Cadeias empilhadas devem ser rebaseadas/squashadas na ordem.', '@devops');
      }
    }

    // Branch hygiene (--deep data)
    const branches = Array.isArray(audit.branches_detail) ? audit.branches_detail : null;
    if (branches && branches.length > 0) {
      const defaultBranch = meta.default_branch;
      const dsha = (branches.find((b) => b.name === defaultBranch) || {}).sha;
      const stale = branches.filter((b) => b.name !== defaultBranch && ageDays(b.commit_date, now) !== null && ageDays(b.commit_date, now) > th.branchStaleDays);
      if (stale.length > 0) {
        const sev = stale.some((b) => ageDays(b.commit_date, now) > th.branchStaleMediumDays) ? 'MEDIUM' : 'LOW';
        add(sev, 'Branch hygiene', `${stale.length} branch(es) não-default sem commit há >${th.branchStaleDays} dias`,
          `Ex.: ${JSON.stringify(stale.slice(0, 8).map((b) => [b.name, ageDays(b.commit_date, now)]))}. delete_branch_on_merge=${meta.delete_branch_on_merge}.`,
          'Arquivar/deletar branches já mergeadas ou obsoletas (via @devops); manter apenas linhas de desenvolvimento ativas documentadas.', '@devops');
      }
      const dup = branches.filter((b) => b.name !== defaultBranch && dsha && b.sha === dsha);
      if (dup.length > 0) {
        add('LOW', 'Branch hygiene', `${dup.length} branch(es) com mesmo SHA da branch padrão (sem commit único)`,
          `Branches: ${dup.map((b) => b.name).join(', ')}.`,
          'Candidatas a limpeza imediata (nenhum trabalho único em relação à default), após confirmar que PRs associados estão fechados/mergeados.', '@devops');
      }
    }
    if (meta.delete_branch_on_merge === false) {
      add('LOW', 'Branch hygiene', 'delete_branch_on_merge desligado',
        'Branches de PR permanecem após o merge e alimentam o acúmulo.',
        'Habilitar deleção automática de branches de PR após merge.', '@devops');
    }
    const methods = [];
    if (meta.allow_merge_commit) methods.push('merge-commit');
    if (meta.allow_squash_merge) methods.push('squash');
    if (meta.allow_rebase_merge) methods.push('rebase');
    if (methods.length === 3) {
      add('INFO', 'Governance', 'Três métodos de merge permitidos simultaneamente',
        `Métodos: ${methods.join(', ')}.`,
        'Definir método padrão (ex.: squash) e desabilitar os demais para histórico linear consistente, se for a política do time.', '@architect');
    }

    // CI health (--deep runs sample)
    const runs = audit.runs_sample || {};
    if (runs.status === 200 && runs.sample_size >= 20) {
      const concl = runs.by_conclusion || {};
      const bad = (concl.failure || 0) + (concl.timed_out || 0);
      const rate = bad / Math.max(runs.sample_size, 1);
      if (rate > 0.3) {
        add('MEDIUM', 'CI health', `Taxa de falha recente alta nos runs amostrados (${bad}/${runs.sample_size} = ${Math.round(rate * 100)}%)`,
          `Conclusões (amostra de até 100 runs mais recentes, total histórico=${runs.total_count_all}): ${JSON.stringify(concl)}; workflows que mais falham: ${JSON.stringify(runs.top_failing_workflows || [])}.`,
          'Investigar workflows que mais falham; cancelar schedules ruidosos ou corrigir causa raiz. @qa apoia na análise de testes, @devops na config de CI.', '@qa');
      }
    }

    // Community / licensing / versioning
    const comm = audit.community || {};
    if (comm.status === 200 && typeof comm.health_percentage === 'number' && comm.health_percentage < 50) {
      const files = comm.files || {};
      const expected = ['license', 'readme', 'code_of_conduct', 'contributing', 'issue_template', 'pull_request_template', 'security_policy', 'codeowners'];
      const missing = expected.filter((k) => files[k] !== true);
      add(comm.health_percentage === 0 ? 'MEDIUM' : 'LOW', 'Community/governance', `Community health baixa: ${comm.health_percentage}% — arquivos ausentes: ${missing.join(', ')}`,
        `health_percentage=${comm.health_percentage}; arquivos presentes segundo a API: ${JSON.stringify(Object.keys(files).filter((k) => files[k] === true))}.`,
        'Adicionar ao menos LICENSE, README, SECURITY.md (ou security policy), CONTRIBUTING e CODEOWNERS; issue/PR templates.', '@devops');
    }
    const lic = audit.license_probe || {};
    if (lic.status && lic.status !== 200) {
      add('LOW', 'Licensing', 'Sem licença detectável via API do GitHub',
        `GET /license → HTTP ${lic.status}.`,
        'Definir licença (ou deixar explícito \'todos direitos reservados\' no README) para evitar ambiguidade de uso por terceiros/automação.', '@devops');
    }
    const releases = audit.releases;
    if (Array.isArray(releases) && releases.length === 0 && meta.pushed_at && (ageDays(meta.pushed_at, now) || 999) <= 90) {
      add('INFO', 'Versionamento', 'Nenhuma release/tag publicada, com push recente',
        `Último push ${meta.pushed_at}; releases/tags = 0 neste repo.`,
        'Adotar versionamento (semver + tags) e publicar releases a partir de branches estáveis, se o artefato for distribuído.', '@devops');
    }

    // Access/governance posture
    const collabs = audit.collaborators;
    const collabList = Array.isArray(collabs) ? collabs : (collabs && Array.isArray(collabs.collaborators) ? collabs.collaborators : null);
    if (collabList && collabList.length === 1 && meta.private) {
      add('INFO', 'Access/governance', 'Acesso concentrado em um único colaborador (owner-admin)',
        `Colaboradores: ${collabList.map((c) => c.login).join(', ')}.`,
        'Risco de continuidade (bus factor 1): considerar adicionar um segundo admin de confiança ou ao menos documentar runbook de recuperação de acesso.', '@devops');
    }
    if (meta.allow_forking) {
      add('INFO', 'Access/governance', 'Forking permitido nas configurações do repo',
        'allow_forking=true (em repo privado, forks são internos).',
        'Manter apenas se houver fluxo com forks; reavaliar para repos sensíveis.', '@devops');
    }
  }

  findings.sort((a, b) => {
    const sev = SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity];
    if (sev !== 0) return sev;
    if (a.repo !== b.repo) return a.repo.localeCompare(b.repo);
    return a.category.localeCompare(b.category);
  });
  return findings.map((f, i) => ({ id: `AUD-${String(i + 1).padStart(3, '0')}`, ...f }));
}

module.exports = { buildFindings, analyzeWorkflowContent, SEVERITY_ORDER, DEFAULT_THRESHOLDS };
