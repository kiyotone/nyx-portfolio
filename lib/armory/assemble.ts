import { Soup } from './geometry';
import { buildRoom, placeholderArsenal, MATERIALS, MATERIAL_LIST, SLOTS, matId, type Material } from './scene';
import { parseGlb, parseObj, fit } from './loaders';
import type { Weapon } from '@/content/armory';

/* Puts the scene together: the room, then either the weapons the manifest
   lists or the placeholder arsenal. A weapon that fails to load is skipped
   with a console warning (and its slot left empty) rather than taking the
   whole window down. */

export type Assembled = { soup: Soup; materials: (Material & { stone?: boolean })[]; loaded: number; failed: string[] };

export async function assemble(weapons: Weapon[]): Promise<Assembled> {
  const materials: (Material & { stone?: boolean })[] = MATERIAL_LIST.map((n) => ({ ...MATERIALS[n], stone: n === 'stone' }));
  const addMaterial = (m: Material) => {
    materials.push(m);
    return materials.length - 1;
  };
  const soup = buildRoom();
  const failed: string[] = [];
  let loaded = 0;

  if (!weapons.length) {
    soup.append(placeholderArsenal());
    return { soup, materials, loaded, failed };
  }

  const results = await Promise.all(
    weapons.map(async (w) => {
      try {
        const base = process.env.NEXT_PUBLIC_BASE_PATH || '';
        const res = await fetch(w.src.startsWith('/') ? `${base}${w.src}` : w.src);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const override = w.material ? matId(w.material) : undefined;
        const raw = w.src.toLowerCase().endsWith('.obj')
          ? parseObj(await res.text(), override ?? matId('steel'))
          : parseGlb(await res.arrayBuffer(), addMaterial, override);
        const slot = SLOTS[w.slot ?? 'center'];
        return fit(raw, { at: w.at ?? slot.at, height: w.height, rotate: w.rotate, anchor: w.anchor, pose: w.at ? undefined : slot.pose });
      } catch (e) {
        console.warn(`[armory] could not load ${w.src}:`, e);
        failed.push(w.src);
        return null;
      }
    }),
  );
  for (const r of results) {
    if (r) {
      soup.append(r);
      loaded++;
    }
  }
  return { soup, materials, loaded, failed };
}
