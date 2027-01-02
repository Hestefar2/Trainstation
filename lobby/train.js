// The place of the train. There is no train yet: this is the track's own clockwork, so that a train can arrive, stop
// and leave. Whatever is put in `group` (a train model, later) rides along. Nothing here knows what a train looks like.
//   const slot = makeTrainSlot(T); scene.add(slot.group); slot.arrive(); ... slot.update(dt) every frame.
//   slot.state: 'away' | 'arriving' | 'stopped' | 'leaving'.   slot.onChange = (state) => {}
//   slot.doors: where the doors stop, as points on the platform that a player walks to.
// A train comes in from the east, brakes and stops with its middle at x = 0, and leaves to the west.
export const TRAIN = {
  z: -5.7,            // the middle of the track
  side: -4.5,         // the side of the train that faces the platform
  length: 28.3,       // two carriages of 14 metres and the gap between them
  high: 2.8,          // from the platform up to the top of the roof
  wide: 2.7,
  doors: [-1.55, 1.55],   // where the two doors are, from the middle of the train
  from: 40,           // how far away it is when it is gone
  arrive: 2.6,        // seconds to come in
  leave: 3.0,         // seconds to go
};
export function makeTrainSlot(T, { edge = -3.95 } = {}) {
  const group = new T.Group(); group.position.x = TRAIN.from; group.visible = false;
  const slot = {
    group, state: 'away', t: 0, onChange: null,
    doors: TRAIN.doors.map((x) => ({ x, z: edge + 0.45 })),      // where a player stands to board
    set(state) { slot.state = state; slot.t = 0; slot.onChange?.(state); },
    arrive() { if (slot.state === 'away') slot.set('arriving'); },
    leave() { if (slot.state === 'stopped') slot.set('leaving'); },
    update(dt) {
      if (slot.state === 'arriving') {
        slot.t = Math.min(1, slot.t + dt / TRAIN.arrive); group.position.x = TRAIN.from * (1 - slot.t) ** 3;      // fast at first, then it brakes
        if (slot.t >= 1) slot.set('stopped');
      } else if (slot.state === 'leaving') {
        slot.t = Math.min(1, slot.t + dt / TRAIN.leave); group.position.x = -TRAIN.from * slot.t ** 3;           // slow at first, then it is away
        if (slot.t >= 1) slot.set('away');
      } else group.position.x = slot.state === 'stopped' ? 0 : TRAIN.from;
      group.visible = slot.state !== 'away';
    },
  };
  return slot;
}
// Only for testing, and not a train: the outline of the room a train takes, with its two doors. It rides in the slot.
export function makeTrainOutline(T) {
  const g = new T.Group(), line = new T.LineBasicMaterial({ color: '#FFF6DC' }), door = new T.LineBasicMaterial({ color: '#F2C53D' });
  const box = (w, h, d, x, y, z, m) => { const e = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(w, h, d)), m); e.position.set(x, y, z); g.add(e); };
  for (const s of [-1, 1]) { box(14, TRAIN.high + 0.35, TRAIN.wide, s * 7.14, (TRAIN.high - 0.35) / 2, TRAIN.z - 0.15, line); }
  for (const x of TRAIN.doors) box(0.94, 2.1, 0.02, x, 1.05, TRAIN.side, door);
  return g;
}
