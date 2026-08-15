// 3x3 grid of square rooms. Only the room the player is in exists in
// memory -- rooms.ts just describes the static layout (doors + theme),
// game.ts builds/tears down the actual tile grid on entry/exit.

export type Dir = 'N' | 'S' | 'E' | 'W';

export const opposite: Record<Dir, Dir> = { N: 'S', S: 'N', E: 'W', W: 'E' };

// grid coords: col/row 0..2, row 0 = top
export interface RoomDef {
  id: string;
  col: number;
  row: number;
  theme: number;
  doors: Partial<Record<Dir, string>>; // wall -> target room id
}

const id = (col: number, row: number) => `${col},${row}`;

// perimeter ring walked anti-clockwise starting top-left, plus a single
// spur from the west-middle room into the center (snail-shell layout)
const ring: [number, number][] = [
  [0, 0], [0, 1], [0, 2], [1, 2], [2, 2], [2, 1], [2, 0], [1, 0],
];

const doors: Record<string, Partial<Record<Dir, string>>> = {};
for (let i = 0; i < ring.length; ++i) {
  const [col, row] = ring[i];
  const [ncol, nrow] = ring[(i + 1) % ring.length];
  const dir: Dir = ncol > col ? 'E' : ncol < col ? 'W' : nrow > row ? 'S' : 'N';
  (doors[id(col, row)] ??= {})[dir] = id(ncol, nrow);
  (doors[id(ncol, nrow)] ??= {})[opposite[dir]] = id(col, row);
}
(doors[id(0, 1)] ??= {}).E = id(1, 1);
(doors[id(1, 1)] ??= {}).W = id(0, 1);

export const rooms: Record<string, RoomDef> = {};
let theme = 1;
for (let row = 0; row < 3; ++row) {
  for (let col = 0; col < 3; ++col) {
    const roomId = id(col, row);
    rooms[roomId] = { id: roomId, col, row, theme: theme++, doors: doors[roomId] ?? {} };
  }
}

export const startRoomId = id(0, 0);
export const centerRoomId = id(1, 1);

export function themeColorFor(t: number) {
  return themeColors[t] ?? themeColors[0];
}

// one flat gray floor tint per room, just varied enough to tell rooms apart
export const themeColors: Record<number, [number, number, number]> = {
  0: [0.15, 0.15, 0.16], // wall
  1: [0.5, 0.5, 0.5],
  2: [0.47, 0.47, 0.5],
  3: [0.5, 0.47, 0.47],
  4: [0.47, 0.5, 0.47],
  5: [0.55, 0.55, 0.55], // center room
  6: [0.5, 0.5, 0.53],
  7: [0.53, 0.5, 0.5],
  8: [0.5, 0.53, 0.5],
  9: [0.48, 0.48, 0.48],
};
