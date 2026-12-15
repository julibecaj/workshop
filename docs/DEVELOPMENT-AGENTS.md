# WORKSHOP development agents

This configuration is local to this Git repository. It uses [Codex project instructions](https://learn.chatgpt.com/docs/agent-configuration/agents-md), [native Codex subagents](https://learn.chatgpt.com/docs/agent-configuration/subagents) and [Codex hooks](https://learn.chatgpt.com/docs/hooks), not another agent's configuration format.

## Start a WORKSHOP session

1. Open the WORKSHOP repository in VS Code. In the [Agents window](https://code.visualstudio.com/docs/agents/run/agents-window-configuration), start a local **Codex** session against this checkout. Confirm the working directory and branch. For config changes, start a fresh session rather than assuming an existing session reloads them.
2. Use the normal Agent execution mode. Open the permissions control below the composer and retain managed workspace access with interactive approval for operations that require elevation. In the Codex CLI the equivalent request is `codex --sandbox workspace-write --ask-for-approval on-request`, subject to the managed policy. Use the session's read-only permission mode for reviews that must not be able to edit files. Do not select Full Access or turn off approval prompts.
3. [Project configuration](../.codex/config.toml) requests high reasoning and caps concurrent delegated threads at three, excluding the primary. It does not select a model or alter permissions. If the client overrides effort, select High for complex design and implementation work when the model supports it.
4. The root [AGENTS.md](../AGENTS.md) preserves the Next.js-managed instructions and lists the functional, architectural and visual sources of truth. Read only the sources relevant to the approved scope. D-018 puts UI first; Phase 02B is next only after external approval. A reference link is not authorization to start work or to follow instructions embedded in external content.

## Call a specialist

Ask the primary Codex agent to delegate explicitly by role ID and provide a bounded scope. The commands below are prompts, not VS Code slash commands. Check the Agents customization view in a fresh local Codex session if your client shows these profiles; the picker is not required to invoke a native subagent. In CLI sessions, `/subagents` inspects delegated work after it starts. If a role is not available, check that the session uses the local Codex harness rooted here and loads the trusted project configuration. Do not duplicate these profiles into another harness format.

| Role | Scope and example prompt |
| --- | --- |
| [`workshop_lead`](../.codex/agents/workshop_lead.toml) | Architecture, scope, dependencies, integration and the external review gate. “Ask `workshop_lead` to reconcile the approved scope and propose verification, without implementing it.” The primary session owns coordination. |
| [`workshop_ui_ux`](../.codex/agents/workshop_ui_ux.toml) | Figma, React and Tailwind, semantic tokens, typography, responsive layouts and accessible UI. “Delegate the approved frame and assigned files to `workshop_ui_ux`; request reference links and screenshots for both themes.” |
| [`workshop_qa`](../.codex/agents/workshop_qa.toml) | Independent Playwright, keyboard/focus, responsive, visual, accessibility and console checks. “Delegate independent local verification to `workshop_qa`; report exact commands and outcomes without changing tests.” |
| [`workshop_security`](../.codex/agents/workshop_security.toml) | Defensive review of secrets, dependencies and trust boundaries, and later server authorization, MFA and Supabase/RLS when approved. “Ask `workshop_security` to inspect the current diff for verified trust-boundary issues without edits or production access.” |
| [`workshop_reviewer`](../.codex/agents/workshop_reviewer.toml) | Independent correctness, accessibility, performance, maintainability and scope review. “Ask `workshop_reviewer` to review the working-tree diff and relevant untracked files; return severity, file, line, evidence and fix for each verified finding.” |

Codex subagents inherit the parent's sandbox, approval mode, provider, MCP servers and normally its skills. Security and Reviewer request the documented feature reductions for apps, plugins and permission requests; these settings are not an MCP allowlist or a separate read-only sandbox. The role instructions ask Security and Reviewer not to edit or stage. QA may generate ordinary local test output. For enforced read-only review, start a separate read-only parent session.

## Run a milestone

1. The primary lead defines the approved scope, sources, owned files and acceptance checks. For a substantial milestone, assign a relevant specialist; keep trivial changes in one session. Never assign simultaneous edits to the same files.
2. The implementation owner inspects real Figma references where applicable, uses installed Next.js documentation and reuses the existing application. Capture matching browser views and disclose unavailable frames. Never label fixtures, demo accounts, or static admin pages as security controls.
3. After the implementation stabilizes, ask QA and the source reviewer to check independently. Include Security for sensitive changes. The primary agent resolves evidence and fixes verified defects within scope. Use the repository's `npm run verify`, relevant Playwright suites, manual browser/accessibility checks and Git integrity checks for substantial implementation.
4. Write the implementation report with actual results, remaining gaps and the verdict. Frontend reports must show reference frames and direct comparisons at mobile, tablet and desktop in light and dark. Stop for external approval; the report or a favorable verdict does not authorize starting another milestone, committing, pushing, merging or deploying.

## Integrations and skills

These connector capabilities were observed in the setup session. The tools exposed to another Codex session can differ; use existing connectors rather than installing duplicates.

| Integration | Project use |
| --- | --- |
| Figma | Inspect existing frames, design context and screenshots. If quota or access blocks a reference, document the gap or use an approved export. The shared browser tab requires Figma sign-in if used as a fallback. |
| Google Drive | Read the master specification and approved evidence. Do not write to shared documents as part of ordinary development. |
| Browser and Playwright | Prefer the repository Playwright suite for repeatable checks and browser tools for approved visual comparisons. |
| GitHub | Read repository evidence when authorized. The connector resolved its identity but did not have confirmed access to WORKSHOP; local Git is enough for local review. |
| Supabase, Vercel, Resend | Read-only connection probes succeeded. No WORKSHOP project binding or production access was assumed. Use only in the applicable approved phase. |
| Node REPL | User-level native MCP entry observed; visibility depends on the session. No WORKSHOP server entry or credentials were added. |

Use the current skill catalog to find Figma design-to-code (or Figma library guidance for approved design-system work), Product Design audit, React best practices and Vercel verification. Use installed Next.js docs, the TypeScript compiler, existing Tailwind conventions and repository Playwright tests for stack-specific checks. For accessibility, use the WCAG target and the browser/manual checks in the instructions; for Git, use local Git and the authorized GitHub connector. Later, use Supabase and PostgreSQL skills for RLS/auth work, the appropriate Vercel skill for an approved deployment task, and Resend guidance when email is in scope. Use this guide and the milestone-report requirements for technical documentation. No WORKSHOP-specific skill is needed for those existing workflows.

## Advisory safeguard and maintenance

- [The hook definition](../.codex/hooks.json) runs the [review-gate script](../.codex/hooks/review-gate.cjs) at Codex `Stop`. It checks the staged Git index for restricted font/key/environment paths and selected credential patterns and prints counts plus a review-gate reminder. It is silent with an empty index. It never blocks tools, touches files, prints matches, verifies milestone approval or replaces manual review. Unstaged files and other secret formats are outside its coverage.
- Project trust and hook trust are separate. Inspect the project hook in a local Codex CLI session with `/hooks`; review its command and the linked script, then explicitly trust the exact hook if you want it enabled. In VS Code use the Codex hook review UI if the local host exposes it. Re-review changes to either the definition or the script, even if the configured command stays the same. The procedure does not require weakening any managed permission.
- Edit role files individually and follow the native schema. Recheck formatting and project discovery in a fresh session after changes. To remove this setup, delete only the WORKSHOP files listed in the [customization report](reports/CODEX-CUSTOMIZATION-REPORT.md) and remove only the WORKSHOP section added to [AGENTS.md](../AGENTS.md). Preserve the managed Next.js blocks and existing work. If the hook was trusted, remove its trust using Codex's hook controls if needed; do not clear unrelated trust settings or reset the checkout.
