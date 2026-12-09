import assert from "node:assert/strict";
import { test } from "node:test";
import { DS_DEFAULT_SOCIAL, dsSocialSaid, dsSocialSigned, dsSocialSlidePlan } from "../social";
import { dsCanvasFamily, dsImageSize, dsLiftLightness, dsSocialWordRuns } from "../social-canvas";
import { dsZip } from "../zip";

test("a slide on a picture: the title straight on it under Mixed, a sentence boxed, low in the frame", () => {
  const plan = dsSocialSlidePlan(DS_DEFAULT_SOCIAL, { picture: true, headline: "A *title*", line: ["One.", " ", "Two."], index: 0, count: 3 });
  assert.equal(plan.height, 1440);
  assert.equal(plan.edge, 54);
  assert.equal(plan.anchor, "bottom");
  assert.deepEqual(
    plan.blocks.map((b) => [b.role, b.type, b.set]),
    [
      ["headline", "h2", "plain"],
      ["line", "p", "box"],
      ["line", "p", "box"],
    ],
  );
  assert.equal(plan.signed, true);
});

test("a headline said as a sentence is boxed under Mixed; Wrapped bands everything", () => {
  const sentence = dsSocialSlidePlan(DS_DEFAULT_SOCIAL, { picture: true, headline: "x", headlineAs: "sentence", index: 1, count: 3 });
  assert.equal(sentence.blocks[0].set, "box");
  assert.equal(sentence.signed, false);
  const wrapped = dsSocialSlidePlan({ ...DS_DEFAULT_SOCIAL, text: "wrapped" }, { picture: true, headline: "x", line: "y", index: 1, count: 3 });
  assert.deepEqual(wrapped.blocks.map((b) => b.set), ["bands", "bands"]);
});

test("a slide on a colour: h1, in the middle when centred, at the top otherwise", () => {
  const centred = dsSocialSlidePlan(DS_DEFAULT_SOCIAL, { headline: "x", index: 0, count: 1 });
  assert.equal(centred.anchor, "middle");
  assert.equal(centred.blocks[0].type, "h1");
  assert.equal(centred.blocks[0].set, "colour");
  assert.equal(dsSocialSlidePlan({ ...DS_DEFAULT_SOCIAL, align: "left", frame: "1:1" }, { headline: "x", index: 0, count: 1 }).anchor, "top");
});

test("signature: none, the ends or every slide", () => {
  assert.equal(dsSocialSigned({ ...DS_DEFAULT_SOCIAL, signature: "none" }, 0, 3), false);
  assert.deepEqual([0, 1, 2].map((i) => dsSocialSigned(DS_DEFAULT_SOCIAL, i, 3)), [true, false, true]);
  assert.equal(dsSocialSigned({ ...DS_DEFAULT_SOCIAL, signature: "every" }, 1, 3), true);
});

test("two-tone: the starred part is the loud one", () => {
  assert.deepEqual(dsSocialSaid("The hard part isn't *what AI can do.*"), [
    { text: "The hard part isn't ", loud: false },
    { text: "what AI can do.", loud: true },
  ]);
});

test("canvas helpers: a font stack without var(), a colour lifted to read", () => {
  assert.equal(dsCanvasFamily('var(--ds-font-geist-serif, "Geist Serif"), Georgia, serif'), '"Geist Serif", Georgia, serif');
  assert.equal(dsCanvasFamily('var(--ds-font-geist, "Geist"), sans-serif', () => "'__Geist_abc'"), "'__Geist_abc', sans-serif");
  assert.equal(dsLiftLightness("#FFFFFF", 0.82), "#FFFFFF");
  assert.match(dsLiftLightness("#494847", 0.82), /^oklch\(0\.82 /);
  assert.equal(dsLiftLightness("oklch(0.4 0.1 30)", 0.82), "oklch(0.82 0.1 30)");
});

test("a zip holds bytes as well as text", () => {
  const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0, 255]);
  const zip = dsZip({ "a.txt": "hi", "b.png": png });
  const at = zip.findIndex((_, i) => png.every((b, j) => zip[i + j] === b));
  assert.ok(at > 0, "the PNG's bytes are in the zip as they were");
  assert.ok(new TextDecoder().decode(zip).includes("b.png"));
  assert.equal(new DataView(zip.buffer).getUint32(zip.length - 22, true), 0x06054b50);
});

test("canvas words keep the text's own spaces: emphasis inside a word adds none", () => {
  const said = (text: string) => dsSocialWordRuns(text).map((word) => word.map((r) => (r.loud ? `[${r.text}]` : r.text)).join(""));
  assert.deepEqual(said("*Great*!"), ["[Great]!"]);
  assert.deepEqual(said("un*break*able"), ["un[break]able"]);
  assert.deepEqual(said("The hard part isn't *what AI can do.*"), ["The", "hard", "part", "isn't", "[what]", "[AI]", "[can]", "[do.]"]);
  assert.deepEqual(dsSocialWordRuns("un*break*able")[0].map((r) => r.loud), [false, true, false]);
});

test("a picture's own size, not the size it's shown at", () => {
  const img = { width: 300, height: 300, naturalWidth: 4000, naturalHeight: 3000 } as unknown as CanvasImageSource;
  assert.deepEqual(dsImageSize(img), { width: 4000, height: 3000 });
  const video = { width: 320, height: 180, videoWidth: 1920, videoHeight: 1080 } as unknown as CanvasImageSource;
  assert.deepEqual(dsImageSize(video), { width: 1920, height: 1080 });
  const bitmap = { width: 1200, height: 900 } as unknown as CanvasImageSource;
  assert.deepEqual(dsImageSize(bitmap), { width: 1200, height: 900 });
  const svg = { width: { baseVal: { value: 50 } }, height: { baseVal: { value: 20 } } } as unknown as CanvasImageSource;
  assert.deepEqual(dsImageSize(svg), { width: 50, height: 20 });
});
