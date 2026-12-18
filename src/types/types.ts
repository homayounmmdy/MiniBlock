export type CellType = "grass" | "bush" | "solid" | "water" | "tree" | "stone" | "mountain";
export type SoundsFileType = {
  move: HTMLAudioElement;
  grassChange: HTMLAudioElement;
  hit: HTMLAudioElement;
  bushRemove: HTMLAudioElement;
  sheep: HTMLAudioElement;
};
