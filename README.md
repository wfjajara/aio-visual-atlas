# Visual Atlas

**AIO Digital Office — Visual intelligence and navigation capability**

Visual Atlas is the governed visual navigation and intelligence capability for exploring AIO Digital Office's architecture, knowledge, dependencies, evidence, and authorized references to source systems.

## Scope

- Provide a coherent navigation experience across the ten canonical Visual Atlas materials.
- Preserve provenance and distinguish confirmed information, historical declarations, inferences, divergences, and unverified items.
- Support progressive evolution from N1 (documental foundation) through N5 (governed integration).

## Governance boundaries

- Visual Atlas is an experience and reference-navigation capability; it is not a source of truth.
- Source systems retain authority over their records, documents, versions, and access permissions.
- AIO Hub retains institutional authority, governance, policies, and human approvals.
- Operational orchestration does not confer institutional authority.
- Access is denied by default and fails closed when authorization, provenance, or source validity cannot be established.
- No production integration, credentials, real user data, or deployment is implied by this repository's creation.

## Current status

Repository bootstrap only. Technical stack, physical architecture, runtime, persistence, identity implementation, integrations, and deployment remain subject to separate documented decisions and approvals. There is no runnable product on `main` yet: the validated N2/N3 vanilla prototypes live on spike branches (see ADR-0001).

## Contents and status links

- [Docs index](docs/README.md) — map of this repo (docs-only `main`, spike branches, vendored runtime).
- [Architecture](docs/architecture/ARCHITECTURE.md) — evaluated options (A/B/C) and phased plan; the original [technical proposal v0.1](docs/architecture/technical-architecture-proposal-v0.1.md) remains the decision-pending input.
- [ADR-0001 — spike freeze and canonical demo decision](docs/architecture/adr-0001-spike-freeze-and-canonical-demo.md)
- [Backlog](docs/operations/backlog.md) · [Verification](docs/operations/verification.md) · [Env baseline](docs/operations/env-baseline.md)
- [Changelog](CHANGELOG.md) · [Contributing](CONTRIBUTING.md) · [Security (reporting)](SECURITY.md)

## Canonical materials

The ten-material structure and governing documentation are maintained in the AIO Digital Office's canonical documentation sources. This repository is the dedicated home for future Visual Atlas implementation artifacts once their technical architecture and scope are established.
