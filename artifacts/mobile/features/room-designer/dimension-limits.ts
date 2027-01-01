// Shared by acquisition scripts, the editor, and restoration from disk. Axes are W/D/H.
export function minAxisCm(kind: string, axis: number) {
  if (axis === 1 && (kind === 'wall-radiator' || kind === 'towel-radiator')) return 1;
  if (axis === 1 && kind === 'mirror') return 0.1;
  if (axis === 2 && kind === 'rug') return 0.1;
  if (axis === 2 && kind === 'ceiling-lamp') return 1;
  return 5;
}
