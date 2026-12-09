"use client";

/**
 * The style as posts, for the Theme page's board: one carousel of five
 * slides and one reel as its key scenes, each a frame laid side by side,
 * with the social rules for the theme's panel. Every frame is drawn
 * from the theme's colours and fonts and from its social rules (social.ts):
 * the frame's shape, the edge line, how text sits on a picture, how few
 * colours, how a slide is signed. So the same controls that change the site
 * change the posts. The carousel's slides are `DsSocialSlide` (social-slide.tsx),
 * the part an app draws its own carousels with; the reel's scenes are built
 * from its pieces.
 *
 * Lengths in social.ts are given at 1080 wide. A frame is its own size
 * container, so each length is drawn as a share of the frame's width
 * (`len`) and holds at whatever width the frame is shown.
 *
 * The people and copy are Ilo Odena's, the showcase's sample maker.
 */

import * as React from "react";
import { ALargeSmall, AlignCenter, AlignRight, Shapes, BatteryFull, Equal, Heart, House, MessageCircle, Repeat2, Search, Send, Signal, SquarePlay, Wifi, AlignLeft, Baseline, Captions, CircleSlash, Layers2, PenLine, Signature as SignatureIcon, Circle, Contrast, Sparkles, Square, Squircle, Type, WrapText, createLucideIcon, type LucideIcon } from "lucide-react";
import {
  DS_SOCIAL_CHOICES,
  DS_SOCIAL_EDGE_RANGE,
  DS_SOCIAL_FRAMES,
  DS_SOCIAL_REEL,
  DS_SOCIAL_WIDTH,
  type DsSocial,
  type DsSocialPlace,
  type DsSocialTypeName,
  dsSocialEdge,
} from "../social";
import { DsButton } from "../primitives/button";
import { DS_SOCIAL_PAGE_ON_PICTURE, DsSocialSlide, SocialFrame, SocialOnPicture, SocialSaid, SocialStack, dsSocialLen, dsSocialType } from "../social-slide";
import { DsNumberInput } from "../primitives/field";
import { DsScrollRow } from "../primitives/scroll-row";
import { BoardOutline } from "./board";

const MEDIA = "/parabola/preview";
const NAME = "Ilo Odena";

/** White: the platform's own buttons, over a reel. */
const ON_PICTURE = "#FFFFFF";

const len = dsSocialLen;

type Ctx = { s: DsSocial };
type TypeName = DsSocialTypeName;
type Place = DsSocialPlace;
const type = ({ s }: Ctx, name: TypeName) => dsSocialType(s, name);

/** A board's frame: rounded, with a very faint line round it, so its edge shows on a ground of its own colour. */
const FRAMED = { className: "rounded-ds-lg", over: <BoardOutline /> };

const SLIDES = 5;

/** The carousel: a title on a picture, a statement on a colour, a picture with two lines, the big statement, and what the reader takes away. */
function slide(ctx: Ctx, index: number): React.ReactNode {
  const { s } = ctx;
  const at = { social: s, index, count: SLIDES, name: NAME, ...FRAMED };
  switch (index) {
    case 0:
      return <DsSocialSlide {...at} picture={{ src: `${MEDIA}/ilo-portrait.jpg` }} headline="Creating tasteful AI in an AI-infested world" headlineSize="h2" headlineAs="sentence" />;
    case 1:
      return <DsSocialSlide {...at} ground="page" headline="The hard part isn't *what AI can do.*" />;
    case 2:
      return <DsSocialSlide {...at} picture={{ src: `${MEDIA}/ilo-lake-day.jpg` }} line={["It's knowing which decisions to hand over.", "And which ones have to stay mine."]} anchor="top" />;
    case 3:
      return <DsSocialSlide {...at} ground="ink" headline="The ones I keep are the ones people recognise me by." headlineSize="display" />;
    default:
      return <DsSocialSlide {...at} ground="accent" headline="Pick three decisions you never hand over." headlineSize="h2" line="The type. What stays empty. The one loud thing on the page." />;
  }
}

/**
 * A reel's key scenes, as if cut from one video: a picture each, and what's
 * said over it. It opens on a title, big, in the heading font, straight on
 * the picture where it's calm (the sky). After that captions, all one size
 * and one font, each in one of three places, the top line of the clear
 * area, its middle or its bottom line: the one where that picture is calm,
 * never over her face.
 */
const SCENES: { picture: string; position?: string; place: Place; title?: boolean; plain?: boolean; lines: string[] }[] = [
  { picture: "ilo-black-sand.jpg", place: "top", title: true, lines: ["The hard part isn't *what AI can do.*"] },
  { picture: "ilo-portrait.jpg", place: "bottom", lines: ["It's knowing which decisions to hand over."] },
  // Straight on the picture, with no box: the lake is calm enough to carry it.
  { picture: "ilo-lake.jpg", place: "middle", plain: true, lines: ["And which ones *have to stay mine.*"] },
  { picture: "ilo-lake-day.jpg", place: "top", lines: ["The ones I keep are the ones people recognise me by."] },
  { picture: "ilo-portrait.jpg", position: "50% 0%", place: "bottom", lines: ["Pick three you never hand over."] },
];

/**
 * The screen a reel is watched on: the latest regular iPhone's (iPhone 17,
 * 402 × 874 points), at 1080 wide. The video fills all of it, so the app
 * crops its sides.
 */
const REEL_SCREEN = { height: Math.round((874 / 402) * DS_SOCIAL_WIDTH) };

/**
 * What Instagram lays over a reel today, in white, at its own sizes: the
 * like, comment, repost and send column on the right with its counts and the
 * menu under them; the avatar in its ring, the name, Follow and the caption
 * bottom left; the progress line; and the floating tab bar, Reels picked.
 * There so a reel's own words can be seen to keep clear of all of it
 * (DS_SOCIAL_REEL). Not the style's: the platform's, the same for every theme.
 */
function ReelButtons() {
  const font = "system-ui, -apple-system, 'SF Pro Text', sans-serif";
  const icon = (size: number, strokeWidth = 2) => ({ width: len(size), height: len(size), strokeWidth });
  const shadow = "drop-shadow(0 1px 2px rgb(0 0 0 / 0.3))";
  const count = (Icon: LucideIcon, n: string) => (
    <div className="flex flex-col items-center" style={{ gap: len(10) }}>
      <Icon style={icon(78)} />
      <span style={{ fontSize: len(34), fontWeight: 600 }}>{n}</span>
    </div>
  );
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0" style={{ color: ON_PICTURE, fontFamily: font }}>
      <div className="absolute flex flex-col items-center" style={{ right: len(40), bottom: len(336), gap: len(62), filter: shadow }}>
        {count(Heart, "2,719")}
        {count(MessageCircle, "36")}
        {count(Repeat2, "136")}
        {count(Send, "505")}
        <Equal style={icon(70)} />
      </div>
      <div className="absolute flex flex-col" style={{ left: len(44), right: len(200), bottom: len(330), gap: len(34), filter: shadow }}>
        <div className="flex items-center" style={{ gap: len(26) }}>
          <span className="rounded-full" style={{ padding: len(6), background: "linear-gradient(45deg, #F9CE34, #EE2A7B 50%, #6228D7)" }}>
            <img src={`${MEDIA}/ilo-portrait.jpg`} alt="" className="block rounded-full object-cover" style={{ width: len(96), height: len(96), boxShadow: `0 0 0 ${len(4)} #000000` }} />
          </span>
          <span style={{ fontSize: len(42), fontWeight: 600 }}>iloodena</span>
          <span className="border border-white/80" style={{ fontSize: len(38), fontWeight: 600, padding: `${len(10)} ${len(26)}`, borderRadius: len(18) }}>
            Follow
          </span>
        </div>
        <span className="truncate" style={{ fontSize: len(42) }}>
          Three summers at the lake <span className="opacity-70">… more</span>
        </span>
      </div>
      <div className="absolute overflow-hidden rounded-full bg-white/30" style={{ left: len(44), right: len(44), bottom: len(268), height: len(5) }}>
        <div className="h-full bg-white" style={{ width: "8%" }} />
      </div>
      {/* The tab bar: a pill of frosted glass (the blur and saturation of `ds-frosted`, on the app's grey), Reels picked.
          Its blur needs the video straight behind it, so nothing above it here carries a filter. */}
      <div
        className="absolute flex items-center justify-between rounded-full"
        style={{
          left: len(60),
          right: len(60),
          bottom: len(60),
          height: len(160),
          padding: `0 ${len(22)}`,
          background: "rgb(70 70 70 / 0.4)",
          backdropFilter: "blur(24px) saturate(1.5)",
          WebkitBackdropFilter: "blur(24px) saturate(1.5)",
        }}
      >
        {[House, SquarePlay, Send, Search].map((Icon, i) => (
          <span key={i} className={`grid place-items-center rounded-full ${i === 1 ? "bg-white/20" : ""}`} style={{ width: len(196), height: len(120) }}>
            <Icon style={icon(66, i === 1 ? 2.75 : 2.25)} />
          </span>
        ))}
        <span className="grid place-items-center" style={{ width: len(150), height: len(120) }}>
          <img src={`${MEDIA}/ilo-portrait.jpg`} alt="" className="rounded-full object-cover" style={{ width: len(72), height: len(72) }} />
        </span>
      </div>
    </div>
  );
}

/** One scene of the reel: the picture, and its title or caption at its place, aligned as the style aligns, clear of the app's own buttons. */
function scene(ctx: Ctx, index: number): React.ReactNode {
  const { picture, position, place, title, plain, lines } = SCENES[index];
  // The 9:16 video fills the screen's height, so the app crops its sides; its safe areas grow with it.
  const fill = REEL_SCREEN.height / DS_SOCIAL_REEL.height;
  const crop = (DS_SOCIAL_WIDTH * fill - DS_SOCIAL_WIDTH) / 2;
  const safe = {
    top: Math.round(DS_SOCIAL_REEL.top * fill),
    bottom: Math.round(DS_SOCIAL_REEL.bottom * fill),
    // The buttons run down the right of the lower half only: text above them is centred on the whole screen.
    right: place === "bottom" ? Math.round(DS_SOCIAL_REEL.right * fill - crop) : undefined,
  };
  return (
    <ReelPhone>
      <SocialFrame social={ctx.s} height={REEL_SCREEN.height} picture={`${MEDIA}/${picture}`} position={position} dim safe={safe} anchor={place} over={<ReelButtons />}>
        <SocialStack social={ctx.s}>
          {lines.map((line) =>
            // A title, or a line said over a calm picture: in the mixed style straight on the picture, the heading font
            // in the page colour, no box, no shadow. In any other style it's set as that style sets everything.
            title || plain ? (
              ctx.s.text === "mixed" ? (
                <span key={line} className="block max-w-[82%]" style={{ ...type(ctx, "h1"), color: DS_SOCIAL_PAGE_ON_PICTURE }}>
                  <SocialSaid text={line} picture two={ctx.s.tone === "two"} />
                </span>
              ) : (
                <SocialOnPicture key={line} social={ctx.s} as="h1">
                  {line.replace(/\*/g, "")}
                </SocialOnPicture>
              )
            ) : (
              <SocialOnPicture key={line} social={ctx.s} as="caption">
                {line}
              </SocialOnPicture>
            ),
          )}
        </SocialStack>
      </SocialFrame>
    </ReelPhone>
  );
}

function ReelPhone({ children }: { children: React.ReactNode }) {
  const font = "system-ui, -apple-system, 'SF Pro Text', sans-serif";
  return (
    <div
      className="relative overflow-hidden bg-black text-white"
      style={{ containerType: "inline-size", aspectRatio: `${DS_SOCIAL_WIDTH} / ${REEL_SCREEN.height}`, borderRadius: `${(140 / DS_SOCIAL_WIDTH) * 100}% / ${(140 / REEL_SCREEN.height) * 100}%` }}
    >
      {children}
      {/* The status bar, over the top of the video. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between"
        style={{ height: len(160), padding: `0 ${len(96)}`, fontFamily: font, fontSize: len(46), fontWeight: 600, filter: "drop-shadow(0 1px 2px rgb(0 0 0 / 0.3))" }}
      >
        <span>9:41</span>
        <span className="flex items-center" style={{ gap: len(16) }}>
          <Signal style={{ width: len(46), height: len(46), strokeWidth: 3 }} />
          <Wifi style={{ width: len(46), height: len(46), strokeWidth: 3 }} />
          <BatteryFull style={{ width: len(62), height: len(62), strokeWidth: 2 }} />
        </span>
      </div>
      <BoardOutline />
    </div>
  );
}

/** The carousel's slides and the reel's scenes, each a frame of its own for a board to lay side by side. */
export function socialFrames(social: DsSocial): { slides: React.ReactNode[]; scenes: React.ReactNode[]; slideHeight: number } {
  const ctx: Ctx = { s: social };
  return {
    slides: Array.from({ length: SLIDES }, (_, i) => slide(ctx, i)),
    scenes: SCENES.map((_, i) => scene(ctx, i)),
    slideHeight: DS_SOCIAL_FRAMES[social.frame],
  };
}

/** A frame of a given shape, drawn as an icon: 3:4, 1:1 or 4:3. */
const shape = (name: string, w: number, h: number) =>
  createLucideIcon(name, [["rect", { x: `${(24 - w) / 2}`, y: `${(24 - h) / 2}`, width: `${w}`, height: `${h}`, rx: "2", key: "frame" }]]);
/** A frame with its edge line inside it, close to the edge or far in. */
const edge = (name: string, inset: number) =>
  createLucideIcon(name, [
    ["rect", { x: "3", y: "3", width: "18", height: "18", rx: "2", key: "frame" }],
    ["rect", { x: `${3 + inset}`, y: `${3 + inset}`, width: `${18 - inset * 2}`, height: `${18 - inset * 2}`, rx: "0.5", strokeDasharray: "2 2", key: "edge" }],
  ]);
/** Each choice's icon, by option (social.ts holds the choices, the panel the pictures). */
const ICONS: Record<(typeof DS_SOCIAL_CHOICES)[number]["key"], Record<string, LucideIcon>> = {
  frame: { "3:4": shape("Frame34", 13.5, 18), "1:1": shape("Frame11", 16, 16), "4:3": shape("Frame43", 18, 13.5) },
  edge: { tight: edge("EdgeTight", 2), regular: edge("EdgeRegular", 3.5), wide: edge("EdgeWide", 5.5), custom: Sparkles },
  text: { mixed: Shapes, boxed: Captions, wrapped: WrapText, plain: Type, shadow: Layers2 },
  corners: { square: Square, rounded: Squircle },
  fonts: { two: ALargeSmall, one: Baseline },
  tone: { mono: Circle, two: Contrast },
  align: { left: AlignLeft, centre: AlignCenter, right: AlignRight },
  signature: { none: CircleSlash, ends: PenLine, every: SignatureIcon },
};

/** The social rules (social.ts), for a section of the theme's panel: each choice as a row of buttons. */
export function SocialSettings({ social: s, onChange }: { social: DsSocial; onChange: (next: DsSocial) => void }) {
  return (
    <>
      {DS_SOCIAL_CHOICES.map((choice) => (
        // The panel's light pills (as Colour's Classic, Neutral…), an icon each, no fill at rest and a soft one when
        // picked. One line: where they fit they share its whole width; where they don't (Text on pictures), they keep
        // their own width and the row scrolls sideways.
        <div key={choice.key} className="flex flex-col gap-ds-4">
          <span className="text-p text-ds-fg">{choice.label}</span>
          <DsScrollRow role="group" aria-label={choice.label} className="-mx-2 min-w-0 px-2">
            {(choice.options as readonly { id: string; label: string; says: string }[]).map((o) => (
              <DsButton
                key={o.id}
                size="small"
                variant="text"
                className="shrink-0 grow px-2"
                iconLeft={ICONS[choice.key][o.id]}
                pressed={s[choice.key] === o.id}
                title={o.says.replace("{edge}", String(s.edgeSize))}
                onClick={() =>
                  onChange({
                    ...s,
                    [choice.key]: o.id,
                    // Custom starts where the edge was, so nothing moves until the number does.
                    ...(choice.key === "edge" && o.id === "custom" && s.edge !== "custom" ? { edgeSize: dsSocialEdge(s) } : {}),
                  })
                }
              >
                {o.label}
              </DsButton>
            ))}
          </DsScrollRow>
          {choice.key === "edge" && s.edge === "custom" && (
            <div className="flex items-center gap-ds-8">
              <DsNumberInput
                aria-label="Edge in px"
                className="w-24"
                min={DS_SOCIAL_EDGE_RANGE.min}
                max={DS_SOCIAL_EDGE_RANGE.max}
                value={s.edgeSize}
                onValueChange={(edgeSize) => onChange({ ...s, edgeSize })}
              />
              <span className="text-small text-ds-fg-muted">px at 1080 wide</span>
            </div>
          )}
        </div>
      ))}
    </>
  );
}
