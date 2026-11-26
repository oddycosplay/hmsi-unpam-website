// Claude Design: writes the Portal HMSI UNPAM design system into the current Figma file.
// Data is embedded at build time by build.mjs from the design system's tokens.json and component READMEs.
const DATA = {
  "colors": [
    {
      "name": "white",
      "value": "#FFFFFF"
    },
    {
      "name": "ink",
      "value": "#0E1116"
    },
    {
      "name": "ink-line",
      "value": "#3A4152"
    },
    {
      "name": "muted",
      "value": "#4A5160"
    },
    {
      "name": "dim",
      "value": "#6B7385"
    },
    {
      "name": "on-dark",
      "value": "#C9CEDA"
    },
    {
      "name": "line",
      "value": "#E3E6EB"
    },
    {
      "name": "row-line",
      "value": "#F1F2F5"
    },
    {
      "name": "soft",
      "value": "#F4F5F8"
    },
    {
      "name": "field-border",
      "value": "#9AA1B0"
    },
    {
      "name": "brand-blue",
      "value": "#1E40AF"
    },
    {
      "name": "brand-red",
      "value": "#D7263D"
    },
    {
      "name": "brand-rose",
      "value": "#FF8A98"
    },
    {
      "name": "accent-amber",
      "value": "#B45309"
    },
    {
      "name": "danger-text",
      "value": "#A3162B"
    },
    {
      "name": "danger-deep",
      "value": "#7A0F20"
    },
    {
      "name": "danger-bg",
      "value": "#FDECEF"
    },
    {
      "name": "info-bg",
      "value": "#E8EEFB"
    },
    {
      "name": "info-text",
      "value": "#1E3A8A"
    },
    {
      "name": "success-bg",
      "value": "#E4F4EA"
    },
    {
      "name": "success-text",
      "value": "#14532D"
    },
    {
      "name": "neutral-bg",
      "value": "#F1F2F5"
    },
    {
      "name": "neutral-text",
      "value": "#3A4152"
    }
  ],
  "spacing": [
    {
      "name": "space-1",
      "value": "4px"
    },
    {
      "name": "space-2",
      "value": "8px"
    },
    {
      "name": "space-3",
      "value": "12px"
    },
    {
      "name": "space-4",
      "value": "16px"
    },
    {
      "name": "space-5",
      "value": "20px"
    },
    {
      "name": "space-6",
      "value": "24px"
    },
    {
      "name": "space-8",
      "value": "32px"
    },
    {
      "name": "space-10",
      "value": "40px"
    },
    {
      "name": "space-12",
      "value": "48px"
    }
  ],
  "radius": [
    {
      "name": "radius-xs",
      "value": "8px"
    },
    {
      "name": "radius-sm",
      "value": "10px"
    },
    {
      "name": "radius-md",
      "value": "12px"
    },
    {
      "name": "radius-tile",
      "value": "14px"
    },
    {
      "name": "radius-lg",
      "value": "16px"
    },
    {
      "name": "radius-hero",
      "value": "18px"
    },
    {
      "name": "radius-xl",
      "value": "24px"
    },
    {
      "name": "radius-pill",
      "value": "999px"
    }
  ],
  "type": [
    {
      "group": "Display",
      "family": "display",
      "name": "display-hero",
      "fontSize": "64px",
      "lineHeight": 1.02,
      "fontWeight": 800
    },
    {
      "group": "Display",
      "family": "display",
      "name": "display-hero-mobile",
      "fontSize": "40px",
      "lineHeight": 1.05,
      "fontWeight": 800
    },
    {
      "group": "Display",
      "family": "display",
      "name": "display-login",
      "fontSize": "40px",
      "lineHeight": 1.1,
      "fontWeight": 800
    },
    {
      "group": "Display",
      "family": "display",
      "name": "heading-landing",
      "fontSize": "40px",
      "lineHeight": 1.1,
      "fontWeight": 800
    },
    {
      "group": "Display",
      "family": "display",
      "name": "heading-landing-mobile",
      "fontSize": "28px",
      "lineHeight": 1.1,
      "fontWeight": 800
    },
    {
      "group": "Display",
      "family": "display",
      "name": "heading-page",
      "fontSize": "34px",
      "lineHeight": 1.15,
      "fontWeight": 800
    },
    {
      "group": "Display",
      "family": "display",
      "name": "heading-subpage",
      "fontSize": "52px",
      "lineHeight": 1.05,
      "fontWeight": 800
    },
    {
      "group": "Display",
      "family": "display",
      "name": "stat",
      "fontSize": "34px",
      "lineHeight": 1.1,
      "fontWeight": 800
    },
    {
      "group": "Display",
      "family": "display",
      "name": "stat-agenda",
      "fontSize": "20px",
      "lineHeight": 1.2,
      "fontWeight": 800
    },
    {
      "group": "Text",
      "family": "sans",
      "name": "heading-card",
      "fontSize": "18px",
      "lineHeight": 1.3,
      "fontWeight": 700
    },
    {
      "group": "Text",
      "family": "sans",
      "name": "title-news",
      "fontSize": "22px",
      "lineHeight": 1.2,
      "fontWeight": 800
    },
    {
      "group": "Text",
      "family": "sans",
      "name": "lead",
      "fontSize": "18px",
      "lineHeight": 1.5,
      "fontWeight": 400
    },
    {
      "group": "Text",
      "family": "sans",
      "name": "body",
      "fontSize": "15px",
      "lineHeight": 1.5,
      "fontWeight": 400
    },
    {
      "group": "Text",
      "family": "sans",
      "name": "body-small",
      "fontSize": "14px",
      "lineHeight": 1.5,
      "fontWeight": 500
    },
    {
      "group": "Text",
      "family": "sans",
      "name": "label",
      "fontSize": "13px",
      "lineHeight": 1.4,
      "fontWeight": 700
    },
    {
      "group": "Text",
      "family": "sans",
      "name": "caption",
      "fontSize": "13px",
      "lineHeight": 1.4,
      "fontWeight": 500
    },
    {
      "group": "Text",
      "family": "sans",
      "name": "eyebrow",
      "fontSize": "13px",
      "lineHeight": 1.4,
      "fontWeight": 700
    },
    {
      "group": "Text",
      "family": "sans",
      "name": "eyebrow-mobile",
      "fontSize": "12px",
      "lineHeight": 1.4,
      "fontWeight": 700
    },
    {
      "group": "Text",
      "family": "sans",
      "name": "table-head",
      "fontSize": "12px",
      "lineHeight": 1.3,
      "fontWeight": 700
    },
    {
      "group": "Text",
      "family": "sans",
      "name": "chip",
      "fontSize": "12px",
      "lineHeight": 1.2,
      "fontWeight": 700
    }
  ],
  "components": [
    {
      "name": "AgendaCard",
      "group": "Landing",
      "summary": "Row for one upcoming event on desktop, and a stacked card for the same event on mobile."
    },
    {
      "name": "Announcement",
      "group": "Landing",
      "summary": "Red bar at the top of the landing page that shows the latest announcement."
    },
    {
      "name": "Button",
      "group": "Actions",
      "summary": "Button for the single primary action in an area, and outline buttons for everything else."
    },
    {
      "name": "Card",
      "group": "Layout",
      "summary": "White panel that groups related content on dashboards and landing sections."
    },
    {
      "name": "DataTable",
      "group": "Data",
      "summary": "Table of proposals, products, and requests with a status chip and text actions in each row."
    },
    {
      "name": "Field",
      "group": "Forms",
      "summary": "Text input with a label above it, used in login, registration, and every dashboard form."
    },
    {
      "name": "Hero",
      "group": "Landing",
      "summary": "Opening block of the landing page: a headline, a short intro, two calls to action, and a grid of image tiles."
    },
    {
      "name": "LogoSlot",
      "group": "Brand",
      "summary": "Logo placeholder that holds a logo or shows a labeled empty box until the file exists."
    },
    {
      "name": "ModulePill",
      "group": "Navigation",
      "summary": "Pill row that switches between the Kepala Bidang modules, such as PA, PAO, HUMINKOM, KWH, Minat dan Bakat, and BPH."
    },
    {
      "name": "NewsCard",
      "group": "Landing",
      "summary": "News item in two forms: a lead card with a large image and title, and a compact row for the rest."
    },
    {
      "name": "Note",
      "group": "Feedback",
      "summary": "Box that explains a rule, or shows a reviewer's note on a revision screen."
    },
    {
      "name": "Popup",
      "group": "Feedback",
      "summary": "Modal dialog for a short form, such as submitting a proposal."
    },
    {
      "name": "QuickAccessTile",
      "group": "Landing",
      "summary": "Tile that links to one of the main sections of the landing page, such as Berita, Agenda, Profil, or Pemilihan."
    },
    {
      "name": "Sidebar",
      "group": "Navigation",
      "summary": "Dashboard sidebar with the logo, the role's menu, and the signed-in user card at the bottom."
    },
    {
      "name": "StatusChip",
      "group": "Feedback",
      "summary": "Status chip that shows a proposal or account status as text on a colored pill."
    },
    {
      "name": "Stepper",
      "group": "Navigation",
      "summary": "Five-step bar that shows where a proposal is in its approval flow."
    },
    {
      "name": "SummaryTile",
      "group": "Data",
      "summary": "Summary tile that shows one count at the top of a dashboard."
    }
  ]
};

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
