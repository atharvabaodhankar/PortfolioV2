/* Sheet colours taken from each project's own interface, as [background, type] */
const COLORS = {
  polystudi: ['#9102c0', '#fff'],
  rovel: ['#fff', '#0a0a0b'],
  'atharva-os': ['#b8a8ff', '#0a0a0b'],
  'erc4337-kit': ['#006b45', '#fff'], // no interface, so it takes the site's own green
  progressly: ['#4848d8', '#fff'],
  plugmail: ['#2563eb', '#fff'],
  amchiscript: ['#f0c000', '#0a0a0b'],
};

/** CSS variables for a project's sheet. Projects without a colour of their own get black. */
export const projectColors = (slug) => {
  const [sheet, type] = COLORS[slug] ?? ['#0a0a0b', '#fff'];
  return { '--sheet': sheet, '--type': type };
};
