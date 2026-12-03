import type { SceneEntry } from '../scene';
import { BloomScene } from './bloom';
import { CanvasScene } from './canvas';
import { EyesScene } from './eyes';
import { MeshScene } from './mesh';
import { SortScene } from './sort';
import { WindowScene } from './window';

/**
 * Every game, in the order of the tabs and of the cards on the About page. Paths and page texts are in
 * `src/routes.ts`.
 */
export const scenes: SceneEntry[] = [
  { id: 'canvas', name: 'Warm Up: Canvas', create: () => new CanvasScene() },
  { id: 'window', name: 'Foggy Window', create: () => new WindowScene() },
  { id: 'sort', name: 'Sorting Game', create: () => new SortScene() },
  { id: 'bloom', name: 'Blooming Flowers', create: () => new BloomScene() },
  { id: 'eyes', name: 'My Eyes Follow You', create: () => new EyesScene() },
  { id: 'mesh', name: 'Mesh Bag Marbles', create: () => new MeshScene() },
];
