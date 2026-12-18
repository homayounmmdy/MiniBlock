# Changelog

All notable changes to MiniBlock. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/) (0.x while the game is in development).

## [0.8.0] - 2026-12-18

### Added
- Title screen with Continue / Play, New world and Controls, your best day, and a tip.
- Pause menu (Esc or P): resume, controls, sound, new world. Time, zombies and actions stop while paused, and the game pauses when you switch tabs.
- "Made for desktop" screen on phones, tablets and windows narrower than 900 pixels.
- Mouse outline on the cell you point at; it turns red when the cell is out of reach.
- Keys: E eats your best food, M turns sound on or off.
- New world: starts a fresh world and keeps your best day.
- Page title, description and preview image for sharing.
- Repository: README, CHANGELOG, CONTRIBUTING, issue and pull request templates, CI workflow, EditorConfig.

### Changed
- The sound setting is saved.
- Esc closes crafting first, then cancels building, then pauses.

### Removed
- On-screen arrows for touch screens (MiniBlock is now desktop only).

## [0.7.0] - 2026-12-18

### Added
- Zombies at night, more each day (up to 12). They chase you and hit for 2 health a second, and burn away at sunrise.
- Campfires keep zombies 3 blocks away.
- Sword (2 wood, 5 stone). Zombies take 6 punches or 2 sword hits; hits knock them back.
- Red flash when you're hit; zombies defeated shown on the death screen.
- README: How to play.

### Fixed
- Sounds no longer throw errors before the first tap.

## [0.6.0] - 2026-12-18

### Added
- Crafting panel (C): axe, pickaxe, campfire, wooden walls.
- Axe gives 2 wood per tree; pickaxe mines mountains and gives 2 per stone.
- Campfires cook raw meat and light up the night; walls block the way and can be taken back.
- Built blocks are saved.

## [0.5.0] - 2026-12-18

### Added
- Health, hunger and thirst; starving hurts, eating well heals.
- Drinking from lakes, berries from bushes, raw meat from animals.
- Day counter, night from 20:00 to 06:00 with light around the player.
- Death screen with days survived and best record; respawn keeps half your items.
- Two-block reach for every action.

## [0.4.0] - 2026-12-18

### Added
- Mountains with snowy peaks, stones on the foothills, forests and lone trees.
- Wood and stone in the inventory; taken trees and stones stay gone.

### Fixed
- Bush spawning could loop forever when grass ran short.

## [0.3.0] - 2026-12-18

### Added
- 96×96 open world from a saved seed, with a camera that follows the player.
- Lakes and ponds; chickens and cows.

### Fixed
- One key press moved the player two blocks.

## [0.2.0] - 2026-12-18

### Added
- Inventory box, saved sheep count, in-game clock.
- Vitest tests and a Husky pre-commit hook.

## [0.1.1] - 2025-01-24

### Added
- Random bushes, sheep, keyboard shortcuts, grass that grows back.

## [0.1.0] - 2025-01-18

### Added
- First release: move around a grassy land and remove blocks.

[0.8.0]: https://github.com/homayounmmdy/MiniBlock/compare/v0.7.0...v0.8.0
[0.7.0]: https://github.com/homayounmmdy/MiniBlock/compare/v0.6.0...v0.7.0
[0.6.0]: https://github.com/homayounmmdy/MiniBlock/compare/v0.5.0...v0.6.0
[0.5.0]: https://github.com/homayounmmdy/MiniBlock/compare/v0.4.0...v0.5.0
[0.4.0]: https://github.com/homayounmmdy/MiniBlock/compare/v0.3.0...v0.4.0
[0.3.0]: https://github.com/homayounmmdy/MiniBlock/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/homayounmmdy/MiniBlock/compare/v0.1.1...v0.2.0
[0.1.1]: https://github.com/homayounmmdy/MiniBlock/compare/v0.1.0...v0.1.1
[0.1.0]: https://github.com/homayounmmdy/MiniBlock/releases/tag/v0.1.0
