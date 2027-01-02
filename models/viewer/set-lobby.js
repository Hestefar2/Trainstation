// What is on the page of the lobby things.
export { KINDS } from '../lobby/lobby.js';
export function makeSet({ T, tex, sheet, stuck, makePlace }) {
const places = {
  square: makePlace('#CFC1A6', (s) => {
    sheet(s, 'setts-fan', 40, 40, [0, 0, 0], { flat: true }); sheet(s, 'path-lane', 2, 26, [0, 0.005, 7.6], { flat: true });
    sheet(s, 'brick-red', 14, 5, [0, 2.5, -5.4]); sheet(s, 'stone-base', 14, 1, [0, 0.5, -5.38]); stuck(s, 'door-double', 0, 0, -5.35); stuck(s, 'door-green', -2.4, 0, -5.35); stuck(s, 'door-green', 2.4, 0, -5.35);
  }, [['fish-fountain', 0, 0.1], ['timetable', 1.95, -3.0], ['twin-lamp', -2.55, -3.5], ['park-bench', -2.45, -0.6, Math.PI / 2], ['park-bench', 2.5, 0.2, -Math.PI / 2], ['young-fir', -2.0, 3.2, 0.5], ['lantern', 1.75, 4.1]],
  [0.5, 3.6], [[0, -1.0, -3.3, 0.5], [1, 1.5, 1.7, -0.5]], { x0: -3, x1: 3, z0: -5, z1: 6 }),
  platform: makePlace('#C0BCB0', (s) => {
    sheet(s, 'platform-slabs', 40, 24, [0, 0, 8.05], { flat: true }); sheet(s, 'platform-edge-top', 40, tex['platform-edge-top'].image.height / 32, [0, 0.004, -3.95 + tex['platform-edge-top'].image.height / 64], { flat: true });
    sheet(s, 'carriage-side-maroon', 16, 84 / 32, [0, 84 / 64 - 0.35, -4.5]); sheet(s, 'carriage-side-cream-top', 16, 40 / 32, [0, 2.28 - 0.63, -4.49]); sheet(s, 'carriage-roof', 16, 44 / 32, [0, 2.28 + 0.6, -4.9]).rotation.x = -0.7;
    for (const x of [-2.2, 0, 2.2]) stuck(s, x ? 'carriage-window' : 'carriage-door-maroon', x, x ? 1.15 : -0.3, -4.47);
  }, [['drum-clock', 2.1, -1.5], ['house-clock', -1.65, 4.3], ['park-bench', -1.7, -1.5], ['trolley', -1.5, 1.1], ['pile', 1.7, 1.2], ['easel', 1.45, 4.3], ['lantern', -2.7, -2.9]],
  [0.1, 2.6], [[1, 0.5, -2.9, 0.4], [3, -0.2, -0.2, 2.6]], { x0: -3, x1: 3, z0: -3.3, z1: 6 }),
};
const items = [[['Fountain', 'fountain'], ['Bench', 'bench'], ['Lamp post', 'lamp']], [['Clock', 'clock'], ['Board', 'board'], ['Luggage', 'luggage']], [['Walk: square', 'square'], ['Walk: platform', 'platform'], ['Show blocked', 'blocked']]];
const title = { fountain: 'Fountain', bench: 'Bench', lamp: 'Lamp post', clock: 'Clock', board: 'Train board', luggage: 'Luggage', square: 'Station square', platform: 'Platform' };
return { places, items, title, start: 'fountain' };
}
