import type { CSSProperties } from "react";
import { getFont } from "@/lib/fonts";
import { getPalette } from "@/lib/palettes";

export const textRoles = [
  { id: "title", name: "Title" },
  { id: "subtitle", name: "Subtitle" },
  { id: "paragraph", name: "Paragraph" },
  { id: "tab", name: "Tab text" },
] as const;

export const lookSections = [
  { id: "header", name: "Header" },
  { id: "video", name: "Video" },
  { id: "notes", name: "Notes" },
  { id: "sessions", name: "Sessions" },
  { id: "materials", name: "Materials" },
  { id: "tabs", name: "Tabs" },
] as const;

export type TextRole = (typeof textRoles)[number]["id"];
export type SectionId = (typeof lookSections)[number]["id"];
export type TextType = "normal" | "bold" | "italic";
export type BorderType = "none" | "solid" | "dashed" | "dotted";
export type FadeFrom = "top" | "bottom" | "left" | "right";

export type TextStyle = {
  font: string;
  size: number;
  type: TextType;
  color: string;
  bgMode: "none" | "solid";
  bgColor: string;
};

export type AreaStyle = {
  borderSize: number;
  borderType: BorderType;
  borderColor: string;
  bgMode: "solid" | "fade" | "none";
  bgColor: string;
  fadeColor: string;
  fadeFrom: FadeFrom;
  image: string;
  bgOpacity: number;
};

export type SectionLook = {
  useDefault: boolean;
  text: Partial<Record<TextRole, Partial<TextStyle>>>;
  area: Partial<AreaStyle>;
};

export type Appearance = {
  course: {
    text: Record<TextRole, TextStyle>;
    area: AreaStyle;
  };
  sections: Record<SectionId, SectionLook>;
};

const sizes = [12, 14, 16, 18, 20, 24, 28, 32, 36, 40];

export const textSizes = sizes;

function textStyle(size: number, color: string, font = "clean"): TextStyle {
  return { font, size, type: "normal", color, bgMode: "none", bgColor: "#E8A24A" };
}

function areaStyle(bg: string, panel: string, border: string): AreaStyle {
  return {
    borderSize: 1,
    borderType: "solid",
    borderColor: border,
    bgMode: "solid",
    bgColor: bg,
    fadeColor: panel,
    fadeFrom: "top",
    image: "",
    bgOpacity: 100,
  };
}

export function defaultAppearance(paletteId?: string | null, fontId?: string | null): Appearance {
  const palette = getPalette(paletteId);
  const font = fontId || "clean";
  const sections = {} as Record<SectionId, SectionLook>;
  for (const section of lookSections) {
    sections[section.id] = { useDefault: true, text: {}, area: {} };
  }
  return {
    course: {
      text: {
        title: textStyle(32, palette.text, font),
        subtitle: textStyle(18, palette.muted, font),
        paragraph: textStyle(16, palette.muted, font),
        tab: textStyle(14, palette.text, font),
      },
      area: areaStyle(palette.bg, palette.panel, palette.border),
    },
    sections,
  };
}

function asObject(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" ? (value as Record<string, unknown>) : {};
}

export function normalizeAppearance(
  value: unknown,
  paletteId?: string | null,
  fontId?: string | null
): Appearance {
  const base = defaultAppearance(paletteId, fontId);
  const raw = asObject(value);
  const course = asObject(raw.course);
  const courseText = asObject(course.text);
  const courseArea = asObject(course.area);
  const rawSections = asObject(raw.sections);

  for (const role of textRoles) {
    base.course.text[role.id] = {
      ...base.course.text[role.id],
      ...asObject(courseText[role.id]),
    } as TextStyle;
  }
  base.course.area = { ...base.course.area, ...courseArea } as AreaStyle;

  for (const section of lookSections) {
    const item = asObject(rawSections[section.id]);
    const text = asObject(item.text);
    const nextText = {} as SectionLook["text"];
    for (const role of textRoles) {
      const piece = asObject(text[role.id]);
      if (Object.keys(piece).length) nextText[role.id] = piece as Partial<TextStyle>;
    }
    base.sections[section.id] = {
      useDefault: item.useDefault !== false,
      text: nextText,
      area: asObject(item.area) as Partial<AreaStyle>,
    };
  }
  return base;
}

export function resolveText(look: Appearance, section: "course" | SectionId, role: TextRole): TextStyle {
  const base = look.course.text[role];
  if (section === "course") return base;
  const item = look.sections[section];
  if (!item || item.useDefault) return base;
  return { ...base, ...item.text[role] };
}

export function resolveArea(look: Appearance, section: "course" | SectionId): AreaStyle {
  const base = look.course.area;
  if (section === "course") return base;
  const item = look.sections[section];
  if (!item || item.useDefault) return base;
  return { ...base, ...item.area };
}

export function textCss(style: TextStyle): CSSProperties {
  const showBackground = style.bgMode === "solid";
  return {
    fontFamily: getFont(style.font).family,
    fontSize: style.size,
    fontWeight: style.type === "bold" ? 700 : 400,
    fontStyle: style.type === "italic" ? "italic" : "normal",
    color: style.color,
    backgroundColor: showBackground ? style.bgColor : "transparent",
    padding: showBackground ? "0.12em 0.4em" : undefined,
    borderRadius: showBackground ? 6 : undefined,
  };
}

export function areaCss(area: AreaStyle): CSSProperties {
  const opacity = area.bgOpacity ?? 100;
  const first = withAlpha(area.bgColor, opacity);
  const second = withAlpha(area.fadeColor, opacity);
  const direction = {
    top: "to bottom",
    bottom: "to top",
    left: "to right",
    right: "to left",
  }[area.fadeFrom];
  const paint =
    area.bgMode === "fade" ? `linear-gradient(${direction}, ${first}, ${second})` : "";
  const image = area.image ? `url("${area.image}")` : "";
  const backgroundImage = [paint, image].filter(Boolean).join(", ") || undefined;
  return {
    backgroundColor: area.bgMode === "none" ? "transparent" : first,
    backgroundImage,
    backgroundSize: area.image ? "cover" : undefined,
    backgroundPosition: "center",
    border:
      area.borderType === "none" || area.borderSize <= 0
        ? "none"
        : `${area.borderSize}px ${area.borderType} ${area.borderColor}`,
  };
}

function withAlpha(color: string, opacity: number) {
  const hex = /^#[0-9a-fA-F]{6}$/.test(color) ? color : "#000000";
  const alpha = Math.round((Math.min(100, Math.max(0, opacity)) / 100) * 255)
    .toString(16)
    .padStart(2, "0");
  return `${hex}${alpha}`;
}
