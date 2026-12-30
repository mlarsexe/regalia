# Regalia v1 • View and storage contract

**Source map.** sample.js supplies the independent fictional example. core.js creates and validates the unified state and applies commands. exchange.js validates scoped handoffs and proposals using the same core. handoff.cjs is the optional standard-input adapter. store.js handles browser transactions, previous versions and backup transport. command.js, team.js, operations.js, studio.js, studio.css and shell.txt implement the Regalia interface. build.cjs embeds the reviewed files in Regalia.html and derives its content security policy. No runtime installation, remote API or service is part of the page.

**Compatibility.** This Regalia preview retains the original lowercase storage keys and file format identifiers, including daymark-ops-1. They are machine-readable protocol names, independent of display branding. The entry has a different file path and therefore a separate browser namespace. Choose an inspected backup for migration. A handoff is never a backup. Re-export after import so the recipient sees the new workspace UUID and revision.

## Optional catalog history in edition 08

The workspace may contain **skillChanges**, a list of up to 400 confirmed catalog transitions. Each record has exactly id (fresh UUID), skill (existing skill UUID), at (UTC device instant) and archived (boolean). Read in list order. No history means active. Archive and restore alternate per skill ID. The number of records plus the number currently archived cannot exceed 400, reserving space for restoration. Device time may reverse. The list records local operator confirmations without authenticating the operator.

The catalog action requires explicit confirmation and saves through the same revision guard as other changes. Cancel saves nothing. Existing skill links and reports remain intact. New role links and new typed proposals must use active IDs. Prior exact receipts remain readable. An unrecorded proposal against an older revision is stale even if the skill was later restored. Reports remain attributed to the original ID. The ranked view counts distinct tasks with reported use per skill, including past evidence and blockers. No installation or execution state changes.

The workspace catalog travels in each scoped packet, including status history when present. No other project's task history is added. Local backup and restored copies preserve the catalog history. Full-snapshot rollback restores the catalog and history in that snapshot and can therefore remove later changes. Keep a backup first. The history is neither signed nor an external journal.

**Compatibility gate** — Edition 08 reads edition 07. Edition 07 rejects an extended snapshot or handoff after a catalog change, including after restoration. Use matching edition 08 readers and helper for that state. Preserve the earlier local file and backup separately. Do not strip history to downgrade.

## One snapshot per workspace

| Field | Contract |
| --- | --- |
| schema, id, mode, name, revision, at | Schema 1, generated UUID, local or demo, name up to 60 characters, positive increasing revision, UTC save instant. |
| theme, density | Light or Dark, comfortable or compact. Per workspace. View filters and dialog state are temporary. |
| day, historyFrom | Calendar bounds. Local UTC day at save and coverage start. The view uses current UTC today for local charts. Demo days June 1–14, 2026. |
| projects | Up to 32 unique normalized names with generated IDs, lead, display color, coverage start, optional fictional metric and 14 daily nonnegative counts or nulls. List order controls display. |
| tasks | Stable ID, project ID, title, owner, detail, stage, optional due day. Only Done has a completion day. Changing stage never changes task identity. |
| routines, checks | A definition holds project, name, cadence text and optional next day. Each user-entered outcome has its own ID, definition ID, recording day, result and note. No inferred occurrences. |
| notes, resources | Project-bound text metadata. Notes include a day, summary, body and decision. Resources contain category and inline text. No URL or path activation. |
| agents, skills | Separate named role and skill descriptions. Role links must resolve to distinct skill IDs. No runtime identity, usage or performance claims. |

At most 32 workspaces per file namespace. Each ordinary non-project entity list is limited to 200 rows. IDs are unique inside an instance. The same project ID in an imported copy belongs to a different instance. Names never select storage. Only canonical compact JSON as emitted here is accepted. Parsed round-trip comparison rejects ambiguous repeats, including equivalent escaped property names. The validator rejects unknown fields, unresolved references, invalid dates and unsupported modes. Calendar bounds are 2000–2099.

## Optional work record · version 1

A legacy packet stays readable without inferring contributions, attempt times or verification. The new adapter accepts the original request or the same ordered fields with **work** last. Regalia 06 is required to read this extension. See the [working PowerShell example](OPERATING.md#use-the-local-adapter). Keep the existing 6,000-byte request and 10,000-byte proposal limits. Check the 4 MB backup boundary before relying on a workspace.

| Record | Required fields and constraints |
| --- | --- |
| work | version 1, actorId, skillId, source, observed, precision, report, attempt. The role ID must resolve and its display name must equal actor. The name can be up to 100 characters here. The skill ID must belong to that role or be null. Source is a short text description up to 160 characters. |
| Observation | precision is day with YYYY-MM-DD or instant with millisecond UTC. Observation cannot follow the proposal at its supplied precision. Keep both the source time and the distinct device recording time. |
| report | Null or series UUID, edition, title (100), question (200), finding (550), recommendation (280), limitations (280), model (60 or null), effort (40 or null). Start at edition 1 and append consecutive editions on one task. Each event preserves the exact prior record in retained history. A rollback or restored backup can remove later history. |
| attempt | Null or rule UUID in the task project, slot (UTC instant or null), at (UTC instant), outcome, detail (280). A slot is the reported due time. The attempt cannot precede the slot or follow observation. Attempted, Failed and Skipped require blocked. Completed requires result. Record each retry with a later attempt instant on the same task. Completed and Skipped close that slot. Unslotted entries never establish scheduled coverage. |
| check | Only an operator’s separate review of the latest result containing work may attach reviewer (60), method (140) and evidence (280). All three or none. A matching actor and reviewer label is refused. Even a distinct label cannot authenticate identity or establish independence. |

The contribution ID is the existing event UUID. Follow its task, predecessor and review links. The workflow’s suggested method differs from a reported skill application. A role listing, display name, skill link or manual outcome has no runtime telemetry. The coverage view counts distinct reported rule/slot pairs and definitions with reports. Free text cannot supply the total due, and no completion rate is inferred. Evidence from other tasks is omitted from a scoped packet. The complete workspace is checked again before a write.

## Operating contract 1

The optional assistant field holds a display name (32 characters, default Dot), origins (up to 24 earlier UUID, revision and snapshot digest triples), log (up to 400 records) and optional retired event IDs (up to 800). Old data without this field has no assigned work. Each log record binds origin workspace, recorded revision, UTC recording instant, source base and packet digests for assistant proposals, and the event. An assignment references a task in the same workspace. The latest event determines which proposal can be reviewed.

| Format | Exact scope and effect |
| --- | --- |
| daymark-handoff-1 | format, base, scope, operations, view, sha256. The base is the SHA-256 of the complete compact saved workspace. The packet hash covers all preceding fields in order. The view includes one assigned task, its project, related checks and reference material, task-specific log, workspace settings, lineage, role and skill catalog. No other projects, unassigned tasks or retired ID list. It is a projection. Its digest differs from the full base. |
| Adapter request | workspace, task, actor, workflow, kind, note, evidence in this order. UUIDs must match. Actor up to 32 characters. Choose decision, quality or brief. Kind must be result or blocked. Note and evidence are required plain text up to 280 characters each. Keep compact UTF-8 JSON to 6,000 bytes. |
| daymark-proposal-1 | format, workspace, revision, base, packet, events. The last field is an array with exactly one event. Bound to the actual workspace UUID, current revision and both digests. Limit 10,000 bytes. No approval or arbitrary row changes. |
| Event | id, task, kind, actor, source, at, precision, note, evidence, workflow, role, skill, supersedes. UUIDv4 event ID, task UUID, claimed actor, source proposal, UTC ISO timestamp with milliseconds, precision instant. Workflow determines suggested role and skill. Supersedes references the prior event on this task. Source time must fall between base save and recording. Check device clocks on refusal. |
| Receipt | origin, revision, recorded, base, packet, event. The readback matches the stored event and original revision. History preserves the recorded source and actor label even after a rename. Look at the latest event for current status. |

**Transitions.** Assign a previously unassigned open task. Its owner does not change. A proposed result leaves task stage unchanged. A blocker sets Blocked. A replacement points to the prior event. After operator confirmation the writer compares the complete saved head in a transaction, commits one new version, reloads and compares the receipt. Exact repeat with the same retained ID, fields, revision and digests is a no-op. Changed duplicates and unknown task or predecessor IDs fail. A receipt proves recording only. Semantic accuracy, contributor identity, skill use and external effects are unverified.

Only explicit review of the latest result can mark assigned work Done. A manual Workboard edit records an edited event, invalidating earlier proposals or decisions. Reopen a closed assignment before editing. Ordinary unassigned tasks retain manual completion. Work log UI shows eight recent entries and links to full per-task histories. The demo clock is fictional. Log recording timestamps use the device clock. A sample review is fictional.

**Clock disagreement.** The UI checks adjacent retained log entries in validated sequence order and the current save against the latest recording. A recorded or reported time earlier than the preceding recording displays a warning. Equal instants are allowed. The UI preserves raw values and never reorders entries by timestamp. Within a workspace, use the validated revision sequence and predecessor IDs. After restore, distinguish inherited entries from the new revision chain. This check cannot detect arbitrary clock inaccuracies, unlogged actions or discarded history. Existing date validation and proposal time constraints still apply. The controlled test clock runs only in disposable browser rehearsals.

**Lineage limits.** Restored copies inherit entity IDs and events with original attribution. New proposals require the copy UUID and its fresh digest. Ordinary rollback retains withdrawn event IDs so a reissued ID cannot overwrite history. Reversing that rollback can restore the original receipt. Emergency recovery can only know the surviving valid snapshot. Lost history, older independent backups and deliberate local storage edits cannot be audited globally. On uncertainty stop and reconcile with the last inspected local backup. Digests provide consistency checks only. Text is not inspected for the truth of its claims.

## Save, restore and transfer

A digest of the local document location selects the database. Query and fragment do not select an instance. Each IndexedDB record contains the head and at most one previous snapshot. Its metadata binds instance, mode, current revision and the content digests. The metadata also carries a consistency checksum. A read verifies the relevant digest, identity, mode and revision. A previous state must be exactly one revision older. A single strict-durability read-write transaction compares the previously read record and replaces both snapshots together. Failure aborts the transaction. No change is reported as saved before completion.

Ordinary restoration promotes the verified previous content as a new revision, retaining what it replaced. Emergency recovery requires an unreadable current version and verified linked predecessor. Recovery discards the damaged head, clears the predecessor slot and leaves no misleading immediate undo. The checks are for consistency. They do not authenticate writers or protect against a person able to rewrite browser storage.

Local backup checks the displayed state against the saved head. A compact daymark-backup-2 envelope contains format, operations, payload and sha256. Its digest covers the compact first three fields in order. The operations catalog must match exactly. The previous daymark-backup-1 envelope without an assistant field is readable with its payload checksum. New backups require this reader. The application checks its serialization before offering a download. Inspect the saved file to verify disk bytes. Import accepts a single local-mode envelope up to 4 MB, rechecks the digest and strict schema, preserves row relationships and assigns a fresh workspace ID, a new name and revision one. Demo export always regenerates the unedited original under a separate fictional-example-only format. Neither action automatically transmits data.

The application uses native browser APIs and system fonts. No external library or bundled runtime is needed. Local-file persistence depends on browser policy. This is a non-sensitive prototype with no authentication, remote backup, background execution or multi-user isolation.
