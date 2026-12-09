"use client";

/**
 * One slide of a carousel, drawn by the theme's Social rules (social.ts): the
 * frame's shape, the edge line, how text sits on a picture (a box, bands
 * with rounded joins, straight on it, with a shadow), two-tone emphasis, the
 * corners, the fonts, the alignment and the signature. Any picture and any
 * words: the Theme board's carousel is drawn from it, and so is an app's.
 *
 * Lengths in social.ts are given at 1080 wide. A frame is its own size
 * container, so each length is drawn as a share of the frame's width
 * (`dsSocialLen`) and holds at whatever width the frame is shown.
 *
 * The layout (which size, how each block is set, where the words sit,
 * whether it's signed) is `dsSocialSlidePlan`, shared with the canvas
 * (`dsSocialSlideCanvas`), so a PNG says what the page shows.
 */

import * as React from "react";
import {
  DS_DEFAULT_SOCIAL,
  DS_SOCIAL_GAP,
  DS_SOCIAL_TYPE,
  DS_SOCIAL_WIDTH,
  type DsSocial,
  type DsSocialGround,
  type DsSocialPlace,
  type DsSocialSet,
  type DsSocialTypeName,
  dsSocialEdge,
  dsSocialSlidePlan,
} from "./social";
import { useDsThemeLibrary } from "./provider";
import { dsActiveTheme } from "./theme";

/** What a slide is drawn on: a colour of the theme's, and the colour its text takes there. */
export type DsSocialGroundColours = { bg: string; fg: string };
export const DS_SOCIAL_GROUNDS: Record<DsSocialGround, DsSocialGroundColours> = {
  page: { bg: "var(--ds-bg)", fg: "var(--ds-fg)" },
  ink: { bg: "var(--ds-fg)", fg: "var(--ds-bg)" },
  accent: { bg: "var(--ds-button)", fg: "var(--ds-on-button)" },
};

/** White: what a picture frame's text falls back to. */
const ON_PICTURE = "#FFFFFF";
/**
 * Text straight on a picture: the light one of the theme's pair, so it reads. In the light mode the page colour
 * (paper on a paper theme), in the dark the text colour (Primary). Set on every frame.
 */
export const DS_SOCIAL_PAGE_ON_PICTURE = "var(--ds-on-picture)";
const ON_PICTURE_VARS = "[--ds-on-picture:var(--ds-bg)] dark:[--ds-on-picture:var(--ds-fg)]";
/**
 * Emphasis (two-tone): a word or a line said louder, in Text secondary. On a colour, as it is; straight on a
 * picture, kept light enough to read (its lightness lifted, its hue held).
 */
const EMPHASIS = "var(--ds-fg-muted)";
const EMPHASIS_ON_PICTURE = "oklch(from var(--ds-fg-muted) max(l, 0.82) c h)";

/** How a frame's content lines up across it, by the style's alignment. */
const ACROSS = { left: "items-start text-left", centre: "items-center text-center", right: "items-end text-right" } as const;
const ITEMS = { left: "items-start", centre: "items-center", right: "items-end" } as const;

/** A length given at 1080 wide, as a share of the frame's width. */
export const dsSocialLen = (n: number) => `${Math.round((n / DS_SOCIAL_WIDTH) * 100000) / 1000}cqw`;
const len = dsSocialLen;
/** The shadow under text straight on a picture, when the style gives it one. */
export const DS_SOCIAL_SHADOW = `0 ${len(4.5)} ${len(4.5)} rgb(0 0 0 / 0.4), 0 0 ${len(2)} rgb(0 0 0 / 0.4)`;
const SHADOW = DS_SOCIAL_SHADOW;

/** A type size of the style's, as CSS: its size, line height, font and weight. */
export function dsSocialType(s: DsSocial, name: DsSocialTypeName): React.CSSProperties {
  const t = DS_SOCIAL_TYPE[name];
  const heading = t.heading && s.fonts === "two";
  return {
    fontSize: len(t.size),
    lineHeight: t.leading,
    fontFamily: heading ? "var(--ds-family-heading)" : "var(--ds-family-body)",
    fontWeight: heading ? "var(--ds-weight-h1)" : "var(--ds-weight-p)",
    letterSpacing: 0,
    textWrap: "balance",
  };
}

/** A line with its emphasised part, written `plain *loud*`: the starred part in Text secondary (two-tone only). */
export function SocialSaid({ text, picture, two }: { text: string; picture?: boolean; two: boolean }) {
  if (!two) return <>{text.replace(/\*/g, "")}</>;
  const parts = text.split(/\*([^*]+)\*/);
  return (
    <>
      {parts.map((part, i) =>
        i % 2 ? (
          <span key={i} style={{ color: picture ? EMPHASIS_ON_PICTURE : EMPHASIS }}>
            {part}
          </span>
        ) : (
          part
        ),
      )}
    </>
  );
}

/** A slide: its shape, its ground (a colour, or a picture), and its content held inside the edge line. */
export function SocialFrame({
  social: s,
  height,
  ground,
  picture,
  alt = "",
  position,
  dim,
  safe,
  anchor = "top",
  foot,
  over,
  className,
  slot,
  children,
}: {
  social: DsSocial;
  /** The frame's height at 1080 wide. */
  height: number;
  ground?: DsSocialGroundColours;
  picture?: string;
  alt?: string;
  /** Which part of the picture shows (CSS object-position). */
  position?: string;
  /** Darken the picture a little, so text reads on it (a reel). */
  dim?: boolean;
  /** Room kept clear at the top, the bottom and the right, at 1080 wide (a reel's safe areas). */
  safe?: { top: number; bottom: number; right?: number };
  /** Drawn over everything: what the app puts on top of the post (a reel's buttons, a board's outline). */
  over?: React.ReactNode;
  /** Where the content sits between the edge lines. */
  anchor?: DsSocialPlace;
  /** What sits on the bottom edge line, under the content (the signature). */
  foot?: React.ReactNode;
  className?: string;
  /** The frame's `data-slot`. */
  slot?: string;
  children: React.ReactNode;
}) {
  const edge = dsSocialEdge(s);
  const inset = { top: len(Math.max(edge, safe?.top ?? 0)), right: len(Math.max(edge, safe?.right ?? 0)), bottom: len(Math.max(edge, safe?.bottom ?? 0)), left: len(edge) };
  const across = ACROSS[s.align];
  return (
    <div
      data-slot={slot}
      className={`relative overflow-hidden ${ON_PICTURE_VARS} ${className ?? ""}`}
      style={{ containerType: "inline-size", aspectRatio: `${DS_SOCIAL_WIDTH} / ${height}`, background: ground?.bg ?? "#000000", color: ground?.fg ?? ON_PICTURE }}
    >
      {picture && <img src={picture} alt={alt} draggable={false} className="absolute inset-0 size-full object-cover" style={{ objectPosition: position }} />}
      {dim && <div className="absolute inset-0" style={{ background: "rgb(0 0 0 / 0.2)" }} />}
      <div className={`absolute flex flex-col ${across}`} style={inset}>
        <div className={`flex min-h-0 w-full flex-1 flex-col ${across} ${anchor === "bottom" ? "justify-end" : anchor === "middle" ? "justify-center" : "justify-start"}`}>{children}</div>
        {foot}
      </div>
      {over}
    </div>
  );
}

/**
 * A text box as wide as its words. A box around wrapped text is otherwise as
 * wide as the room it had, with empty box after the longest line; this
 * measures the lines and sets the box to the longest.
 */
function Hug({ dep, style, children }: { dep: string; style: React.CSSProperties; children: React.ReactNode }) {
  const box = React.useRef<HTMLSpanElement>(null);
  const words = React.useRef<HTMLSpanElement>(null);
  React.useLayoutEffect(() => {
    const b = box.current;
    const w = words.current;
    if (!b || !w) return;
    let live = true;
    const fit = () => {
      if (!live) return;
      b.style.width = "";
      const lines = [...w.getClientRects()];
      const outer = b.getBoundingClientRect();
      if (!lines.length || !outer.width) return;
      // Measured sizes are scaled when the page is zoomed; the box's own width isn't.
      const scale = b.offsetWidth / outer.width;
      const longest = Math.max(...lines.map((r) => r.right)) - Math.min(...lines.map((r) => r.left));
      const css = getComputedStyle(b);
      b.style.width = `${Math.ceil(longest * scale + parseFloat(css.paddingLeft) + parseFloat(css.paddingRight)) + 1}px`;
    };
    fit();
    document.fonts?.ready.then(fit);
    // The frame can change width (a narrower window): fit again.
    const observer = new ResizeObserver(fit);
    if (b.parentElement) observer.observe(b.parentElement);
    return () => {
      live = false;
      observer.disconnect();
    };
  }, [dep, children]);
  return (
    <span ref={box} className="block w-fit max-w-[82%]" style={style}>
      <span ref={words}>{children}</span>
    </span>
  );
}

/**
 * Text with a band behind each line, as wide as that line, the bands joined
 * into one shape. With rounded corners the shape is rounded everywhere,
 * where a short line meets a long one too: the bands are drawn once more
 * under the words, blurred and sharpened again, which rounds every corner.
 */
function Wrapped({ s, as, children }: { s: DsSocial; as: DsSocialTypeName; children: React.ReactNode }) {
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const el = React.useRef<HTMLSpanElement>(null);
  // The rounding is worked out in px, from the text's own size as drawn.
  const [size, setSize] = React.useState(0);
  React.useLayoutEffect(() => {
    const node = el.current;
    if (!node) return;
    const measure = () => setSize(parseFloat(getComputedStyle(node).fontSize) || 0);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  const rounded = s.corners === "rounded";
  // Each line's band: its words, with room either side, cut and repeated a line at a time.
  const band: React.CSSProperties = { padding: `0.24em ${len(DS_SOCIAL_GAP)}`, boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" };
  return (
    <span ref={el} className="grid max-w-[82%]" style={dsSocialType(s, as)}>
      {rounded && size > 0 && (
        <svg aria-hidden width="0" height="0" className="absolute">
          <filter id={id} x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
            <feGaussianBlur in="SourceGraphic" stdDeviation={size * 0.14} />
            <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -10" />
          </filter>
        </svg>
      )}
      <span aria-hidden className="col-start-1 row-start-1" style={{ filter: rounded && size > 0 ? `url(#${id})` : undefined }}>
        <span style={{ ...band, background: "var(--ds-bg)", color: "transparent" }}>{children}</span>
      </span>
      <span className="relative col-start-1 row-start-1">
        <span style={{ ...band, color: "var(--ds-fg)" }}>{children}</span>
      </span>
    </span>
  );
}

/**
 * Text on a picture, set as `set` says: in a box, wrapped a line at a time, or straight on it with or without a
 * shadow. Without `set`, as the style sets a sentence (Mixed boxes it).
 */
export function SocialOnPicture({ social: s, as, set, children }: { social: DsSocial; as: DsSocialTypeName; set?: DsSocialSet; children: React.ReactNode }) {
  const how = set ?? (s.text === "boxed" || s.text === "mixed" ? "box" : s.text === "wrapped" ? "bands" : s.text);
  if (how === "box") {
    return (
      <Hug
        dep={`${as} ${s.fonts} ${dsSocialEdge(s)} ${s.frame} ${s.align} ${s.tone}`}
        style={{ ...dsSocialType(s, as), background: "var(--ds-bg)", color: "var(--ds-fg)", padding: len(DS_SOCIAL_GAP), borderRadius: s.corners === "rounded" ? len(DS_SOCIAL_GAP) : 0 }}
      >
        {children}
      </Hug>
    );
  }
  if (how === "bands") {
    return (
      <Wrapped s={s} as={as}>
        {children}
      </Wrapped>
    );
  }
  return (
    <span className="block max-w-[82%]" style={{ ...dsSocialType(s, as), color: DS_SOCIAL_PAGE_ON_PICTURE, textShadow: how === "shadow" ? SHADOW : undefined }}>
      {children}
    </span>
  );
}

/** The name on the bottom edge line. */
export function SocialSignature({ social: s, name, picture }: { social: DsSocial; name: string; picture?: boolean }) {
  return (
    <span
      className="block shrink-0"
      style={{ ...dsSocialType(s, "small"), color: picture ? DS_SOCIAL_PAGE_ON_PICTURE : undefined, paddingTop: len(DS_SOCIAL_GAP), textShadow: picture && s.text === "shadow" ? SHADOW : undefined }}
    >
      {name}
    </span>
  );
}

/** A stack of things at one anchor, 18px apart (at 1080 wide). */
export function SocialStack({ social: s, children }: { social: DsSocial; children: React.ReactNode }) {
  return (
    <div className={`flex w-full flex-col ${ITEMS[s.align]}`} style={{ gap: len(DS_SOCIAL_GAP) }}>
      {children}
    </div>
  );
}

/** A slide's picture: its address, what it shows (alt text), and the point kept in view when it's cropped (0–1 across and down; the middle unless said). */
export type DsSocialPicture = { src: string; alt?: string; focal?: { x: number; y: number } };

export type DsSocialSlideProps = {
  /** The style's social rules; the provider's theme in use when left out, else Parabola's own. */
  social?: DsSocial;
  /** The picture under the words. Without one the slide is drawn on `ground`. */
  picture?: DsSocialPicture;
  /** The colour a slide without a picture is drawn on: the page colour unless said. */
  ground?: DsSocialGround;
  /** The headline, written `plain *loud*` for two-tone. */
  headline?: string;
  /** What's said under the headline: one line, or several, each its own box on a picture. */
  line?: string | string[];
  /** The headline's size: h1 on a colour, h2 on a picture, unless said. */
  headlineSize?: "display" | "h1" | "h2";
  /** On a picture, under Mixed, a title sits straight on it (the default) and a sentence in a box. */
  headlineAs?: "title" | "sentence";
  /** Where the words sit: on a picture at the bottom; on a colour at the top, or the middle when the style centres. */
  anchor?: DsSocialPlace;
  /** Its place in the carousel, from 0, and how many slides there are: the style signs the first and last, every one, or none. */
  index: number;
  count: number;
  /** What the slide is signed with (the maker's or the site's name). */
  name?: string;
  /** Drawn over the slide (a board's outline). */
  over?: React.ReactNode;
  className?: string;
};

/** The point kept in view, as CSS object-position. */
export const dsSocialFocal = (focal?: { x: number; y: number }) => (focal ? `${focal.x * 100}% ${focal.y * 100}%` : undefined);

/**
 * One carousel slide by the theme's Social rules: any picture, any words. Shown at any width; the rules hold as
 * shares of it. Inside the theme's scope, so its colours and fonts are the theme's.
 */
export function DsSocialSlide({ social, picture, ground = "page", headline, line, headlineSize, headlineAs, anchor, index, count, name, over, className }: DsSocialSlideProps) {
  const { themeLibrary } = useDsThemeLibrary();
  const s = social ?? (themeLibrary ? dsActiveTheme(themeLibrary).theme.social : DS_DEFAULT_SOCIAL);
  const plan = dsSocialSlidePlan(s, { picture: Boolean(picture), headline, line, headlineSize, headlineAs, anchor, index, count });
  const two = s.tone === "two";
  return (
    <SocialFrame
      social={s}
      height={plan.height}
      ground={picture ? undefined : DS_SOCIAL_GROUNDS[ground]}
      picture={picture?.src}
      alt={picture?.alt}
      position={dsSocialFocal(picture?.focal)}
      anchor={plan.anchor}
      foot={plan.signed && name ? <SocialSignature social={s} name={name} picture={Boolean(picture)} /> : undefined}
      over={over}
      className={className}
      slot="ds-social-slide"
    >
      <SocialStack social={s}>
        {plan.blocks.map((block, i) =>
          block.set === "colour" ? (
            <span key={i} className="block" style={dsSocialType(s, block.type)}>
              <SocialSaid text={block.text} two={two} />
            </span>
          ) : (
            <SocialOnPicture key={i} social={s} as={block.type} set={block.set}>
              <SocialSaid text={block.text} picture={block.set === "plain" || block.set === "shadow"} two={two} />
            </SocialOnPicture>
          ),
        )}
      </SocialStack>
    </SocialFrame>
  );
}
