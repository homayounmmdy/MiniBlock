// Zombies come out at night and burn away at dawn

// Most zombies around at once on a night: ZOMBIES_BASE, plus ZOMBIES_PER_DAY more each day, up to ZOMBIES_MAX
export const ZOMBIES_BASE = 2;
export const ZOMBIES_PER_DAY = 1;
export const ZOMBIES_MAX = 12;
// Chance each second that a new zombie shows up, while there is room for one
export const ZOMBIE_SPAWN_CHANCE = 0.25;
// They appear this many blocks from the player (out of sight)
export const ZOMBIE_SPAWN_MIN = 8;
export const ZOMBIE_SPAWN_MAX = 11;
// Milliseconds between zombie steps
export const ZOMBIE_MOVE = 700;
export const ZOMBIE_HEALTH = 6;
// Damage a zombie does to the player each attack, and milliseconds between attacks
export const ZOMBIE_DAMAGE = 2;
export const ZOMBIE_ATTACK_EVERY = 1000;
// Zombies never come this close (in blocks) to a campfire
export const CAMPFIRE_SAFE = 3;

// Damage the player does to a zombie with bare hands, and with a sword
export const FIST_DAMAGE = 1;
export const SWORD_DAMAGE = 3;
