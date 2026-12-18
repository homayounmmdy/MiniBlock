export type AnimalKind = "sheep" | "chicken" | "cow";

export type AnimalConfig = {
  kind: AnimalKind;
  // Share of dry land cells that have this animal
  amount: number;
  // Milliseconds between steps
  move: number;
  // Raw meat the player gets for catching one
  meat: number;
  // Name of the sound to play now and then, when the player is near
  sound?: "sheep";
};

export const ANIMALS: AnimalConfig[] = [
  { kind: "sheep", amount: 0.012, move: 1500, meat: 2, sound: "sheep" },
  { kind: "chicken", amount: 0.012, move: 900, meat: 1 },
  { kind: "cow", amount: 0.008, move: 2200, meat: 3 },
];

// Animals make their sound only when the player is this many blocks away or closer
export const ANIMAL_HEARING_DISTANCE = 8;
