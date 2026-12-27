/** Stage seen from the crowd, drawn in a 600 × 240 box: used by the title banners and by the shared image. */
export const SCENE = { width: 600, height: 240 };

export const BEAMS: { points: [number, number][]; color: string }[] = [
  { points: [[150, 0], [-40, 240], [130, 240]], color: "#7775ff" },
  { points: [[270, 0], [190, 240], [380, 240]], color: "#f472b6" },
  { points: [[400, 0], [330, 240], [500, 240]], color: "#e8bd70" },
  { points: [[520, 0], [540, 240], [730, 240]], color: "#7775ff" },
];
export const BEAM_OPACITY = 0.55;

export const CROWD_COLOR = "#080d19";
export const CROWD = Array.from({ length: 23 }, (_, index) => ({ x: index * 28 - 8, y: 226 - ((index * 7) % 5) * 4, armsUp: index % 4 === 1 }));
/** Both raised arms of someone whose head is at x, y. */
export const raisedArms = (x: number, y: number) => `M${x - 13} ${y + 18}L${x - 17} ${y - 20}M${x + 13} ${y + 18}L${x + 18} ${y - 17}`;
