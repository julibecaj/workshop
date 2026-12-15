# WORKSHOP — Codex customization report

**Date:** 13 December 2026 · **Verdict: CONDITIONAL GO**

## A. Executive summary

Configured WORKSHOP's existing local Codex environment without changing application implementation, dependencies, global settings, permissions or external services. The repository now has persistent instructions, five native Codex specialists, a project reasoning/concurrency configuration, a lightweight advisory Stop hook and a development guide. The bundled CLI loaded the project configuration and instructions in an isolated trusted workspace. The hook command passed fixture tests; live activation still requires explicit hook trust. Role formats are verified; the interactive VS Code picker and live delegated execution were not tested. Phase 02B was not started.

## B. Environment inventory

| Area | Observed |
| --- | --- |
| Editor and Codex | VS Code 1.150.0 and its bundled Codex CLI 0.177.4 were used for verification. |
| Toolchain | Node **22.18.0**, npm **10.9.3**, Git **2.45.1.windows.1**. Installed: Next.js **16.5.1**, React/React DOM **19.3.1**, TypeScript **5.9.3**, Tailwind CSS and loader **4.3.3**, Playwright **1.63.0**, Lucide React **0.525.0**, next-themes **0.4.6**, ESLint **9.39.5**. No packages added or changed. |
| Scope | Repository-only configuration. The existing user settings, extensions, connections and global preferences were left unchanged. |

Formats were checked against the [official Codex manual](https://learn.chatgpt.com/docs/agent-configuration/subagents), [configuration precedence](https://learn.chatgpt.com/docs/config-file/config-basic), [Codex hooks](https://learn.chatgpt.com/docs/hooks) and [VS Code Agents window documentation](https://code.visualstudio.com/docs/agents/run/agents-window-configuration), as well as the bundled app-server protocol.

## C. Custom agents

All five are native project-scoped TOML definitions, with format and unique role IDs validated. Ask a local Codex parent to delegate by the ID shown below; the [invocation guide](../DEVELOPMENT-AGENTS.md#call-a-specialist) contains prompts for each. The settings do not provide a separate sandbox or create permissions; capabilities still depend on the parent session.

| Name and configuration | Responsibilities | Capabilities and verification |
| --- | --- | --- |
| Lead Engineer — [`workshop_lead`](../../.codex/agents/workshop_lead.toml) | Architecture, planning, dependency choices, integration, scope, delegation and external gate. | Normal inherited toolset; high reasoning requested. Validated profile; no live dispatch. |
| UI/UX Engineer — [`workshop_ui_ux`](../../.codex/agents/workshop_ui_ux.toml) | Approved Figma-to-code changes, semantic tokens, visual fidelity, typography, responsive behavior and accessible UI. | Inherited design/browser tools if available; may edit only assigned files. Validated profile; no live dispatch. |
| QA Engineer — [`workshop_qa`](../../.codex/agents/workshop_qa.toml) | Independent Playwright, regression, console, responsive, keyboard and accessibility checks. | Inherited browser/shell as available; no source/test edits, ordinary test output allowed. Validated profile; no live dispatch. |
| Security Engineer — [`workshop_security`](../../.codex/agents/workshop_security.toml) | Defensive source review, secrets, dependencies, abuse and trust boundaries; auth/MFA/RLS only in approved later phases. | Apps, plugins and permission-request feature disabled in profile; no production access or edits by instruction. Validated profile; no live dispatch. |
| Code Reviewer — [`workshop_reviewer`](../../.codex/agents/workshop_reviewer.toml) | Independent review of correctness, React/TypeScript, performance, accessibility, security and scope. Returns severity, file, line, evidence and fix; separates speculation. | Same feature reductions and no-edit instruction; no automatic approval. Validated profile; no live dispatch. |

## D. Persistent instructions

Added a WORKSHOP-only section to [AGENTS.md](../../AGENTS.md); both Next.js-generated blocks were preserved byte-for-byte. The section links the functional master specification, Figma visual source, Drive, local architecture/sitemap, font licensing and milestone reports. It establishes D-018's UI-first boundary, feature-oriented modular-monolith structure, strict TypeScript, Server Components by default, semantic tokens, licensed assets, Blueprint preservation, WCAG 2.2 AA checks, least privilege and truthful verification. It requires a milestone report and external approval before the next milestone. The [development guide](../DEVELOPMENT-AGENTS.md) documents invocation, coordination, evidence and safe removal.

## E. MCP integrations

The project uses Figma for visual references, Drive for specifications and Playwright for browser checks. See the [Phase 02 report](PHASE-02-FIGMA-FRONTEND-REPORT.md) for the approved fallback when live Figma access is limited. No connector grants, credentials or external resources were created. Personal integration inventories are omitted.

## F. Skills

Use installed Next.js guides for the actual version and existing compiler, Tailwind conventions and npm scripts for TypeScript/CSS checks. Use the existing React best-practices skill for TSX review, Figma design-to-code and library guidance for approved visual/design-system tasks, Product Design audit for visual/accessibility critique, and Playwright plus Vercel verification for local behavioral checks. The project rules cover independent code review and defensive security. Use Supabase and PostgreSQL skills for approved later data/auth work, Vercel skills only in appropriate hosting/verification scope, and existing Resend guidance for email. Use local Git for diffs and linked project docs for reporting; the Pages and Word skills are not needed to write these requested Markdown files. Existing capabilities overlap, but no conflict justified deleting or installing anything. No new WORKSHOP skill was created: the durable instructions, specialist files and guide cover the gap.

## G. Hooks and safeguards

[The Codex hook definition](../../.codex/hooks.json) registers one **Stop** command, “Checking WORKSHOP staged files,” with an eight-second limit. [The script](../../.codex/hooks/review-gate.cjs) reads the Git index, ignores the root environment template, identifies staged font/key/environment paths and selected credential signatures, and emits a counts-only reminder. It does not read unstaged data for matches, enforce authorization, replace secret scanning, automatically inspect report quality or block Git commands. Scope, destructive Git actions and the external gate remain governed by project instructions and managed permissions. No Git hooks were installed.

The native runtime listed the hook as enabled but **untrusted** in an isolated trusted project. Its exact command was exercised in a separate disposable Git index: silent with no files, advisory for a benign file, two restricted paths and one synthetic credential match when staged, no secret or path disclosure, and correct behavior from a nested cwd. The WORKSHOP index was not modified. Actual lifecycle execution in the interactive workspace remains unverified; hook trust is separate from project trust.

## H. Permissions

This session had managed workspace-write access and restricted networking. Trust checks were isolated from the working tree. The existing Windows sandbox backend preference was not altered. [Project config](../../.codex/config.toml) requests only `high` reasoning and a three-thread limit. No sandbox, approval, execution policy, remote connection, global editor setting or credential was changed.

Use local Codex Agent mode with normal workspace access and interactive approval when elevated access is required. In the CLI, request `codex --sandbox workspace-write --ask-for-approval on-request` where allowed by managed policy; use a read-only parent session when edits must be impossible. Role instructions and app/plugin feature reductions do not override inherited sandbox, approval, provider or MCP configuration. No production access or automatic deployment is authorized.

## I. Files changed

| Path | Status and purpose |
| --- | --- |
| [AGENTS.md](../../AGENTS.md) | Modified: appended project-only sources, scope, quality and approval rules. |
| [config.toml](../../.codex/config.toml) | Created: project reasoning and concurrency. |
| [workshop_lead.toml](../../.codex/agents/workshop_lead.toml) | Created: lead profile. |
| [workshop_ui_ux.toml](../../.codex/agents/workshop_ui_ux.toml) | Created: UI/UX profile. |
| [workshop_qa.toml](../../.codex/agents/workshop_qa.toml) | Created: QA profile. |
| [workshop_security.toml](../../.codex/agents/workshop_security.toml) | Created: defensive security profile. |
| [workshop_reviewer.toml](../../.codex/agents/workshop_reviewer.toml) | Created: reviewer profile. |
| [hooks.json](../../.codex/hooks.json) | Created: Stop hook declaration. |
| [review-gate.cjs](../../.codex/hooks/review-gate.cjs) | Created: read-only advisory. |
| [DEVELOPMENT-AGENTS.md](../DEVELOPMENT-AGENTS.md) | Created: workflow and maintenance guide. |
| [CODEX-CUSTOMIZATION-REPORT.md](CODEX-CUSTOMIZATION-REPORT.md) | Created: verification and handoff evidence. |

All eleven changes are project-local: one modified file, ten created files, no deletions and no global changes.

## J. Verification evidence

`codex` below denotes the VS Code extension's bundled executable. Commands used an explicit safe-directory option for workspace Git reads under the sandbox identity; no Git config was changed.

| Command or check | Actual result |
| --- | --- |
| `code.cmd --version`; `code.cmd --list-extensions --show-versions`; `codex --version`; `node --version`; `npm.cmd --version`; `git --version` | Identified installed versions and extensions. VS Code printed sandbox Crashpad/user-log permission warnings but returned the requested inventory. |
| `npm.cmd ls --depth=0` | Exit 0; versions recorded in §B. Existing extraneous optional entries: `@emnapi/runtime`, `@img/sharp-wasm32`, `tslib`. No lockfile or dependency change. |
| `node <installed-openai-docs-skill>/scripts/fetch-codex-manual.mjs` | Initial sandbox network access denied; approved retry fetched current documentation. No source was sent. |
| `codex features list`; `codex mcp list` | Inventory succeeded. Hooks and the established multi-agent feature were enabled for the bundled CLI; the newer multi-agent feature flag was not enabled there. MCP list was empty for the sandbox identity; the project scope is summarized in §E. |
| `codex app-server generate-json-schema --out <temporary-dir>`; `codex app-server --stdio --strict-config` | Schema generated. Offline JSON-RPC `initialize`, `config/read`, `hooks/list` and `skills/list` returned. The default sandbox identity did not trust the actual worktree; an isolated trusted copy loaded its project layer, reported high effort and listed the Stop hook as untrusted. No model turn or trust change was performed in WORKSHOP. |
| `codex debug prompt-input "Check project instructions."` | Exit 0 in the isolated trusted copy; WORKSHOP guidance and Next.js-managed instructions present. |
| `python -` (TOML/JSON/file integrity probe); `node --check .codex/hooks/review-gate.cjs` | Project values, five role definitions, capability reductions, hook definition and Node syntax validated. New text checked for high-confidence credential formats, trailing whitespace and local Markdown link targets. No matched credential pattern; this is not a comprehensive secret audit. |
| Configured `Stop` command via `python -` and Git fixtures | Three cases passed: empty, benign and restricted/synthetic-credential index. Verified nested cwd, root template exemption and counts-only output. |
| `npm.cmd exec -- playwright test --list` | Exit 0; **33 tests in 4 files** enumerated. The full application suite, build, screenshots and assistive-technology testing were not rerun for this config-only task. |
| `git status --porcelain=v1 --untracked-files=all`; `git rev-parse HEAD`; `git diff --check`; `git diff --cached --check`; `git ls-files --deleted`; SHA-256 comparison | Branch/HEAD unchanged, no staging or deletions, no whitespace errors. Git reported an existing README CRLF-to-LF normalization warning; the README bytes did not change. All pre-existing work preserved as described below. |

## K. Repository integrity

- **Before:** `feat/phase-01-foundations`, HEAD `313ffb1483d3b1b32804155e8d2815e4739468de`; **27 tracked modifications**, **41 untracked files**, none staged or deleted.
- **After:** same branch and HEAD; **28 tracked modifications**, **51 untracked files**, none staged or deleted. The one additional tracked modification and ten additional untracked files are listed in §I.
- The start snapshot covered 74 files, including local font assets. All 73 except [AGENTS.md](../../AGENTS.md) were byte-identical afterward; that file retains its exact original prefix and has only the WORKSHOP section appended. All original Git status entries match. No branch switch, reset, clean, staging, commit, push, merge, deploy or feature implementation occurred.

## L. Outstanding actions

1. If the project wants the advisory hook active, review its command and linked script in a fresh local Codex session and explicitly trust it through `/hooks`. A native VS Code role-picker/dispatch check can be combined with the first approved use of a specialist; no extra connector or global permission is required.
2. If a future task needs remote GitHub connector access, verify that the selected connector identity can read the WORKSHOP repository. Local development and review do not depend on that access. Figma browser sign-in is only needed if the browser fallback is used.

## M. Final verdict

**CONDITIONAL GO.** The local setup is reviewable and ready for guided use: project settings and instructions loaded, the role files follow the installed Codex schema, the Stop command passed fixture tests, and the working tree was preserved. Full interactive verification remains conditional on explicit hook trust and first use of a role in the local VS Code Codex host. GitHub connector access is a separate optional limitation for local work. The next project milestone remains Phase 02B only after separate external approval.
