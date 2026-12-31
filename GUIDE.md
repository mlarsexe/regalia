# Regalia field guide

## Choose the right starting point

| Goal | Action | What to check |
| --- | --- | --- |
| Explore the dashboard | Try fictional demo | The sidebar status reads Fictional demo and the study day is June 14, 2026. |
| Organize your own trial | New workspace | The workspace is empty. No projects, readings or outcomes are inherited. |
| Continue after a break | Open the same HTML file, then Open beside the matching ID | The revision and workspace label agree with the last session. |
| Verify a saved JSON file | Import backup → Inspect backup | Compare workspace name, counts and source revision. Cancel without importing unless a separate copy is wanted. |

## Navigation map

| Where | Visible order or controls | What changes |
| --- | --- | --- |
| Workspace | Overview → Work board → Field notes → Resources → Agent Command | Overview has progress and blockers. Work board filters by project and status. Field notes searches evidence. Both Resources links use the same reference list. |
| Projects | Project 1 → Project 2 → Project 3 in the demo | Static Next action, open-by-default Analytics overview, Jobs & contract delivery when applicable, Search reports, All metrics, Reported aggregates, and static Related sources. Project selection and Settings order retain stable IDs. |
| Sidebar bottom | Snapshot details → Settings → local status | Inspect the short workspace ID, counts and save time. Manage appearance, names, order, backup and switching in Settings. |
| Top right | Updates → theme | Inspect recent events and reread the selected local save using Refresh saved workspace. No source query occurs. |
| Agent command | Brief → Log → Recurring → Agents → Skills → Resources → Info & workflows → Recovery | Open an assignment, filter history, inspect reports and plan recovery. The highlighted tab is the current view. |
| Skills | Registry → Usage by Task → Most Used → When to Use → Archive | Open a skill for details and a confirmation step. Archive excludes future links and new claims. Restoration re-enables those uses. Both preserve existing evidence. |

The mobile menu follows the same order. The [gallery](Preview.html) shows the current fictional workspace; Project 1 supplies the representative project and activity views. The other projects remain available. The sidebar and command links share the same tasks and references. Temporary filters reset when switching workspaces.

**Reading the evidence.** A skill is counted once per distinct task with a matching report. A blocked task or a superseded edition may contribute evidence of use. Invocation counts and available staffing hours are unknown. Log stage filters describe current task state. Event filters select the original report or decision. Use History for the sequence.

**Recurring and recovery.** List opens first. Calendar shows supplied plan dates, manual dates and UTC attempt dates. Unknown plan timing remains separate. No free-text pattern is expanded. Recovery matches retries in saved order only for the same task, routine and known slot. An unpaired attempt stays separate. Open the history before editing a blocked task or reviewing a proposed result. The app never performs a retry itself.

## Record project activity

Open a project and choose Record activity. Select Search, Proposal, Contract or Credit and its reported status. Enter source and date; leave unknown date or numbers blank. Search counts are screened and retained, and credit changes use signed numbers. Saved rows are local reports, not external submissions or verified account balances. Project-wide activity stays outside the scoped task handoff.

## A first project in five steps

1. Create a project with a name and lead. There is no required industry or three-slot layout. Add a fourth if useful. Use Settings to rename it or move it up. Tasks retain their project references.
2. Create a task with an owner and a concrete next action. Use Ready, In progress, Blocked or Done. Open the same task to revise the title, ownership, instruction, date or stage. A missing due day is allowed.
3. Record a decision in Field Notes. Describe the finding, supporting detail and next decision. Keep a text reference in Resources. Record a skill in Agent command → Skills before linking it to a new role in Agent command → Agents.
4. Create a recurring definition. Enter timing in words and a planned day only if known. Record a check when you have an outcome. Reviewed, Skipped, Needs review and Failed describe manual entries. Regalia never issues a reminder or advances a date.
5. Reopen the workspace and verify your changes. Save a backup to a location you control. Inspect it before relying on it. A backup restores the current snapshot into a separate instance and excludes the prior recovery snapshot.

## Read the charts

The overview counts tasks currently marked Done by their completion day. It is a snapshot, so reopening an old task can change an earlier total. Local work uses UTC calendar days. Due days are calendar labels. The demo clock stays fixed even after reopening. Save times are real UTC instants.

Seeded projects show distinct fictional measures under their project names. These are independent of task edits. New projects use completed tasks instead. Days before coverage begins are unknown. Values are summed only within a single measure, gaps stay visible, and comparisons require two complete weeks. No business metrics are collected automatically. Project activity can be recorded manually with a reported source and date.

## When device time goes backward

Read the saved sequence in Agent Command or task History. A later decision can show an earlier device time. The notice leaves the original timestamps intact. Follow the linked events and revision numbers within each workspace. A restored copy begins its own revisions. If an observation time affects a decision, confirm it independently before relying on it. Inspect the device clock before requesting another proposal. The fictional screenshot series uses a separate, controlled test clock.

## If something goes wrong

| Symptom | Action |
| --- | --- |
| A newer save exists | Keep any unsaved text separately if appropriate. Close the form and use Settings → Reload workspace. Reconcile the latest state before retrying. |
| No verified prior version | No usable predecessor is present. Use an inspected local backup if available. Do not reset another instance. |
| Current version unreadable | Confirm the affected workspace. The recovery action restores only its verified predecessor. No undo is offered immediately afterward. |
| Storage unavailable or full | Avoid repeated writes. Check the browser profile and available local storage without clearing site data. If possible, preserve a local backup. |
| Backup rejected | Use a compatible earlier or current local backup. Activity-bearing snapshots require a projectActivity v1 reader. Editing, reformatting or exporting the fictional sample is not supported for import. Never bypass a mismatch. |

This candidate does not delete workspaces, merge backups, edit existing reference entries or support shared collaboration. The same browser profile can access its saved workspaces. Keep trial material non-sensitive.
