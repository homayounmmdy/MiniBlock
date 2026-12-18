# Contributing to MiniBlock

Thanks for helping make MiniBlock better! Bug reports, ideas and code are all welcome.

## Reporting bugs and ideas

Use the [issue templates](https://github.com/homayounmmdy/MiniBlock/issues/new/choose). For bugs, say what you did, what you expected, your browser, and the game version.

## Making changes

1. Fork the repository and create a branch from `master`:
   ```bash
   git checkout -b feat/your-idea
   ```
2. Install and run the game:
   ```bash
   npm install
   npm run dev
   ```
3. Make your change, with tests for game rules (see `src/ts/test/` and the `test/` folders next to the code).
4. Check everything passes:
   ```bash
   npm run typecheck
   npm test
   npm run build
   ```
5. Open a pull request and fill in the template.

## Guidelines

- **Desktop first.** MiniBlock targets keyboard and mouse on screens 900 pixels or wider.
- **Numbers go in `src/config/`.** Day length, damage, recipe costs and other balance numbers belong there, not inside game code.
- **Keep the pixel style.** Textures are 16×16 pixels saved at 64×64. Add new ones to `scripts/make_textures.py` and run `npm run textures`.
- **Saves must keep working.** If you change what is stored in `localStorage`, make old saves load (see how `Inventory.load` carries old wood and stone over). New per-world keys go in `WORLD_KEYS` in `src/config/storage.ts`.
- **Commit messages** follow [Conventional Commits](https://www.conventionalcommits.org/): `feat: ...`, `fix: ...`, `docs: ...`, `test: ...`, `chore: ...`.
- Write user-facing text in plain, short English.

## Releases

Versions follow [Semantic Versioning](https://semver.org/). For a release: update `version` in `package.json`, add a section to `CHANGELOG.md`, tag `vX.Y.Z`, and publish release notes on GitHub.
