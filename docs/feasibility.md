# Feasibility study

## Sources and evidence

**SkyrimNet 1.4.2-rc1** is the initial qualification target. Its release DevKit contains versioned workflows, C++ public headers and a headless content validator. The tagged Papyrus API and the pinned example plugin show callable interfaces and integration patterns. The game, the installed imports, live prompt rendering and MO2 load order remain unqualified for this project. The Real Work 1.5.0 archive was inspected statically.
[SkyrimNet release and DevKit](https://github.com/FatelessAI/SkyrimNet-GamePlugin/releases/tag/v1.4.2-rc1) ·
[Tagged Papyrus API](https://github.com/FatelessAI/SkyrimNet-GamePlugin/blob/v1.4.2-rc1/Source/Scripts/SkyrimNetApi.psc) ·
[Pinned ExamplePlugin](https://github.com/FatelessAI/SkyrimNet-ExamplePlugin/tree/a6350bad9c531deea0aaae6115b985173212c617)

The ExamplePlugin includes quest-script actions, a PapyrusUtil-backed context example and a native example. Its context example keeps identifiers and stored facts together and reads per-actor values through `papyrus_util`. Living Past supplies a project precedent for scoped context, ordered Papyrus imports, local environment settings and MO2 package checks. Its documented dependency versions are specific to Living Past.
[ExamplePlugin design](https://github.com/FatelessAI/SkyrimNet-ExamplePlugin/blob/a6350bad9c531deea0aaae6115b985173212c617/DESIGN.md) ·
[Papyrus context example](https://github.com/FatelessAI/SkyrimNet-ExamplePlugin/tree/a6350bad9c531deea0aaae6115b985173212c617/examples/02-papyrus-context) ·
[Living Past development and validation](https://github.com/JeepayJipex/living-past-skyrimnet/tree/a933441d8ec7be6efc152b6292a18ef7bb1452bb)

## Candidate capabilities

| Capability | Documented building block and proposed use | Evidence still needed |
| --- | --- | --- |
| Hire and resign | Use quest dialogue with an employer alias and explicit player selections. SkyrimNet can load actions that call Papyrus. Use player-selected game dialogue for mutations in the first loop. | Verify authored dialogue, alias resolution and continued access under winning Riverwood records, including after reload. |
| Persistent employment | Store authoritative job and shift state on a project quest. Add a minimal read-only StorageUtil projection for the employer and coworker keyed to placed reference identity. | Save/load at each progression point, settle after reload, open an older save, switch characters without restarting and verify the projection follows the loaded save. |
| Physical work and attribution | Use project activator `OnActivate` events with the player reference, a specific station reference and the active shift. Track one load at a time and credit the drop-off. Treat SkyrimNet container or conversation events as context rather than proof of a workplace action. | Verify source and delivery references and duplicate handling under rapid interaction, cell detachment and reload. Check placement against town changes. |
| Tasks and payment | Display a journal objective, require completion at the employer and award fixed gold from the authoritative quest. Use a single settlement entry point, guard re-entry before latent calls and check the settled state. Keep reward and eligibility in authored game data. | Compare actual gold deltas on consecutive settlements, duplicate dialogue, cancellation, save/reload and unexpected employer loss. Investigate VM ordering before claiming interruption-safe payment. |
| Employer and coworker recognition | Render small namespaced employment facts for the actual speaker. A coworker can know that the player works at the mill and that a shift is active. The employer can additionally know whether the work is ready to settle. | Capture actual prompt previews in primary, secondary, unrelated and absent-data cases, then sample live dialogue. Generated text must remain free to vary. |
| Client recognition | A later delivery task can project only its handoff result to the known client reference. Use explicit participation as the evidence for knowledge. | Confirm exposure to the client and absence for bystanders in actual merged prompts before adding client awareness. |
| Property, factions and native routines | Author new workplace refs and dialogue with minimal cell footprint. Keep employer shifts and ownership semantics in project records. Respect native working hours and interactions by testing winning packages and keeping AI/ownership changes out of the MVP. | Inspect xEdit conflicts, references, master dependencies and placement, and test doors, use conditions, crime and normal routines with an alternate load order. |

Papyrus exposes object/alias activation hooks and inventory operations. SkyrimNet supports prompt submodules, decorators, Papyrus actions and event integration through external content roots. The release notes list a Papyrus `RegisterEventSchemaEx` for audience-strict custom events. The tagged Papyrus source inspected here declares `RegisterEventSchema`. Resolve the discrepancy against the distributed game source and winning compiled script before relying on the newer binding. The MVP's read-only projection requires no custom event.
[Skyrim SE Papyrus event index](https://papyrus.bellcube.dev/skyrimse/script/referencealias/) ·
[Integration workflows](https://github.com/FatelessAI/SkyrimNet-ExamplePlugin/tree/a6350bad9c531deea0aaae6115b985173212c617/docs/modding) ·
[Release notes](https://github.com/FatelessAI/SkyrimNet-GamePlugin/releases/tag/v1.4.2-rc1)

Magelight offers Papyrus-driven HTML views and can later support a detailed work journal if game dialogue and objectives prove insufficient. SKSE/C++ offers a native integration and versioned SkyrimNet APIs. A Jobs DLL would add runtime ABI, loader/build and compatibility qualification. Consider one after a specific required engine signal or performance limit has been demonstrated. The MVP uses journal objectives, game dialogue and the dependencies already required by its target SkyrimNet setup.
[Magelight Papyrus docs](https://github.com/Severause/MagelightUI/blob/main/docs/PAPYRUS.md) ·
[SkyrimNet native example](https://github.com/FatelessAI/SkyrimNet-ExamplePlugin/tree/a6350bad9c531deea0aaae6115b985173212c617/examples/03-cpp-native)

## AJO and Real Work

AJO documents jobs, applicant checks, wages, experience and employer reputation. Real Work documents physical activities for farming, mining, mills, smithing, inns and alchemy, using AJO pay and progress. The supplied Real Work 1.5.0 archive contains an ESP, its own shift and station scripts, and replacement AJO start and end dialogue scripts. Static inspection shows that the station alias handles activation, the player alias observes inventory and save-load events, and the shift quest tracks workplace and deadline conditions and passes a result back to AJO's wage flow. The replacement dialogue scripts call AJO quest methods and the shift code resolves globals and quest records by plugin-relative form ID. These are implementation couplings. The material reviewed does not establish a supported, stable external contract for employment, shift identity, credited work or settlement. The author also documents the risk of leaving an unpaid shift when removing the patch mid-shift.

The useful design lessons are to make work responsive in the world, attribute activity to the right workplace, give immediate progress feedback and handle cancellation, employer loss and reload explicitly. Runtime behavior, complete base AJO internals, ESP master/override inspection and load-order compatibility remain unverified.
[AJO mod description and changelog](https://www.nexusmods.com/skyrimspecialedition/mods/109363) ·
[AJO Real Work author documentation](https://www.nexusmods.com/skyrimspecialedition/mods/201745?tab=description)

| Route | Practical benefit | Cost and compatibility |
| --- | --- | --- |
| AJO + Real Work adapter | Reuses diverse jobs, physical activities, pay and reputation. A read-only adapter could add SkyrimNet awareness if it can observe a stable shift lifecycle. | Adds a version and load-order matrix. Contract verification must cover shift identity, persistence, credited work, cancellation, employer loss and pay ownership. Mirroring or paying from inferred state risks duplicate or stale outcomes. |
| One autonomous work loop | A project-owned shift has known transitions, physical proof and a narrowly scoped context contract. It runs with the intended SkyrimNet stack independently of AJO. | Requires authoring and qualifying one workplace, dialogue, records, persistence and settlement. Additional professions have their own authoring and compatibility costs. |

Implement the autonomous Riverwood sawmill **technical vertical slice** in [the MVP brief](mvp.md). The base mod owns employment, shifts, tasks, progress, wages, persistence and recovery. Its plugin, master list, install prerequisites and gameplay state machine are independent of AJO and Real Work. Qualifications use Nolvus as a test environment and require no Nolvus-specific records or AJO overrides.

Consider an optional adapter in a separate mission only if a trustworthy read-only lifecycle can be demonstrated across save/reload, partial shifts, employer loss and load-order changes. Preserve one source of truth for each shift and its wages. Upstream code reuse requires a separate license and suitability review. The playable MVP decision follows in-game evaluation of the work itself and the mandatory SkyrimNet awareness checks.
