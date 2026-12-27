export const REGION_SIZE = 110;

export function hashCoords(rx: number, ry: number, rz: number): number {
  let h = 2166136261;
  h = Math.imul(h ^ (rx | 0), 16777619);
  h = Math.imul(h ^ (ry | 0), 16777619);
  h = Math.imul(h ^ (rz | 0), 16777619);
  return h >>> 0;
}

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function getRegionCoords(x: number, y: number, z: number): [number, number, number] {
  return [
    Math.round(x / REGION_SIZE),
    Math.round(y / REGION_SIZE),
    Math.round(z / REGION_SIZE),
  ];
}

export function makeRegionSeed(rx: number, ry: number, rz: number): string {
  return `sector_${rx}_${ry}_${rz}`;
}
