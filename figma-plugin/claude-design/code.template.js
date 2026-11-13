// Claude Design: writes the Portal HMSI UNPAM design system into the current Figma file.
// Data is embedded at build time by build.mjs from the design system's tokens.json and component READMEs.
const DATA = __PAYLOAD__;

const FALLBACK_FONT = { family: "Inter", style: "Regular" };
const WEIGHT_STYLE = { 400: "Regular", 500: "Medium", 600: "SemiBold", 700: "Bold", 800: "ExtraBold" };

function hexToPaint(hex) {
  const n = parseInt(hex.replace("#", ""), 16);
  return { type: "SOLID", color: { r: ((n >> 16) & 255) / 255, g: ((n >> 8) & 255) / 255, b: (n & 255) / 255 } };
}

function px(value) {
  return parseFloat(String(value));
}

async function loadFontSafe(family, style) {
  try {
    await figma.loadFontAsync({ family, style });
    return { family, style };
  } catch (e) {
    await figma.loadFontAsync(FALLBACK_FONT);
    return FALLBACK_FONT;
  }
}

function makeText(content, font, size, x, y, parent) {
  const t = figma.createText();
  t.fontName = font;
  t.characters = content;
  t.fontSize = size;
  t.x = x;
  t.y = y;
  parent.appendChild(t);
  return t;
}

function makeFrame(name, x, y, width, height) {
  const f = figma.createFrame();
  f.name = name;
  f.x = x;
  f.y = y;
  f.resize(width, height);
  f.fills = [{ type: "SOLID", color: { r: 1, g: 1, b: 1 } }];
  figma.currentPage.appendChild(f);
  return f;
}

async function run() {
  const page = figma.createPage();
  page.name = "Portal HMSI UNPAM: Design System";
  figma.currentPage = page;

  const sans = await loadFontSafe("Plus Jakarta Sans", "Regular");
  const sansBold = await loadFontSafe("Plus Jakarta Sans", "Bold");
  const display = await loadFontSafe("Bricolage Grotesque", "ExtraBold");

  // Colors: a paint style per token, plus a swatch board.
  const colorBoard = makeFrame("Colors", 0, 0, 1040, 240);
  makeText("Colors", sansBold, 24, 24, 16, colorBoard);
  DATA.colors.forEach((c, i) => {
    const col = i % 8;
    const row = Math.floor(i / 8);
    const x = 24 + col * 128;
    const y = 56 + row * 96;
    const paint = figma.createPaintStyle();
    paint.name = "color/" + c.name;
    paint.paints = [hexToPaint(c.value)];
    const swatch = figma.createRectangle();
    swatch.resize(112, 56);
    swatch.x = x;
    swatch.y = y;
    swatch.fills = [hexToPaint(c.value)];
    swatch.name = c.name;
    colorBoard.appendChild(swatch);
    makeText(c.name, sans, 11, x, y + 60, colorBoard);
    makeText(c.value, sans, 11, x, y + 74, colorBoard);
  });

  // Type: a text style per style entry.
  const typeBoard = makeFrame("Type", 0, 280, 1040, 40 + DATA.type.length * 64);
  makeText("Type", sansBold, 24, 24, 16, typeBoard);
  for (let i = 0; i < DATA.type.length; i++) {
    const s = DATA.type[i];
    const familyName = s.family === "display" ? "Bricolage Grotesque" : "Plus Jakarta Sans";
    const font = await loadFontSafe(familyName, WEIGHT_STYLE[s.fontWeight] || "Regular");
    const style = figma.createTextStyle();
    style.name = s.group + "/" + s.name;
    style.fontName = font;
    style.fontSize = px(s.fontSize);
    style.lineHeight = { unit: "PIXELS", value: px(s.fontSize) * s.lineHeight };
    makeText(style.name + "  ·  " + s.fontSize, sans, 12, 24, 56 + i * 64, typeBoard);
    const sample = makeText("Portal HMSI UNPAM", sans, px(s.fontSize), 24, 74 + i * 64, typeBoard);
    sample.textStyleId = style.id;
  }

  // Spacing and radius boards.
  const spaceBoard = makeFrame("Spacing and radius", 0, 960, 1040, 40 + (DATA.spacing.length + DATA.radius.length) * 40);
  makeText("Spacing and radius", sansBold, 24, 24, 16, spaceBoard);
  let row = 0;
  DATA.spacing.forEach((t) => {
    makeText(t.name + "  " + t.value, sans, 12, 24, 56 + row * 40, spaceBoard);
    const bar = figma.createRectangle();
    bar.resize(Math.max(px(t.value), 2), 16);
    bar.x = 200;
    bar.y = 58 + row * 40;
    bar.fills = [hexToPaint("#1E40AF")];
    spaceBoard.appendChild(bar);
    row++;
  });
  DATA.radius.forEach((t) => {
    makeText(t.name + "  " + t.value, sans, 12, 24, 56 + row * 40, spaceBoard);
    const box = figma.createRectangle();
    box.resize(96, 32);
    box.x = 200;
    box.y = 52 + row * 40;
    box.cornerRadius = Math.min(px(t.value), 16);
    box.fills = [hexToPaint("#E8EEFB")];
    box.strokes = [{ type: "SOLID", color: { r: 0.12, g: 0.25, b: 0.69 } }];
    spaceBoard.appendChild(box);
    row++;
  });

  // Components: one labeled frame per component, with its summary line.
  // The live HTML preview of each component is imported separately through FigCraft.
  const compBoard = makeFrame("Components", 0, 1400, 1040, 40 + DATA.components.length * 88);
  makeText("Components", sansBold, 24, 24, 16, compBoard);
  DATA.components.forEach((c, i) => {
    const y = 56 + i * 88;
    const frame = figma.createFrame();
    frame.name = "Component/" + c.name;
    frame.resize(992, 72);
    frame.x = 24;
    frame.y = y;
    frame.fills = [{ type: "SOLID", color: { r: 0.957, g: 0.961, b: 0.973 } }];
    frame.cornerRadius = 12;
    compBoard.appendChild(frame);
    makeText(c.name, sansBold, 16, 16, 12, frame);
    makeText(c.group, sans, 12, 16, 36, frame);
    makeText(c.summary, sans, 13, 200, 24, frame);
  });

  figma.viewport.scrollAndZoomIntoView([colorBoard, typeBoard, spaceBoard, compBoard]);
  figma.notify("Claude Design: design system ditulis ke halaman baru.");
  figma.closePlugin();
}

run().catch((e) => {
  figma.notify("Claude Design gagal: " + e.message, { error: true });
  figma.closePlugin();
});
