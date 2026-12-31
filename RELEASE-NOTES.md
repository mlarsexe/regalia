# Regalia 0.10.0 — Project activity and navigation

Created by mlars.exe · MIT License

**Run a provider-neutral assistant dashboard on your own computer.** Regalia is a browser-local workspace for one configurable coordinator and optional separately authorized contributors. This release keeps the existing offline HTML workflow and adds clearer project-level visibility. No hosted account, API key, provider connection, installer or native Windows runtime is required.

## What changed
- Workspace order now matches the current navigation: Overview, Work board, Field notes, Resources, Agent Command, then Projects and Settings. Project reordering, all eight Agent Command tabs and all five Skills views remain.
- Project pages lead with a plain Next action. Consistent, default-open panels present Analytics overview, Jobs & contract delivery when relevant, Search reports, All metrics and Reported aggregates. Related sources stay visible. Collapse a panel without changing saved data.
- Record fictional or manual search, proposal, contract and credit activity with a source, observed date, status and supported values. A recorded proposal/contract is an event, not a unique job, a verified outcome or revenue. Credit changes may be positive, negative or unknown; a known subtotal is not an account balance. No marketplace submission or polling is performed.
- Review report-backed skill use and reversible archive history as before; installed/available does not mean used. No automatic archive or agent staffing claim is made.
- Keep the existing local editable workspace, scoped task handoff and explicit operator review. Project-wide activity remains outside the single-task handoff.

## Compatibility and storage
Existing backups without the new activity member remain readable. After recording project activity, the versioned projectActivity v1 extension requires this release or a compatible newer reader. Earlier readers reject extended snapshots; do not strip the field to downgrade. Keep your earlier working HTML and a verified private backup, and inspect a backup before creating a separate copy. Import does not overwrite the original workspace. Storage is tied to the local file and browser profile; moving the HTML or clearing browser data can make saved work unavailable.

Use the complete release folder in a compatible browser. Node 24 is optional for development and the local handoff helper. The browser-local architecture is not tied to a Windows installer; the evidenced browser QA is Windows Edge. Native Windows packaging is not part of this release. No external connectors, cloud synchronization, automatic delegation, background execution or automatic publication are included.

## Validation
Two clean builds matched, 19 existing and four new contract test groups passed, and the focused offline UI/backup rehearsal passed 45 checks. The gallery uses only the fictional runtime and follows the navigation order, with one light Overview to demonstrate theme support. The independently reviewed gallery has 26 fictional views in seven navigation chapters (25 dark and one light Overview), with zero OCR privacy-pattern hits or PNG metadata properties. The backup screenshot shows inspection only, not a completed restore. No broader browser/device support or independent identity verification is claimed.