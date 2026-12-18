// Game time: how many game minutes pass each real second (a full day is 12 real minutes)
export const MINUTES_PER_SECOND = 2;
// A new game starts at 07:00 on day 1
export const DAY_START = 7 * 60;
// Night lasts from 20:00 to 06:00; dusk and dawn take an hour each
export const NIGHT_START = 20 * 60;
export const NIGHT_END = 6 * 60;
export const TWILIGHT = 60;

// Health, hunger and thirst all go from 0 to MAX_STAT
export const MAX_STAT = 20;
// Game minutes between losing one point of hunger, and one of thirst
export const HUNGER_EVERY = 40;
export const THIRST_EVERY = 30;
// With an empty stomach or no water, health drops one point this often (game minutes)
export const STARVE_EVERY = 10;
// Well fed and watered (both at least REGEN_MIN), health comes back one point this often
export const REGEN_EVERY = 10;
export const REGEN_MIN = 15;

// How far away (in blocks) the player can reach to gather, drink, catch or hit
export const REACH = 2;
// Thirst one drink of water gives back
export const DRINK = 6;
