import { Color, EngineObject, initTileCollision, keyDirection, setCameraPos, setCameraScale, setTileCollisionData, TileLayer, TileLayerData, vec2, Vector2 } from 'littlejsengine';
import { COLS, ROWS, grid, rooms, themeColorFor } from './rooms';

let world: TileLayer;
let player: Actor;

class Actor extends EngineObject {
  dir = vec2(0, -1);
  patrolT = 0;
}

class Player extends Actor {
  update() {
    const move = keyDirection();
    if (move.x || move.y) this.dir = move;
    this.velocity = move.scale(0.15);
    super.update();
  }
}

class Wanderer extends Actor {
  origin: Vector2;
  constructor(pos: Vector2, color: Color) {
    super(pos, vec2(0.8), undefined, 0, color);
    this.origin = pos.copy();
  }
  update() {
    this.patrolT += 0.02;
    const wobble = vec2(Math.sin(this.patrolT), Math.cos(this.patrolT * 0.7));
    this.velocity = wobble.scale(0.03);
    super.update();
  }
}

export function gameInit() {
  initTileCollision(vec2(COLS, ROWS));
  world = new TileLayer(vec2(0), vec2(COLS, ROWS));
  for (let y = 0; y < ROWS; ++y) {
    for (let x = 0; x < COLS; ++x) {
      const theme = grid[y * COLS + x];
      const solid = theme === 0;
      const [r, g, b] = themeColorFor(theme);
      world.setData(vec2(x, y), new TileLayerData(0, 0, false, new Color(r, g, b)));
      if (solid) setTileCollisionData(vec2(x, y), 1);
    }
  }
  world.redraw();

  const start = rooms[0];
  player = new Player(vec2(start.x + 2, start.y + 2), vec2(0.8), undefined, 0, new Color(0.9, 0.9, 0.2));

  // one wanderer per remaining room -- same class, only the tint differs
  const npcColors: [number, number, number][] = [
    [0.9, 0.3, 0.3],
    [0.3, 0.8, 0.9],
    [0.8, 0.5, 0.9],
    [0.5, 0.9, 0.5],
  ];
  rooms.slice(1).forEach((r, i) => {
    new Wanderer(vec2(r.x + r.w / 2, r.y + r.h / 2), new Color(...npcColors[i % npcColors.length]));
  });

  setCameraScale(24);
}

export function gameUpdate() {}

export function gameUpdatePost() {
  setCameraPos(player.pos);
}

export function gameRender() {}

export function gameRenderPost() {}
