import {
  Color, EngineObject, initTileCollision, keyDirection, mainCanvasSize,
  setCameraPos, setCameraScale, setTileCollisionData,
  vec2, Vector2,
} from 'littlejsengine';
import type { Dir, RoomDef } from './rooms';
import { opposite, rooms, startRoomId, themeColorFor } from './rooms';

const INTERIOR = 16; // walkable tiles per side
const DIM = INTERIOR + 2; // + 1 wall tile on each side
const GAP_LO = DIM / 2 - 1; // door gap spans two tiles, centered on the wall
const GAP_HI = DIM / 2;
const DOOR_MARGIN = 0.5; // how far past the wall the player must walk to trigger a room change

let worldObjects: EngineObject[] = [];
let player: Player;
let currentRoom: RoomDef;

class Player extends EngineObject {
  constructor(pos: Vector2) {
    super(pos, vec2(0.8), undefined, 0, new Color(0.9, 0.9, 0.2));
    this.collideTiles = true;
    this.renderOrder = 1; // always draw above room floor/walls, even after a reload
  }
  update() {
    this.velocity = keyDirection().scale(0.15);
    super.update();
  }
}

// ranges of solid cells along a wall of the given length, with an optional
// door gap punched out of the middle
function wallSegments(hasDoor: boolean | string | undefined): [number, number][] {
  return hasDoor ? [[0, GAP_LO], [GAP_HI + 1, DIM]] : [[0, DIM]];
}

function loadRoom(roomId: string, entryFrom?: Dir) {
  worldObjects.forEach((o) => o.destroy());
  worldObjects = [];
  currentRoom = rooms[roomId];

  initTileCollision(vec2(DIM, DIM));
  const wallColor = new Color(...themeColorFor(0));
  const floorColor = new Color(...themeColorFor(currentRoom.theme));

  const floor = new EngineObject(vec2(DIM / 2, DIM / 2), vec2(DIM, DIM), undefined, 0, floorColor);
  floor.renderOrder = 0;
  worldObjects.push(floor);

  for (let y = 0; y < DIM; ++y) {
    for (let x = 0; x < DIM; ++x) {
      const onWall = x === 0 || y === 0 || x === DIM - 1 || y === DIM - 1;
      if (onWall) {setTileCollisionData(vec2(x, y), 0);}
    }
  }

  for (const [a, b] of wallSegments(currentRoom.doors.N)) {
    worldObjects.push(new EngineObject(
      vec2((a + b) / 2, DIM - 0.5), vec2(b - a, 1), undefined, 0, wallColor,
    ));
    for (let x = a; x < b; ++x) {setTileCollisionData(vec2(x, DIM - 1), 1);}
  }
  for (const [a, b] of wallSegments(currentRoom.doors.S)) {
    worldObjects.push(new EngineObject(
      vec2((a + b) / 2, 0.5), vec2(b - a, 1), undefined, 0, wallColor,
    ));
    for (let x = a; x < b; ++x) {setTileCollisionData(vec2(x, 0), 1);}
  }
  for (const [a, b] of wallSegments(currentRoom.doors.E)) {
    worldObjects.push(new EngineObject(
      vec2(DIM - 0.5, (a + b) / 2), vec2(1, b - a), undefined, 0, wallColor,
    ));
    for (let y = a; y < b; ++y) {setTileCollisionData(vec2(DIM - 1, y), 1);}
  }
  for (const [a, b] of wallSegments(currentRoom.doors.W)) {
    worldObjects.push(new EngineObject(
      vec2(0.5, (a + b) / 2), vec2(1, b - a), undefined, 0, wallColor,
    ));
    for (let y = a; y < b; ++y) {setTileCollisionData(vec2(0, y), 1);}
  }

  const center = vec2(DIM / 2, DIM / 2);
  const inset = DIM / 2 - 2; // spawn just inside the wall, in the door gap
  const spawn: Record<Dir, Vector2> = {
    N: vec2(center.x, DIM - 1 - inset),
    S: vec2(center.x, inset),
    E: vec2(DIM - 1 - inset, center.y),
    W: vec2(inset, center.y),
  };
  const pos = entryFrom ? spawn[opposite[entryFrom]] : center;
  if (player) {
    player.pos = pos;
  }
  else {
    player = new Player(pos);
  }

  const margin = 2;
  setCameraPos(center);
  setCameraScale(Math.min(mainCanvasSize.x, mainCanvasSize.y) / (DIM + margin));
}

function checkDoorTransition() {
  const p = player.pos;
  let dir: Dir | undefined;
  if (p.y > DIM - 1 + DOOR_MARGIN) {
    dir = 'N';
  }
  else if (p.y < -DOOR_MARGIN) {
    dir = 'S';
  }
  else if (p.x > DIM - 1 + DOOR_MARGIN) {
    dir = 'E';
  }
  else if (p.x < -DOOR_MARGIN) {dir = 'W';}
  if (!dir) {
    return;
  }

  const target = currentRoom.doors[dir];
  if (target) {
    loadRoom(target, dir);
  }
}

export function gameInit() {
  loadRoom(startRoomId);
}

export function gameUpdate() {
  checkDoorTransition();
}

export function gameUpdatePost() {}

export function gameRender() {}

export function gameRenderPost() {}
