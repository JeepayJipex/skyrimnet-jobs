# SkyrimNet Jobs

- Write repository content in English. Keep the mod portable across SkyrimNet modlists.
- SkyrimNet Jobs owns employment, shifts, tasks and progress, wages, persistence and recovery in project-owned Skyrim records and Papyrus. Use verified in-game interactions as the source of task credit.
- Keep AJO and Real Work out of the base plugin, master list, install prerequisites and gameplay state machine. Use them as design references. Preserve their scripts and require a separate license and suitability review before copying any upstream code. A separately scoped optional integration needs a demonstrated interface and must preserve single ownership of shift state and wages.
- Use project-owned records and Papyrus first. Identify a measured limitation before proposing a native DLL. Keep Magelight optional until a specific player workflow needs it.
- Treat quest scripts as the authority for employment, task credits and payment. Validate the actor, active shift, world action and settlement state in Papyrus. Keep contextual dialogue read-only and scope it to the correct actor reference.
- Avoid vanilla record overrides where project-owned records, aliases and references can do the job. Inspect winning records and scripts in MO2 before making a compatibility claim.
- Use the installed SkyrimNet release and its matching DevKit to verify interfaces. Check actual prompts for authorized, unrelated and secondary participants.
- Run `node --test` for offline verification. Use a fresh project build and package for runtime QA. Record toolchain inputs, package revision and game/save/profile evidence separately.
- Put machine-specific configuration in `config.local.json` or `.local/`. Keep provider keys, profiles, saves and logs out of commits. Keep Factory state in the Factory workspace.
- Use a disposable save and MO2 profile for gameplay qualification. Obtain authorization before changing a profile, installing dependencies or launching a live test.
