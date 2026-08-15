// Procedural dungeon layout: no image/data assets, just numbers.
// grid value 0 = solid wall, >0 = walkable floor tagged with a theme id
// (1-5 = room theme, 6 = corridor theme). One shared white tile is drawn
// everywhere; theme id only changes the tint color, so all rooms reuse
// the same single texture and the same Actor sprite.

export const COLS = 44;
export const ROWS = 26;

export const grid = new Uint8Array(COLS * ROWS); // starts all 0 (solid)

const at = (x: number, y: number) => y * COLS + x;

function fillRect(x: number, y: number, w: number, h: number, theme: number) {
  for (let j = y; j < y + h; ++j)
    for (let i = x; i < x + w; ++i)
      grid[at(i, j)] = theme;
}

function corridor(x0: number, y0: number, x1: number, y1: number, theme = 6) {
  // one L-shaped, 2-wide corridor: horizontal leg then vertical leg
  const xa = Math.min(x0, x1), xb = Math.max(x0, x1);
  for (let i = xa; i <= xb; ++i) {
    grid[at(i, y0)] = theme;
    grid[at(i, y0 + 1)] = theme;
  }
  const ya = Math.min(y0, y1), yb = Math.max(y0, y1);
  for (let j = ya; j <= yb; ++j) {
    grid[at(x1, j)] = theme;
    grid[at(x1 + 1, j)] = theme;
  }
}

export interface Room { x: number; y: number; w: number; h: number; theme: number; }

// five rooms, each a distinct theme (tint), connected by shared corridors
export const rooms: Room[] = [
  { x: 2, y: 2, w: 8, h: 6, theme: 1 }, // entry hall
  { x: 16, y: 2, w: 7, h: 5, theme: 2 }, // study
  { x: 30, y: 3, w: 9, h: 7, theme: 3 }, // hall
  { x: 4, y: 15, w: 9, h: 8, theme: 4 }, // storage
  { x: 22, y: 16, w: 10, h: 7, theme: 5 }, // throne room
];

for (const r of rooms) fillRect(r.x, r.y, r.w, r.h, r.theme);

const centerOf = (r: Room) => ({ x: (r.x + (r.w >> 1)) | 0, y: (r.y + (r.h >> 1)) | 0 });
const c = rooms.map(centerOf);

corridor(c[0].x, c[0].y, c[1].x, c[1].y);
corridor(c[1].x, c[1].y, c[2].x, c[2].y);
corridor(c[0].x, c[0].y, c[3].x, c[3].y);
corridor(c[3].x, c[3].y, c[4].x, c[4].y);
corridor(c[4].x, c[4].y, c[2].x, c[2].y);

export function themeColorFor(theme: number) {
  return themeColors[theme] ?? themeColors[0];
}

// one palette shared by every room -- same tile, different tint
export const themeColors: Record<number, [number, number, number]> = {
  0: [0.12, 0.12, 0.14], // wall
  1: [0.55, 0.5, 0.42],
  2: [0.4, 0.48, 0.55],
  3: [0.5, 0.35, 0.35],
  4: [0.42, 0.5, 0.38],
  5: [0.55, 0.45, 0.6],
  6: [0.3, 0.3, 0.32], // corridor
};
