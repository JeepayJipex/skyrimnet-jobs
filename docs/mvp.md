# Riverwood sawmill hand — technical slice and MVP decision

Hod hires the player at the Riverwood mill. The player can work repeat shifts and leave the job through explicit dialogue. Gerdur is the first coworker who can recognize the job in SkyrimNet conversation. Verify both proposed placed references against base records and the qualification load order before committing record IDs.

## Technical vertical slice

Use this deliberately simple loop to validate authored references, activation, task progress, save/load, idempotent settlement, MO2 packaging and scoped SkyrimNet awareness. SkyrimNet Jobs owns the gameplay and persistent state in its own records and Papyrus. The slice runs independently of AJO, Real Work and Nolvus-specific records.

### Test loop

1. Ask Hod for work and accept employment. Use one journal entry to find the mill work points and to see shift progress.
2. Ask Hod to start a shift. Move three marked billet loads from a woodpile to the mill rack, one carried load at a time. Activating the project-owned pile assigns a load. Activating the project-owned rack while carrying one credits the delivery. Display progress after each delivery. Loose firewood, other piles and repeated rack activation award no progress.
3. Report back to Hod when all three loads are delivered. Receive 15 gold once for that shift. The job remains active for another shift.
4. Cancel a shift with no pay or resign through Hod. If the employer becomes unavailable permanently, retire the pending shift with no payout on recovery and clear the active task. Leaving the mill and returning preserves progress.

Start with in-world activators and journal feedback. Qualify a simple pickup and drop-off interaction first. Add work animation only after verifying that it can run on the intended engine and modlist without becoming the accounting signal.

## Minimal implementation

- One project plugin owns the quest, dialogue, objectives, two placed activators and alias bindings. Use one Papyrus quest controller. Station scripts submit the activation and actor reference to it. Inspect the base and winning records before placing the two workplace references.
- The quest persists employment, shift sequence and phase, credited count, carrying state and last settled sequence. Valid transitions are hire, start, pick up, drop off, report, cancel and resign. Validate the current state and required references at each transition. Use a single settlement entry point, guard its side effects against callback re-entry, and use the fixed authored Gold001 reward. If game testing exposes a save/VM interruption between the grant and the settlement state, resolve it before release.
- In the SkyrimNet increment, publish a minimal scoped read projection from the quest into StorageUtil. Rebuild or clear it on relevant transitions and load. Render for one placed actor at a time and separately check the recipient when contexts are merged. Hod sees job and ready-to-report status. Gerdur sees employment and whether a shift is underway. Other NPCs receive no added job context. Dialogue leaves quest mutations to the explicit game controls.

## Technical PR sequence and observable acceptance

| PR | Scope | Manual pass criteria |
| --- | --- | --- |
| 1. Sawmill interaction | Author hire/quit, one shift, pile/rack and journal feedback. The completed shift is visible for the next increment. | In a disposable MO2 profile, accept and start a shift, deliver three loads, see 0 → 3 and the report objective. Double-use the rack and use a wrong object or bring loose wood. The count stays correct. Leave and return, reload with a load in hand and abandon/restart without carrying over credit. Quit and verify job/task state is cleared. |
| 2. Settlement and recovery | Add Hod's report dialogue, repeat shifts, payment and recovery for employer loss. | With known starting gold, report early, report at 3/3, and attempt duplicate or rapid reports. Observe deltas of 0, +15 and 0. Start and complete a second shift for a separate +15. Reload before and after pay. Verify cancellation, resignation and employer loss cannot mint pay and that a previous character's state does not carry over. |
| 3. Scoped SkyrimNet awareness | Add an external layer and projection for Hod and Gerdur. Package and validate the content with the matching DevKit. | Inspect prompts for Hod, Gerdur, an unrelated speaker, mixed speaker/target, nearby secondary NPC and empty state after resign/load. Check availability before and after completion and no spill to unexpected recipients. Sample actual dialogue and verify that conversation alone changes neither quest state nor gold. |

Every PR uses a fresh ZIP, checks winning ESP/PEX and content as applicable, and records the test profile, versions, save and exact observation. For the release candidate, repeat the core loop on a second SkyrimNet load order when available. Priority risks are workplace placement and dialogue under overhauls, Papyrus lifecycle and payment re-entry, and context scope in mixed prompts.

## Gameplay MVP decision after in-game testing

Play consecutive shifts on a disposable save and record which parts of the work are worth repeating, when it becomes rote, and what interaction, choice or consequence would make it feel like a profession. Record whether Hod and Gerdur's recognition makes the work socially meaningful in conversation. Use those observations to decide whether the loop is ready or which focused change needs another playtest. Keep proposed additions out of this bootstrap.

The complete MVP requires both an activity judged engaging enough to repeat and scoped SkyrimNet awareness demonstrated in game. That includes positive checks for Hod and Gerdur and negative checks for unrelated recipients, including mixed or secondary contexts. The technical loop's completion and a successful prompt render alone leave the product decision open.

## First Factory ticket

Use **Add the Riverwood sawmill shift interaction** for PR 1. The intent is a repeatable physical interaction prototype with visible, save-bound progress. Use an owned plugin and Papyrus, with one job, one employer and the two workplace stations above. Deliver a fresh MO2 test ZIP, an offline record and package check, and the PR 1 observations or explicit pending game checks. Defer wages and SkyrimNet context to PRs 2 and 3.
