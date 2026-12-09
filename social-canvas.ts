/**
 * A carousel slide drawn on a canvas, 1080 wide, by the same Social rules and
 * the same layout (`dsSocialSlidePlan`) as `DsSocialSlide`: for a PNG to post.
 * The colours and fonts come from the theme itself, in the mode asked for,
 * not from whatever the page shows, so a file doesn't depend on the screen.
 * Browser only (a canvas, and the fonts loaded through `document.fonts`).
 */

import {
  DS_SOCIAL_GAP,
  DS_SOCIAL_TYPE,
  type DsSocial,
  type DsSocialBlock,
  type DsSocialGround,
  type DsSocialSlideContent,
  dsSocialSaid,
  dsSocialSlidePlan,
} from "./social";
import { dsNearestWeight } from "./fonts";
import { DS_BODY_FAMILY, DS_HEADING_FAMILY, type DsThemeConfig, dsFamilyFont, dsThemeColourTokens } from "./theme";

export type DsSocialCanvasOptions = Omit<DsSocialSlideContent, "picture"> & {
  theme: DsThemeConfig;
  /** Which of the theme's colours: light or dark. Said, never read from the page. */
  mode: "light" | "dark";
  /** The picture: an address (fetched, so the canvas stays exportable) or one already loaded. */
  picture?: { src: string | CanvasImageSource; focal?: { x: number; y: number } };
  ground?: DsSocialGround;
  name?: string;
  /** The social rules, when they aren't the theme's own. */
  social?: DsSocial;
  /** Draw at this many times 1080 wide (2 for 2160). */
  scale?: number;
};

/**
 * A font stack a canvas can read: `var(--x, "Name")` becomes what `--x` is set to (`lookup`, e.g. a font a
 * framework loaded under its own name), or else `"Name"`.
 */
export const dsCanvasFamily = (family: string, lookup?: (name: string) => string) =>
  family.replace(/var\(\s*(--[\w-]+)\s*,\s*([^)]+)\)/g, (_, name: string, fallback: string) => lookup?.(name).trim() || fallback).trim();

/** A custom property as the page sets it (fonts only: colours come from the theme, in the mode asked for). */
const pageVar = (name: string) => (typeof document === "undefined" ? "" : getComputedStyle(document.body ?? document.documentElement).getPropertyValue(name));

/** A colour as sRGB 0–1, from #rgb, #rrggbb or rgb(); null when it's something else. */
function rgbOf(colour: string): [number, number, number] | null {
  const hex = colour.trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (hex) {
    const h = hex[1].length === 3 ? [...hex[1]].map((c) => c + c).join("") : hex[1];
    return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as [number, number, number];
  }
  const rgb = colour.match(/^rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)/i);
  return rgb ? [Number(rgb[1]) / 255, Number(rgb[2]) / 255, Number(rgb[3]) / 255] : null;
}

/** A colour with its OKLCH lightness at least `min`, its hue and chroma held (as `oklch(from c max(l, min) c h)`). */
export function dsLiftLightness(colour: string, min: number): string {
  const oklch = colour.match(/^oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+)/i);
  if (oklch) {
    const l = Number(oklch[1]) / (oklch[2] ? 100 : 1);
    return l >= min ? colour : `oklch(${min} ${oklch[3]} ${oklch[4]})`;
  }
  const rgb = rgbOf(colour);
  if (!rgb) return colour;
  const lin = rgb.map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  const l_ = Math.cbrt(0.4122214708 * lin[0] + 0.5363325363 * lin[1] + 0.0514459929 * lin[2]);
  const m_ = Math.cbrt(0.2119034982 * lin[0] + 0.6806995451 * lin[1] + 0.1073969566 * lin[2]);
  const s_ = Math.cbrt(0.0883024619 * lin[0] + 0.2817188376 * lin[1] + 0.6299787005 * lin[2]);
  const L = 0.2104542553 * l_ + 0.793617785 * m_ - 0.0040720468 * s_;
  const a = 1.9779984951 * l_ - 2.428592205 * m_ + 0.4505937099 * s_;
  const b = 0.0259040371 * l_ + 0.7827717662 * m_ - 0.808675766 * s_;
  if (L >= min) return colour;
  const c = Math.hypot(a, b);
  const h = ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360;
  return `oklch(${min} ${Math.round(c * 10000) / 10000} ${Math.round(h * 100) / 100})`;
}

/** A run of a word's letters, plain or loud. */
type Run = { text: string; loud: boolean };
/** A word: what sits between spaces, its loud and plain runs side by side (`un*break*able`, `*Great*!`). */
type Word = Run[];
type Line = { words: Word[]; width: number };

/**
 * Words written `plain *loud*`, cut at the text's own spaces only: a word is the runs between two spaces, so
 * emphasis that starts or ends inside a word (`*Great*!`) stays in it, with no space added.
 */
export function dsSocialWordRuns(text: string): Run[][] {
  const words: Run[][] = [];
  let word: Run[] = [];
  for (const part of dsSocialSaid(text)) {
    part.text.split(/(\s+)/).forEach((piece) => {
      if (!piece) return;
      if (/^\s+$/.test(piece)) {
        if (word.length) words.push(word);
        word = [];
      } else word.push({ text: piece, loud: part.loud });
    });
  }
  if (word.length) words.push(word);
  return words;
}

/** Words to lines no wider than `max`, the lines then evened out as `text-wrap: balance` does. */
function wrap(ctx: CanvasRenderingContext2D, text: string, max: number): Line[] {
  const words = dsSocialWordRuns(text);
  const space = ctx.measureText(" ").width;
  const sizes = words.map((w) => w.reduce((n, run) => n + ctx.measureText(run.text).width, 0));
  const fill = (limit: number): Line[] => {
    const lines: Line[] = [];
    let line: Line = { words: [], width: 0 };
    words.forEach((w, i) => {
      const width = line.words.length ? line.width + space + sizes[i] : sizes[i];
      if (line.words.length && width > limit) {
        lines.push(line);
        line = { words: [w], width: sizes[i] };
      } else line = { words: [...line.words, w], width };
    });
    if (line.words.length) lines.push(line);
    return lines;
  };
  const greedy = fill(max);
  if (greedy.length < 2) return greedy;
  // The narrowest width that keeps the same number of lines.
  let lo = Math.max(...sizes);
  let hi = max;
  for (let i = 0; i < 16; i++) {
    const mid = (lo + hi) / 2;
    if (fill(mid).length > greedy.length) lo = mid;
    else hi = mid;
  }
  return fill(hi);
}

/**
 * A picture's own size, not the size it's shown at: an <img>'s natural size, a video's, an SVG image's, a
 * bitmap's or a canvas's width and height. So a crop keeps the picture's proportions.
 */
export function dsImageSize(img: CanvasImageSource): { width: number; height: number } {
  const any = img as unknown as Record<string, unknown>;
  if (typeof any.naturalWidth === "number" && any.naturalWidth > 0) return { width: any.naturalWidth, height: any.naturalHeight as number };
  if (typeof any.videoWidth === "number" && any.videoWidth > 0) return { width: any.videoWidth, height: any.videoHeight as number };
  const side = (v: unknown) => (typeof v === "number" ? v : ((v as { baseVal?: { value?: number } })?.baseVal?.value ?? 0));
  if (typeof any.displayWidth === "number") return { width: any.displayWidth, height: any.displayHeight as number }; // a VideoFrame
  return { width: side(any.width), height: side(any.height) };
}

async function loadPicture(src: string | CanvasImageSource): Promise<{ img: CanvasImageSource; width: number; height: number }> {
  if (typeof src !== "string") return { img: src, ...dsImageSize(src) };
  // Fetched as a file so the canvas isn't marked as holding another site's picture.
  const res = await fetch(src);
  if (!res.ok) throw new Error(`A picture didn't load (${res.status})`);
  const bitmap = await createImageBitmap(await res.blob());
  return { img: bitmap, width: bitmap.width, height: bitmap.height };
}

/** One slide on a canvas of its own, 1080 wide (times `scale`). */
export async function dsSocialSlideCanvas(options: DsSocialCanvasOptions): Promise<HTMLCanvasElement> {
  const { theme, mode, picture, ground = "page", name, scale = 1 } = options;
  const s = options.social ?? theme.social;
  const plan = dsSocialSlidePlan(s, { ...options, picture: Boolean(picture) });
  const W = plan.width;
  const H = plan.height;
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(W * scale);
  canvas.height = Math.round(H * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("This browser can't draw the slide");
  ctx.scale(scale, scale);

  const tokens = dsThemeColourTokens(theme, mode);
  const grounds: Record<DsSocialGround, { bg: string; fg: string }> = {
    page: { bg: tokens.bg, fg: tokens.fg },
    ink: { bg: tokens.fg, fg: tokens.bg },
    accent: { bg: tokens.button, fg: tokens["on-button"] },
  };
  // Text straight on a picture: the light one of the pair; emphasis there lifted to read.
  const onPicture = mode === "dark" ? tokens.fg : tokens.bg;
  const emphasisOnPicture = dsLiftLightness(tokens["fg-muted"], 0.82);
  const two = s.tone === "two";

  const fontOf = (type: keyof typeof DS_SOCIAL_TYPE, px = DS_SOCIAL_TYPE[type].size) => {
    const heading = DS_SOCIAL_TYPE[type].heading && s.fonts === "two";
    const style = heading ? "h1" : "p";
    // As the page draws it: the heading or body family, at the weight of the h1 or p style.
    const family = dsFamilyFont(theme, heading ? DS_HEADING_FAMILY : DS_BODY_FAMILY);
    const weight = dsNearestWeight(dsFamilyFont(theme, theme.type[style].family), theme.type[style].weight);
    return `${weight} ${px}px ${dsCanvasFamily(family.family, pageVar)}`;
  };
  const used = new Set([...plan.blocks.map((b) => fontOf(b.type)), fontOf("small")]);
  if (typeof document !== "undefined" && document.fonts) await Promise.all([...used].map((f) => document.fonts.load(f).catch(() => [])));

  // The ground: a colour, or the picture, cropped to fill, its focal point kept in view.
  ctx.fillStyle = picture ? "#000000" : grounds[ground].bg;
  ctx.fillRect(0, 0, W, H);
  if (picture) {
    const { img, width, height } = await loadPicture(picture.src);
    if (!width || !height) throw new Error("A picture has no size yet (not loaded)");
    const k = Math.max(W / width, H / height);
    const w = width * k;
    const h = height * k;
    const f = picture.focal ?? { x: 0.5, y: 0.5 };
    ctx.drawImage(img, (W - w) * f.x, (H - h) * f.y, w, h);
  }
  const fg = picture ? onPicture : grounds[ground].fg;

  const gap = DS_SOCIAL_GAP;
  const inner = W - plan.edge * 2;
  type Laid = { block: DsSocialBlock; lines: Line[]; size: number; lineH: number; pad: number; height: number; width: number };
  const laid: Laid[] = plan.blocks.map((block) => {
    const t = DS_SOCIAL_TYPE[block.type];
    ctx.font = fontOf(block.type);
    const room = block.set === "colour" ? inner : inner * 0.82;
    const pad = block.set === "box" ? gap : 0;
    const side = block.set === "box" || block.set === "bands" ? gap * 2 : 0;
    const lines = wrap(ctx, block.text, room - side);
    const lineH = t.size * t.leading;
    const width = Math.max(...lines.map((l) => l.width)) + side;
    return { block, lines, size: t.size, lineH, pad, height: lines.length * lineH + pad * 2, width };
  });

  const small = DS_SOCIAL_TYPE.small;
  const foot = plan.signed && name ? gap + small.size * small.leading : 0;
  const top = plan.edge;
  const bottom = H - plan.edge - foot;
  const total = laid.reduce((n, l) => n + l.height, 0) + gap * Math.max(0, laid.length - 1);
  let y = plan.anchor === "bottom" ? bottom - total : plan.anchor === "middle" ? top + (bottom - top - total) / 2 : top;
  const xFor = (width: number) => (s.align === "left" ? plan.edge : s.align === "right" ? W - plan.edge - width : (W - width) / 2);
  const radius = s.corners === "rounded" ? gap : 0;

  /** A line's words, from x at its baseline, the loud ones in Text secondary. */
  const say = (line: Line, x: number, baseline: number, colour: string, loud: string) => {
    const space = ctx.measureText(" ").width;
    for (const word of line.words) {
      for (const run of word) {
        ctx.fillStyle = two && run.loud ? loud : colour;
        ctx.fillText(run.text, x, baseline);
        x += ctx.measureText(run.text).width;
      }
      x += space;
    }
  };
  /** Where a line's baseline sits in its line box, as CSS puts it: the font's own height centred. */
  const metrics = () => {
    const m = ctx.measureText("Hg");
    return { ascent: m.fontBoundingBoxAscent ?? m.actualBoundingBoxAscent, descent: m.fontBoundingBoxDescent ?? m.actualBoundingBoxDescent };
  };

  for (const l of laid) {
    const { block } = l;
    ctx.font = fontOf(block.type);
    ctx.textBaseline = "alphabetic";
    const { ascent, descent } = metrics();
    const left = xFor(l.width);
    const lineX = (line: Line, inset: number) => {
      const room = l.width - inset * 2;
      return left + inset + (s.align === "left" ? 0 : s.align === "right" ? room - line.width : (room - line.width) / 2);
    };
    const baseline = (i: number) => y + l.pad + i * l.lineH + (l.lineH - (ascent + descent)) / 2 + ascent;

    if (block.set === "box") {
      ctx.fillStyle = tokens.bg;
      ctx.beginPath();
      ctx.roundRect(left, y, l.width, l.height, radius);
      ctx.fill();
    }
    if (block.set === "bands") {
      // A band behind each line, 0.24em above and below its letters and 18px either side, joined into one shape;
      // rounded, the shape is blurred and sharpened again, as the page does, which rounds every corner.
      const band = document.createElement("canvas");
      band.width = canvas.width;
      band.height = canvas.height;
      const b = band.getContext("2d");
      if (b) {
        b.scale(scale, scale);
        b.font = ctx.font;
        const rects = l.lines.map((line, i) => {
          const x = lineX(line, gap) - gap;
          const y0 = baseline(i) - ascent - l.size * 0.24;
          return [x, y0, line.width + gap * 2, ascent + descent + l.size * 0.48] as const;
        });
        b.fillStyle = "#000000";
        for (const r of rects) b.fillRect(...r);
        if (radius) {
          const sharp = document.createElement("canvas");
          sharp.width = band.width;
          sharp.height = band.height;
          const c = sharp.getContext("2d");
          if (c) {
            c.filter = `blur(${l.size * 0.14 * scale}px)`;
            c.drawImage(band, 0, 0);
            const px = c.getImageData(0, 0, sharp.width, sharp.height);
            for (let i = 3; i < px.data.length; i += 4) px.data[i] = Math.max(0, Math.min(255, 24 * px.data[i] - 10 * 255));
            b.setTransform(1, 0, 0, 1, 0, 0);
            b.clearRect(0, 0, band.width, band.height);
            b.putImageData(px, 0, 0);
          }
        }
        b.setTransform(1, 0, 0, 1, 0, 0);
        b.globalCompositeOperation = "source-in";
        b.fillStyle = tokens.bg;
        b.fillRect(0, 0, band.width, band.height);
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.drawImage(band, 0, 0);
        ctx.restore();
      }
    }

    const straight = block.set === "plain" || block.set === "shadow";
    const colour = block.set === "colour" ? fg : straight ? onPicture : tokens.fg;
    const loud = straight ? emphasisOnPicture : tokens["fg-muted"];
    const inset = block.set === "box" || block.set === "bands" ? gap : 0;
    l.lines.forEach((line, i) => {
      ctx.save();
      if (block.set === "shadow") {
        ctx.shadowColor = "rgb(0 0 0 / 0.4)";
        ctx.shadowOffsetY = 4.5 * scale;
        ctx.shadowBlur = 4.5 * scale;
      }
      say(line, lineX(line, inset), baseline(i), colour, loud);
      ctx.restore();
    });
    y += l.height + gap;
  }

  if (plan.signed && name) {
    ctx.font = fontOf("small");
    const { ascent, descent } = metrics();
    const lineH = small.size * small.leading;
    const w = ctx.measureText(name).width;
    ctx.save();
    if (picture && s.text === "shadow") {
      ctx.shadowColor = "rgb(0 0 0 / 0.4)";
      ctx.shadowOffsetY = 4.5 * scale;
      ctx.shadowBlur = 4.5 * scale;
    }
    ctx.fillStyle = fg;
    ctx.fillText(name, xFor(w), H - plan.edge - lineH + (lineH - (ascent + descent)) / 2 + ascent);
    ctx.restore();
  }
  return canvas;
}

/** One slide as a PNG file, 1080 wide (times `scale`). */
export async function dsSocialSlidePng(options: DsSocialCanvasOptions): Promise<Blob> {
  const canvas = await dsSocialSlideCanvas(options);
  return new Promise((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("The slide couldn't be drawn"))), "image/png"));
}
