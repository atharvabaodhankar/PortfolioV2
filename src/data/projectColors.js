/* Sheet colours taken from each project's own interface. The admin panel takes over after import. */
export const PROJECT_COLORS = {
  polystudi: '#9102c0',
  rovel: '#ffffff',
  'atharva-os': '#b8a8ff',
  'erc4337-kit': '#006b45', // no interface, so it takes the site's own green
  progressly: '#4848d8',
  plugmail: '#2563eb',
  amchiscript: '#f0c000',
};

export const DEFAULT_COLOR = '#0a0a0b';

const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/** CSS variables for a project's sheet. The type is white or black, whichever is easier to read. */
export const projectColors = (color) => {
  const sheet = /^#[0-9a-f]{6}$/i.test(color) ? color : DEFAULT_COLOR;
  const type = luminance(sheet) > 0.18 ? '#0a0a0b' : '#ffffff';
  return { '--sheet': sheet, '--type': type };
};
