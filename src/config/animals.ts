import { CHICKEN, COW, SHEEP } from "./storage";

export type AnimalKind = "sheep" | "chicken" | "cow";

export type AnimalConfig = {
  kind: AnimalKind;
  // Share of dry land cells that have this animal
  amount: number;
  // Milliseconds between steps
  move: number;
  // localStorage key for how many the player has caught
  storageKey: string;
  // Name of the sound to play now and then, when the player is near
  sound?: "sheep";
};

export const ANIMALS: AnimalConfig[] = [
  { kind: "sheep", amount: 0.012, move: 1500, storageKey: SHEEP, sound: "sheep" },
  { kind: "chicken", amount: 0.012, move: 900, storageKey: CHICKEN },
  { kind: "cow", amount: 0.008, move: 2200, storageKey: COW },
];

// Animals make their sound only when the player is this many blocks away or closer
export const ANIMAL_HEARING_DISTANCE = 8;
