# AIO Visual Atlas

**Portfolio:** AIO Digital Office  
**Portfolio category:** TRANSVERSAL_CAPABILITY  
**Technical repository class:** SHARED_SERVICE  
**Visibility:** Private  
**Default branch:** main  
**Status:** Documentary and isolated prototype artifacts; no production deployment or live source integration implied.

## Purpose

AIO Visual Atlas is the transversal visual-intelligence and navigation capability of AIO Digital Office. It helps users understand the ecosystem, modules, projects, documents, dependencies, evidence, risks, and relationships through governed visual navigation.

The Atlas is not one of the 14 functional modules, does not create a fifteenth module, is not a source of truth, and does not replace the AIO Ecosystem Portal, AIO Hub, project workspaces, or source systems.

## Authority and source boundaries

- The CEO remains the final human authority for reserved decisions.
- AIO Digital Office owns global ecosystem architecture and shared standards.
- AIO Hub is the transversal institutional authority for governance, policies, mandates, contracts, approvals, requirements, traceability, and oversight; it is not the operational dispatcher.
- Paperclip is the selected operational control plane for agent tasks and Runs, within AIO-defined mandates and permissions.
- The Ecosystem Portal provides entry, navigation, and workspace experience; it does not grant permissions.
- Source systems retain authority over their own records, documents, versions, and access permissions.
- Visual Atlas presents provenance and status; it does not approve decisions, execute workflows, dispatch agents, modify source records, or bypass source-system permissions.

## Canonical experience

The AIO Visual Atlas is a reusable transversal capability with three conceptual levels:
1. Atlas Global — ecosystem architecture, modules, projects, and relationships.
2. Atlas de Módulo — capabilities, processes, decisions, and documentation of a module.
3. Atlas de Projeto — documents, evidence, indicators, decisions, roadmap, risks, and readiness of a project.

The AIO Digital Office Visual Atlas uses ten canonical materials and a fixed navigation order from 01 to 10. Executive and Detailed presentation modes are presentation choices, not separate sources of truth.

## Repository contents and current status

The current main branch contains:
- the repository README;
- a technical architecture proposal under `docs/architecture`;
- an isolated N3 V5 runner artifact under `spike/n3`.

The technical architecture proposal AIO-DO-VISUAL-ATLAS-TECH-001 v0.1 is a documentary proposal and does not ratify a technology stack or authorize implementation. The N3 runner is an artifact in the repository; its presence does not by itself establish maturity promotion, production readiness, or a live integration.

The N2/N3 spike branches remain experiments and must not be treated as an approved release or as evidence that their contents have been merged into main. Keep test evidence linked to the exact commit, command, environment, logs, and result.

## Technical boundaries

- No login, MFA, identity provider, RBAC/ABAC, or authorization enforcement is established by the repository bootstrap.
- No live connectors, APIs, webhooks, synchronization, ingestion, or source-system proxy is implied.
- No production database, graph store, vector index, LLM service, analytics, or multi-tenant runtime is established.
- No source-system credentials, tokens, private data, or operational datasets belong in this repository.
- Future source adapters require explicit contracts, source authorization, provenance, freshness, auditability, and fail-closed behavior.
- Keep local prototypes isolated and use synthetic/non-sensitive data unless a separate approved test scope states otherwise.

## Quality and evidence

Tests and CI results apply only to the exact commit and environment where they ran. A passing local or browser suite does not prove accessibility conformance, source-system integration, authentication, persistence, backend behavior, production operation, or independent review.

The current repository state must be described from verified evidence. Do not infer N2/N3/N4/N5 maturity promotion from a runner commit or a single test result.

## Working rules

- Preserve source history and isolate experiments.
- Keep architecture proposals distinct from ratified decisions and implemented behavior.
- Do not merge spikes or publish/deploy without the applicable review and approval gates.
- Do not add external integrations, credentials, paid services, or production configuration without specific authorization.
- Distinguish APPROVED, IMPLEMENTED, TESTED, VERIFIED, and SYNCED.
- Visual Atlas remains a navigation and intelligence capability, not an operational orchestrator or institutional authority.
