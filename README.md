# SkyrimNet Jobs

SkyrimNet Jobs gives the player a profession they can perform in Skyrim. The game tracks work and payment, and SkyrimNet gives NPCs with a reason to know about the work enough context to acknowledge it in conversation.

The [feasibility study](docs/feasibility.md) recommends a Riverwood sawmill shift. The [MVP handoff](docs/mvp.md) defines the first implementation ticket and the manual checks for each increment. This bootstrap contains development tools and research. A playable mod and installable release require the first feature.

## Develop

Use Node.js 24 and PowerShell 7.4+ on Windows. The bootstrap uses the Node test runner and PowerShell directly, with no package installation.

- `Source/Scripts/` holds project Papyrus sources.
- `Data/` holds authored Skyrim plugin records.
- `scripts/` holds the local compile and MO2 packaging command.
- `test/` holds bootstrap tests using synthetic build inputs.
- `docs/` holds the technical study and gameplay acceptance criteria.

Run `node --test` for the same offline tests as the Windows GitHub Actions job. They verify setup errors, missing sources and compiler output, ZIP layout, and preservation of the last successful ZIP when a rebuild fails. They use a fixture compiler and fixture payload. Papyrus compilation, ESP validity, Papyrus VM behavior, and MO2 installation are separate checks.

## Build and package on Windows

1. Copy `config.example.json` to `config.local.json`. Set the absolute compiler and flags paths and list the import directories in priority order. Include the matching vanilla source tree. Add SKSE, PapyrusUtil and SkyrimNet imports as required by the scripts being compiled.
2. Author the record payload at `Data/SkyrimNetJobs.esp` and place its project scripts in `Source/Scripts/`. Keep dependency files outside the checkout.
3. Run `pwsh -NoProfile -File scripts/build.ps1`. On success this produces `dist/SkyrimNetJobs.zip` with the ESP at the archive root and the paired sources and compiled PEX in Skyrim's directory layout. The command stages fresh outputs and replaces the previous ZIP only after checking the new archive layout. A ZIP retained after failure belongs to the earlier successful build.

The bootstrap has no authored game payload. The build returns a nonzero exit until the project inputs and toolchain are available. The first SkyrimNet content PR must add staging for its external bundle and run the matching DevKit content validator. Binary record/master inspection and testing under MO2 remain manual. Qualify on a disposable Nolvus v6 Awakening profile and save, recording the actual Skyrim, SKSE, SkyrimNet, dependencies, load order and winning files.

## AI Factory

Register the primary checkout with the Skyrim domain and base branch `main` using Factory's local project registry. Keep the registry and ticket state in Factory's external workspace. Gate commands use `node --test` and `git diff --check origin/main HEAD` from the mission checkout. The Skyrim skill catalog is supplied by the existing Factory profile. MO2, game, and live prompt checks belong in the mission's open validation points.
