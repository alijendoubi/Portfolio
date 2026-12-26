// Blue glaze: painted ceramic under hard noon sun. Every colour and light of the 3D scene.
type Panel = { at: [number, number, number]; size: [number, number]; color: string; power: number };

export const GLAZE = {
  letter: '#1138d6', letterPaint: '#f4f8ff',
  gate: '#f5b417', gatePaint: '#0a1c6b',
  core: '#f5b417',
  frame: '#0a1c6b',
  messy: ['#0a1c6b', '#f5b417', '#5fa8ff'],
  tidy: '#1138d6',
  roughness: 0.16,
  bevel: 0.022,
  /** Fired clay is stiff: letters tip as one piece, and the tiles on them do the moving. */
  give: 0.3, stiffness: 190, damping: 6.5,
  ambient: 0.7,
  key: { at: [-5, 6, 6] as [number, number, number], color: '#fffaf0', power: 3.4 },
  shadow: { color: '#1b3fae', opacity: 0.42, radius: 1.5 },
  panels: [
    { at: [-4, 5, 6], size: [3, 3], color: '#ffffff', power: 5 },
    { at: [5, 3, 5], size: [1.2, 7], color: '#dfeaff', power: 2.4 },
    { at: [0, -6, 3], size: [14, 3], color: '#ffffff', power: 0.9 },
  ] as Panel[],
};
