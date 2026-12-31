# Regalia

**Creator** · mlars.exe  
**Version 0.10.0** · Project activity v1 · [MIT License](LICENSE)  
`SPDX-License-Identifier: MIT`

**Run it on your computer.** Explore an AI management dashboard without a hosted account, provider connection, API key, server or installer. [Open the local preview](Preview.html) · [Launch Regalia](Regalia.html) · [**Full screenshot gallery**](SCREENS.md)

Regalia was originally designed around the workflow of **Dot, the personal AI assistant in ChatGPT**. It gives you one place to see what your assistant has been asked to do, which results need a decision, and what evidence supports them. The dashboard itself is provider-neutral: you can adapt the documented local handoff workflow to other assistants, such as Claude or Grok, when they can read and produce the required files. These are illustrative possibilities, not built-in or independently verified integrations. The default coordinator display name is Dot; change it in **Settings**. Optional delegates can contribute to the same task history. Regalia is an independent project, not an official product of or endorsed by any assistant provider. It does not connect providers or run agents.

![Overview of progress and blockers across three fictional projects](screens/01-overview/01-overview-dark.png)

## Screenshot tour

[Overview](SCREENS.md#01-overview) · [Work board](SCREENS.md#02-work-board) · [Field notes](SCREENS.md#03-field-notes) · [Resources](SCREENS.md#04-resources) · [Agent Command](SCREENS.md#05-agent-command) · [Projects](SCREENS.md#06-projects) · [Settings](SCREENS.md#07-settings)

All 26 captures are grouped in seven navigation chapters, including one light Overview alternative. Handoff and backup inspection sit with their related Agent Command views. [Browse the numbered screenshot folders](screens/).

**Local handoff and recovery.** Give your coordinator a task through a scoped JSON file. Review a proposal before recording it and decide separately whether to close the task. Restore an inspected backup into an independent copy for a successor. [See the additional walkthroughs](SCREENS.md) · [Follow the handoff steps](OPERATING.md)

## Start here

1. Extract the entire release ZIP into a new folder and keep it there. Double-click **Regalia.html** in a compatible browser profile (tested on Windows Edge).
2. Choose **Try fictional demo** to see a populated workspace, or **New workspace** for an empty start. Give the workspace a name. Each has an independent ID. Use only fictional or non-sensitive trial material.
3. Start at **Agent Command**. Select an assignment to inspect its brief, see a decision or prepare a local handoff. Use **Log** to follow errors, repairs and reviews.
4. Return to the same file and browser profile. Match the workspace name and short ID before opening. If you move a file, read the [recovery guide](GUIDE.md) first.

## Find your way around

[Navigation map and controls](GUIDE.md) · [Overview](Preview.html#01-overview) · [Project work](Preview.html#06-projects) · [Eight Agent Command tabs](Preview.html#05-agent-command) · [Five Skills views](Preview.html#Skills) · [Research and decisions](Preview.html#03-field-notes) · [Resources](Preview.html#04-resources) · [Settings](Preview.html#07-settings)

Start in **Brief** for open decisions. **Log** filters the saved work history. **Recurring** compares plans with evidence in a list or calendar. **Agents** maps roles to contributors. **Skills** shows reported uses by task and supports reviewed archiving. **Resources** opens the shared reference notes. **Info & workflows** describes who does what. **Recovery** groups failed attempts and retries and links to the next safe action.

Use **Updates → Refresh saved workspace** to reread the current local save. It does not contact a source. Use **Snapshot details** for revision and counts. Backup and switching are under **Settings**.

**Compatibility** — Before archiving a skill, keep a verified copy of any earlier backup. After the first archive, use 0.10.0 or a compatible reader for handoffs and backups, even after restoring that skill. Earlier incompatible readers reject the archive history extension.

## What the fictional studio demonstrates

| Project | Decision | Evidence to inspect |
| --- | --- | --- |
| Project 1 | Which freelance brief should get a scope draft? | Pip removed four repeated rows, screened 36 distinct postings and retained three. Rowan checked the shortlist. Read both editions in Field Notes. |
| Project 2 | Which planner should lead the preview? | 17 of 28 fictional readers chose the weekly grid. See the separate failed link check and successful 12-file retest. Rights still need review. |
| Project 3 | Which organizer should be prototyped? | 14 of 24 sample requests favored adjustable dividers. One of five drawer tests failed. The next step is a smaller corner test. |

Open [the research report](screens/03-field-notes/05-report.png) or search **Field Notes** for “Rowan”. Use **Agent command → Agents** to follow Pip to Contract screening and see its reported use. Compare a planned check with actual sample attempts under **Recurring**. Four reported attempts cover two reported slots. Free-text cadence cannot establish how many runs were due.

The [Work board](screens/02-work-board/03-board.png) and Agent Command use the same tasks. The [project view](screens/06-projects/23-project.png) keeps activity counts separate from the research sample. In Project 2’s analytics table, June 10 is unknown and June 13 is zero. The six known days total 37 sample downloads. No cross-project sum is implied.

## Bring your own assistant

Read [AGENTS.md](AGENTS.md) and the [tested operating example](OPERATING.md). In a blank workspace, create a project, an open task and any needed routine. Add a skill in **Agent command → Skills** and link it to a new role under **Agents**. Assign the task and choose **Prepare handoff**. An authorized assistant can use the optional Node 24 helper to read that one task’s context and propose one result or blocker, including a contribution, skill use, research edition or check attempt.

Inspect the proposed change locally. Recording a proposal leaves the task open. Human review determines completion. A separate review can be recorded with the reviewer’s name, method and evidence. Regalia cannot authenticate the contributors. Re-export the task to confirm the recorded event and its predecessor. A new coordinator can continue after an inspected backup restore and a fresh handoff.

**Local operation.** No API connectors, unattended collection, file watching, hosted dashboard or automatic publication. [Draft positioning and possible future integrations](LAUNCH-DRAFT.md).

## Protect your work

- **Back up a local workspace** in Settings. Download the JSON file to a private local folder. It contains the current data and preferences in readable text. Keep it out of source control. Select **Import backup** at the starting screen and **Inspect backup** to check the saved file without importing. Cancel after verification or choose a name and **Create separate copy**. Restore never overwrites an existing workspace.
- **Undo the last save** using Settings → Restore version when available. This restores a complete prior snapshot, including preferences. If the current version is damaged, use the chooser’s recovery option only when it identifies a verified earlier version. Save a separate backup before testing recovery.
- **Demo export** generates the base fictional records without your edits, generated work log or project activity. It cannot be used as a backup. Use Prepare handoff on an assignment to inspect its history.
- Earlier preview users should first inspect a local backup in this version. The new entry opens its own storage at a different location. Import creates a separate workspace. Keep the earlier file intact.
- The browser stores workspaces in IndexedDB for this file location. Moving the file, changing its name or browser profile, or clearing site data can hide or erase work. Try the original location first. A saved HTML file alone does not contain your workspace. There is no authentication, encryption, shared access control or synchronization.

## Review and development

See [CONTRACT.md](CONTRACT.md) for data and recovery rules and [TESTS.md](TESTS.md) for actual evidence and limits. In a no-profile PowerShell session at the source root with Node 24 installed, verify the entry and run the bounded tests.

~~~powershell
node build.cjs --verify
node --permission "--allow-fs-read=$PWD" --no-addons tests/core.cjs
node --permission "--allow-fs-read=$PWD" --no-addons tests/exchange.cjs
node --permission "--allow-fs-read=$PWD" --no-addons tests/records.cjs
node --permission "--allow-fs-read=$PWD" --no-addons tests/activity.cjs
~~~

The optional Windows browser rehearsal creates a disposable Edge profile inside tests. Review its prerequisites before running it.

~~~powershell
& ./tests/browser.ps1
~~~

To reproduce the HTML, copy only build.cjs, sample.js, core.js, exchange.js, store.js, team.js, operations.js, command.js, studio.js, studio.css and shell.txt into a new empty folder. Run the following from that folder. The builder refuses to overwrite an existing entry.

~~~powershell
node build.cjs
~~~

The display label is a single build setting called product in build.cjs. Keep transport identifiers and filenames stable. A changed label requires new build and display checks. Original Regalia release material is available under the [MIT License](LICENSE).

## License and privacy

Copyright (c) 2026 mlars.exe. Keep the [MIT copyright and permission notice](LICENSE) with copies or substantial portions of the software. The software is provided as is, without warranty or a commitment to support, updates or ongoing maintenance.

The projects, people and activity in the examples and screenshots are fictional. The release includes no private workspace data, accounts, credentials or connected AI provider. Your own local records and exports are separate. Keep backups and handoffs private. Node 24 is optional for the helper and development checks. Neither Node nor a browser is bundled.

## Changes in 0.10.0

See [release notes](RELEASE-NOTES.md) for the feature update and compatibility limits, and [feature parity map](FEATURE-PARITY.md) for adopted, adapted and deferred features. The earlier Preview 09 / Edition 08 remains in prior release history.

## Project activity

Project pages now lead with a static Next action, followed by default-open Analytics overview, Jobs & contract delivery (only when relevant records exist), Search reports, All metrics and Reported aggregates. Related sources stay visible. Record activity adds a local manual source/date/status record. It neither queries a marketplace nor submits proposals. Proposal and contract rows are **events**, not unique jobs, wins or earnings. Credit/debit amounts are signed changes; the known subtotal is partial if values are unknown. Account balance is unknown. The fictional Project 1 includes earlier sample activity distinct from its June 8–14 shortlist; no real employer, marketplace or transaction is represented.

Earlier compatible backups without projectActivity remain readable. New activity-bearing backups and snapshots require the new projectActivity v1 reader; earlier runtimes reject this extension. Existing snapshots without projectActivity stay unchanged until the first recorded activity. Keep the earlier app and verified backup separate. Single-task handoffs exclude project-wide activity by design. The generic native Windows host is deferred; this release remains browser HTML, not an installer.

## Maintain a separate neutral release

Regalia has its own source and release history. There is no automatic sync. A major update elsewhere does not change this copy or its version.

1. For each proposed release, compare approved feature descriptions with the [navigation map](GUIDE.md). Record each feature as adopted, adapted, deferred or excluded in the changelog. Record changes in behavior and compatibility. Keep private code, data, paths, history and deployment configuration out.
2. Implement only reviewed generic changes here. Exercise migrations with fictional old and new records, including rollback and rejection of unsupported formats. Preserve the last working release and verify saved state after reopening.
3. Build twice from clean source, compare outputs and run the affected flows, a refusal case and a neighboring behavior. Verify the exact packaged entry and regenerate affected gallery images from that build. For documentation-only changes, compare app, source and screenshot hashes before reusing a capture. Check every member, metadata, sensitive content, name, rights and license.
4. Choose a semantic version for the neutral release. Use major for breaking changes, minor for compatible features and patch for compatible fixes. After approval of the exact files, license, destination and visibility, tag the reviewed source and publish the matching changelog and checksums. Read back the published files and verify their hashes. Hold on mismatch.
