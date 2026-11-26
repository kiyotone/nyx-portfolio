/* The armory on the masthead. Drop your models into public/armory/ and list
   them here. Leave the list empty to show the placeholder arsenal.

   Each weapon:
     src       path under public/, e.g. '/armory/greatsword.glb' (.glb or .obj)
     slot      where it goes: 'center' (a long blade standing point-down,
               leaned back against the rack so its flat catches the
               lantern), 'left' (the crossed-dagger peg), 'right' (tall,
               a polearm); or give `at: [x, y, z]` in metres instead (no
               resting pose is applied then). Model it standing upright,
               point down, flat facing +z, and the slot does the rest.
     height    how tall it should stand, in metres; the model is scaled to fit,
               so any unit or size works (greatsword about 1.6, dagger 0.42,
               halberd 2.6)
     rotate    optional [x, y, z] degrees, applied before fitting; turn the
               blade's flat toward the viewer (+z) so the lantern catches it
     material  optional: force one of the built-in materials ('steel',
               'darksteel', 'rust', 'iron', 'brass', 'oak', 'leather',
               'bone'). Without it a .glb keeps its own base colour, metal and
               roughness factors; an .obj gets 'steel'.
     anchor    'bottom' (default) or 'center': which point of the model sits
               on `at` / the slot

   Keep the total under ~150k triangles so it renders smoothly on laptops;
   the status line under the window shows the count.

   Only use models you have the right to publish here. */

import type { MaterialName, SlotName } from '@/lib/armory/scene';

export type Weapon = {
  src: string;
  slot?: SlotName;
  at?: [number, number, number];
  height: number;
  rotate?: [number, number, number];
  material?: MaterialName;
  anchor?: 'bottom' | 'center';
};

export const weapons: Weapon[] = [];

/* Example, once you have files:
export const weapons: Weapon[] = [
  { src: '/armory/greatsword.glb', slot: 'center', height: 1.62 },
  { src: '/armory/dagger.glb', slot: 'left', height: 0.42, rotate: [0, 0, 33] },
  { src: '/armory/dagger.glb', at: [-0.39, 1.12, -1.81], height: 0.42, rotate: [0, 0, -33] },
  { src: '/armory/halberd.obj', slot: 'right', height: 2.62, material: 'rust' },
];
*/
