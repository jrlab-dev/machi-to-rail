import {floorHeight, railSample} from './suspended-route.mjs?v=rail-90';

export const SUSPENDED_TRAFFIC_IDS = ['nbox', 'sedan', 'taxi', 'family-wagon'];
// Both turn centres sit halfway between adjacent guideway supports. The western
// turnaround is beyond the solid ground floor of Shiomi Central station.
const west = 135, east = 1245, lane = 3.25;
const crossings = [175, 395, 635, 842];
const path = [];
let elapsed = 0;

function roadPoint(s, offset) {
  const [x, y] = railSample(s, offset);
  // The avenue mesh uses straight 10 m chords and a 16 cm deck.
  const start = Math.floor(s / 10) * 10, t = (s - start) / 10;
  const deck = floorHeight(start) * (1 - t) + floorHeight(start + 10) * t - 9;
  let height = deck;
  for (const crossing of crossings) {
    // The flat feeder-street slab stands slightly proud on the uphill approach.
    const weight = Math.max(0, Math.min(1, (5.7 - Math.abs(x - crossing)) / 2.5));
    height = Math.max(height, deck + weight * (floorHeight(crossing) - 8.92 - deck));
  }
  return [x, y, height];
}

function append(s, offset, yawOffset, speed) {
  const [x, y, h] = roadPoint(s, offset);
  const yaw = railSample(s, 0)[2] + yawOffset;
  const last = path.at(-1);
  if (last) elapsed += 2 * Math.hypot(x-last.x, y-last.y, h-last.h) / (last.speed + speed);
  path.push({x, y, h, yaw, speed, time: elapsed});
}

function straight(direction) {
  const start = direction > 0 ? west : east;
  for (let i = path.length ? 1 : 0; i <= east - west; i++) {
    const s = start + i * direction;
    const distanceToTurn = Math.min(s - west, east - s);
    const speed = Math.min(7.5, Math.sqrt(2.4 ** 2 + 2 * 1.3 * distanceToTurn));
    append(s, lane * direction, direction > 0 ? 0 : Math.PI, speed);
  }
}

function turn(end, direction) {
  for (let i = 1; i <= 60; i++) {
    const a = Math.PI * i / 60;
    const s = end + direction * lane * Math.sin(a) * Math.cos(railSample(end, 0)[2]);
    append(s, direction * lane * Math.cos(a), (direction > 0 ? 0 : Math.PI) - a, 2.4);
  }
}
straight(1);
turn(east, 1);
straight(-1);
turn(west, -1);

export const SUSPENDED_TRAFFIC_PERIOD = elapsed;

function pose(time) {
  const t = (time % elapsed + elapsed) % elapsed;
  let low = 0, high = path.length - 1;
  while (high - low > 1) {
    const mid = (low + high) >> 1;
    if (path[mid].time <= t) low = mid;
    else high = mid;
  }
  const a = path[low], b = path[high], f = (t - a.time) / (b.time - a.time);
  const dx = b.x - a.x, dy = b.y - a.y, dh = b.h - a.h;
  const angle = Math.atan2(Math.sin(b.yaw - a.yaw), Math.cos(b.yaw - a.yaw));
  return [a.x + f * dx, a.y + f * dy, a.yaw + f * angle, a.h + f * dh,
    Math.atan2(dh, Math.hypot(dx, dy))];
}

export function suspendedRoadFrame(timeSeconds) {
  return SUSPENDED_TRAFFIC_IDS.map((id, i) => {
    const body = pose(timeSeconds + 4 + i * elapsed / SUSPENDED_TRAFFIC_IDS.length);
    return {id, body, trailer: body};
  });
}
