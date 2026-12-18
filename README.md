<div align="center">

# ⛏️ MiniBlock

**A 2D survival game in your browser. Gather, craft, build, and survive the night.**

[![CI](https://github.com/homayounmmdy/MiniBlock/actions/workflows/ci.yml/badge.svg)](https://github.com/homayounmmdy/MiniBlock/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/homayounmmdy/MiniBlock?color=5d9e3f)](https://github.com/homayounmmdy/MiniBlock/releases/latest)
![Platform](https://img.shields.io/badge/platform-desktop%20only-1d2440)
![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178c6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-646cff?logo=vite&logoColor=white)

### [▶ Play now at mini-block.vercel.app](https://mini-block.vercel.app/)

![MiniBlock title screen](docs/screenshots/title.webp)

</div>

> [!IMPORTANT]
> **MiniBlock is made for desktop.** It needs a keyboard, a mouse and a window at least 900 pixels wide. Phones and tablets see a "made for desktop" screen instead of the game.

---

## 📖 Contents

- [About](#-about)
- [Features](#-features)
- [How to play](#-how-to-play)
- [Controls](#%EF%B8%8F-controls)
- [Crafting](#%EF%B8%8F-crafting)
- [Screenshots](#-screenshots)
- [Run it locally](#-run-it-locally)
- [Project structure](#-project-structure)
- [Contributing](#-contributing)
- [Changelog](#-changelog)

---

## 🌍 About

You wake up in a blocky world of forests, lakes and snowy mountains. Hunger and thirst creep up, and when the sun goes down, zombies come out of the dark. Gather what you can, craft tools, build a shelter and a campfire, and see how many days you last.

Every world is generated from a seed and saved in your browser, so it's the same world each time you come back.

## ✨ Features

- 🗺️ **Open world**: a 96×96 map with lakes, forests, stones and mountain ranges with snowy peaks, built from a saved seed.
- ❤️ **Survival**: health, hunger and thirst. Eat, drink, and rest well fed to heal.
- 🍖 **Food**: berries from bushes, meat from sheep, chickens and cows, cooked on a campfire.
- 🛠️ **Crafting**: axe, pickaxe, sword, campfire and wooden walls.
- 🧱 **Building**: place campfires and walls anywhere on open ground; they're saved.
- 🌙 **Day and night**: a 12-minute day, dark nights lit only by you and your campfires.
- 🧟 **Zombie nights**: more zombies every night. Fight them, wall yourself in, or stay by the fire.
- 💀 **Death and records**: respawn with half your items; your best day and zombies defeated are kept.
- ⏸️ **Title screen and pause menu**, with controls, sound settings and a new-world option.
- 💾 **Saves automatically** in the browser.

## 🏕️ How to play

1. **Gather.** Click trees for wood, stones for stone, bushes for berries. You can reach things up to two blocks away; the outline under the mouse turns red when something is too far.
2. **Eat and drink.** Catch animals for raw meat. Press **E** (or click food in the hotbar) to eat. Click a lake next to you to drink.
3. **Craft.** Press **C**. Start with an **axe** (more wood) and a **campfire**.
4. **Get ready for night.** From 20:00, zombies come. They never come within 3 blocks of a campfire, and they can't walk through walls, trees or water.
5. **Fight back.** Click a zombie next to you. A **sword** kills one in two hits.
6. **See the sunrise.** At 06:00 the zombies burn away. Every night brings more of them.

## ⌨️ Controls

| Key | Action |
| --- | --- |
| <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> / Arrows | Walk |
| Left click | Gather, drink, catch, hit, build |
| <kbd>1</kbd>–<kbd>9</kbd> | Use a hotbar item (eat, or pick something to build) |
| <kbd>E</kbd> | Eat your best food |
| <kbd>C</kbd> | Open or close crafting |
| <kbd>Esc</kbd> / <kbd>P</kbd> | Pause (Esc also cancels building and closes crafting) |
| <kbd>M</kbd> | Sound on or off |

## ⚒️ Crafting

| Item | Cost | What it does |
| --- | --- | --- |
| 🪓 Axe | 3 wood, 2 stone | 2 wood from every tree |
| ⛏️ Pickaxe | 3 wood, 4 stone | Mine mountains; 2 stone from every stone |
| ⚔️ Sword | 2 wood, 5 stone | 3 damage per hit (zombies have 6 health) |
| 🔥 Campfire | 4 wood, 3 stone | Cooks meat, lights the night, keeps zombies away |
| 🧱 Wooden wall ×2 | 2 wood | Blocks the way; click to take it back |

| Food | Hunger | Extra |
| --- | --- | --- |
| Berries | +2 | +1 thirst |
| Raw meat | +3 | |
| Cooked meat | +8 | +2 health |

## 📸 Screenshots

| Day | Night |
| --- | --- |
| ![Day](docs/screenshots/day.webp) | ![Zombies at night](docs/screenshots/night.webp) |
| **Crafting** | **On a phone** |
| ![Crafting](docs/screenshots/crafting.webp) | ![Desktop only](docs/screenshots/desktop-only.webp) |

## 💻 Run it locally

You need [Node.js](https://nodejs.org/) 20 or newer.

```bash
git clone https://github.com/homayounmmdy/MiniBlock.git
cd MiniBlock
npm install
npm run dev        # play at http://localhost:5173
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the dev server with hot reload |
| `npm run build` | Type-check and build to `dist/` |
| `npm run preview` | Serve the production build |
| `npm test` | Run the test suite once (Vitest) |
| `npm run typecheck` | Type-check without building |
| `npm run coverage` | Tests with a coverage report |
| `npm run textures` | Redraw the pixel textures (needs Python 3 and Pillow) |

Tests also run before every commit (Husky) and on every push and pull request (GitHub Actions).

## 🗂️ Project structure

```
src/
├── config/            Game rules in one place: world, survival, items, recipes, zombies, storage keys
├── ts/
│   ├── game.ts        The game: ties everything together, handles clicks and keys
│   ├── characters/    Player, animals, zombies
│   ├── land/          The grid of cells, bushes, saved changes to the world
│   ├── survival/      Clock, health/hunger/thirst, inventory
│   ├── world/         World generation (seeded noise) and the camera
│   ├── ui/            HUD, hotbar, crafting panel, menus, death screen
│   └── test/          Game-level tests
├── styles/            CSS
public/images/         Pixel textures and item icons
scripts/               make_textures.py draws the textures
docs/screenshots/      Screenshots for the README and releases
```

Want to tweak the game? Most numbers live in `src/config/`: day length, how fast you get hungry, zombie counts and damage, recipe costs.

## 🤝 Contributing

Bug reports, ideas and pull requests are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) to get started, and use the [issue templates](https://github.com/homayounmmdy/MiniBlock/issues/new/choose) for bugs and feature ideas.

## 📜 Changelog

See [CHANGELOG.md](CHANGELOG.md) and the [releases](https://github.com/homayounmmdy/MiniBlock/releases).

---

<div align="center">

Made by [Homayoun Mohammadi](https://github.com/homayounmmdy) · Built with TypeScript and Vite

</div>
