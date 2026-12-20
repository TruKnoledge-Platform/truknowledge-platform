export const fonts = {
  clean: {
    id: "clean",
    name: "Clean",
    sample: "People teaching people",
    family: "var(--font-sans), ui-sans-serif, system-ui, sans-serif",
  },
  classic: {
    id: "classic",
    name: "Classic",
    sample: "People teaching people",
    family: "var(--font-classic), Georgia, \"Times New Roman\", serif",
  },
  book: {
    id: "book",
    name: "Book",
    sample: "People teaching people",
    family: "var(--font-book), Georgia, serif",
  },
  modern: {
    id: "modern",
    name: "Modern",
    sample: "People teaching people",
    family: "var(--font-modern), ui-sans-serif, sans-serif",
  },
  human: {
    id: "human",
    name: "Human",
    sample: "People teaching people",
    family: "var(--font-human), ui-sans-serif, sans-serif",
  },
  inter: {
    id: "inter",
    name: "Inter",
    sample: "People teaching people",
    family: "var(--font-inter), ui-sans-serif, system-ui, sans-serif",
  },
  roboto: {
    id: "roboto",
    name: "Roboto",
    sample: "People teaching people",
    family: "var(--font-roboto), ui-sans-serif, system-ui, sans-serif",
  },
  open: {
    id: "open",
    name: "Open Sans",
    sample: "People teaching people",
    family: "var(--font-open), ui-sans-serif, system-ui, sans-serif",
  },
  poppins: {
    id: "poppins",
    name: "Poppins",
    sample: "People teaching people",
    family: "var(--font-poppins), ui-sans-serif, system-ui, sans-serif",
  },
  sourceSans: {
    id: "sourceSans",
    name: "Source Sans",
    sample: "People teaching people",
    family: "var(--font-source-sans), ui-sans-serif, system-ui, sans-serif",
  },
  lexend: {
    id: "lexend",
    name: "Lexend",
    sample: "People teaching people",
    family: "var(--font-lexend), ui-sans-serif, system-ui, sans-serif",
  },
  atkinson: {
    id: "atkinson",
    name: "Atkinson",
    sample: "People teaching people",
    family: "var(--font-atkinson), ui-sans-serif, system-ui, sans-serif",
  },
  merriweather: {
    id: "merriweather",
    name: "Merriweather",
    sample: "People teaching people",
    family: "var(--font-merriweather), Georgia, serif",
  },
  sourceSerif: {
    id: "sourceSerif",
    name: "Source Serif",
    sample: "People teaching people",
    family: "var(--font-source-serif), Georgia, serif",
  },
  lora: {
    id: "lora",
    name: "Lora",
    sample: "People teaching people",
    family: "var(--font-lora), Georgia, serif",
  },
} as const;

export type FontId = keyof typeof fonts;

export function getFont(id?: string | null) {
  if (id && id in fonts) return fonts[id as FontId];
  return fonts.clean;
}
