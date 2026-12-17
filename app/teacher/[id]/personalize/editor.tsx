"use client";

import { Fragment, useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { createClient } from "@/lib/supabase-browser";
import { fonts } from "@/lib/fonts";
import {
  areaCss,
  defaultAppearance,
  lookSections,
  normalizeAppearance,
  resolveArea,
  resolveText,
  textCss,
  textRoles,
  textSizes,
  type Appearance,
  type AreaStyle,
  type SectionId,
  type TextRole,
  type TextStyle,
} from "@/lib/appearance";

type Session = {
  id: string;
  title: string;
  order_index: number;
  body: string | null;
  thumbnail_url: string | null;
};

const templateNames: Record<string, string> = {
  classic_linear: "Classic Linear",
  card_grid: "Card Grid",
  modular_chapters: "Modular Chapters",
  focused_path: "Focused Path",
};

export default function PersonalizeEditor({ courseId }: { courseId: string }) {
  const supabase = createClient();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [template, setTemplate] = useState("classic_linear");
  const [thumbnail, setThumbnail] = useState("");
  const [sessions, setSessions] = useState<Session[]>([]);
  const [look, setLook] = useState<Appearance>(defaultAppearance());
  const [open, setOpen] = useState("");
  const [focus, setFocus] = useState<{ section: string; role?: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [help, setHelp] = useState(false);

  useEffect(() => {
    async function load() {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      const { data: course, error: courseError } = await supabase
        .from("courses")
        .select("title, description, template, palette, font, thumbnail_url, teacher_id, appearance")
        .eq("id", courseId)
        .maybeSingle();

      if (courseError || !course || !user || course.teacher_id !== user.id) {
        setError(
          courseError?.message?.includes("appearance")
            ? "The appearance column is missing. Add it in Supabase, then reload."
            : courseError?.message || "This course could not be opened."
        );
        setLoading(false);
        return;
      }

      setTitle(course.title || "Untitled");
      setDescription(course.description || "");
      setTemplate(course.template || "classic_linear");
      setThumbnail(course.thumbnail_url || "");
      setLook(normalizeAppearance(course.appearance, course.palette, course.font));

      const { data: rows } = await supabase
        .from("sessions")
        .select("id, title, order_index, body, thumbnail_url")
        .eq("course_id", courseId)
        .order("order_index", { ascending: true });
      setSessions(rows || []);
      setLoading(false);
    }
    load();
  }, [courseId]);

  function pick(section: string, role?: string) {
    if (section === "course" && !role) {
      setOpen("page");
      setFocus({ section: "course" });
      return;
    }
    setOpen(section);
    setFocus({ section, role });
    if (section === "course") return;
    setLook((current) => {
      const id = section as SectionId;
      const item = current.sections[id];
      if (!item?.useDefault) return current;
      return {
        ...current,
        sections: {
          ...current.sections,
          [id]: {
            useDefault: false,
            text: { ...current.course.text },
            area: { ...current.course.area },
          },
        },
      };
    });
  }

  useEffect(() => {
    if (!focus) return;
    const id = focus.section === "course" && !focus.role ? "look-page" : `look-${focus.section}`;
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [focus]);

  function setCourseText(role: TextRole, next: TextStyle) {
    setLook((current) => ({
      ...current,
      course: { ...current.course, text: { ...current.course.text, [role]: next } },
    }));
  }

  function setCourseArea(next: AreaStyle) {
    setLook((current) => ({ ...current, course: { ...current.course, area: next } }));
  }

  function setSection(id: SectionId, next: Appearance["sections"][SectionId]) {
    setLook((current) => ({
      ...current,
      sections: { ...current.sections, [id]: next },
    }));
  }

  async function uploadImage(file: File, key: string) {
    setUploading(key);
    setError("");
    const safe = file.name.replace(/[^a-zA-Z0-9.\-]/g, "_");
    const path = `appearance/${courseId}/${Date.now()}-${safe}`;
    const { error: uploadError } = await supabase.storage.from("course-files").upload(path, file);
    setUploading("");
    if (uploadError) {
      setError(uploadError.message);
      return "";
    }
    return supabase.storage.from("course-files").getPublicUrl(path).data.publicUrl;
  }

  async function save() {
    setSaving(true);
    setError("");
    setMessage("");
    const { error: saveError } = await supabase
      .from("courses")
      .update({ appearance: look, updated_at: new Date().toISOString() })
      .eq("id", courseId);
    setSaving(false);
    if (saveError) {
      setError(saveError.message);
      return;
    }
    setMessage("Saved. The Web App uses this look.");
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#0B1220] px-6 py-10 text-white">Loading...</main>
    );
  }

  return (
    <main className="min-h-screen bg-[#0B1220] px-6 py-8 text-white">
      <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-2">
        <section className="lg:pr-2">
          <a href={`/teacher/${courseId}`} className="text-sm text-slate-400 hover:text-white">
            Back to course
          </a>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm text-orange-400">Personalize</p>
              <h1 className="text-2xl font-semibold">{title}</h1>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setHelp(true)}
                className="rounded-lg border border-orange-500 px-4 py-2 text-sm font-medium text-orange-400 hover:bg-orange-500/10"
              >
                HOW TO CUSTOMIZE
              </button>
              <button
                type="button"
                onClick={save}
                disabled={saving}
                className="rounded-lg bg-orange-500 px-4 py-2 text-sm font-medium hover:bg-orange-600 disabled:opacity-60"
              >
                {saving ? "Saving..." : "Save"}
              </button>
            </div>
          </div>
          {message && <p className="mt-3 text-sm text-orange-400">{message}</p>}
          {error && <p className="mt-3 text-sm text-red-400">{error}</p>}

          <div className="mt-6 space-y-3">
            <Block
              id="course"
              title="Course default"
              open={open === "course"}
              onToggle={() => setOpen(open === "course" ? "" : "course")}
            >
              {textRoles.map((role) => (
                <TextFields
                  key={role.id}
                  anchor={`look-course-${role.id}`}
                  active={focus?.section === "course" && focus.role === role.id}
                  label={role.name}
                  value={look.course.text[role.id]}
                  onChange={(next) => setCourseText(role.id, next)}
                />
              ))}
            </Block>

            {lookSections.map((section) => {
              const item = look.sections[section.id];
              return (
                <Fragment key={section.id}>
                <Block
                  id={section.id}
                  title={section.name}
                  open={open === section.id}
                  onToggle={() => setOpen(open === section.id ? "" : section.id)}
                >
                  <label className="flex items-center gap-2 text-sm text-slate-300">
                    <input
                      type="checkbox"
                      checked={item.useDefault}
                      onChange={(event) =>
                        setSection(section.id, {
                          ...item,
                          useDefault: event.target.checked,
                          text: event.target.checked ? {} : { ...look.course.text },
                          area: event.target.checked ? {} : { ...look.course.area },
                        })
                      }
                    />
                    Use the course default
                  </label>
                  {!item.useDefault && (
                    <>
                      {textRoles.map((role) => (
                        <TextFields
                          key={role.id}
                          anchor={`look-${section.id}-${role.id}`}
                          active={focus?.section === section.id && focus.role === role.id}
                          label={role.name}
                          value={resolveText(look, section.id, role.id)}
                          onChange={(next) =>
                            setSection(section.id, {
                              ...item,
                              text: { ...item.text, [role.id]: next },
                            })
                          }
                        />
                      ))}
                      <div id={`look-${section.id}-area`}>
                      <AreaFields
                        value={resolveArea(look, section.id)}
                        uploading={uploading === section.id}
                        onChange={(next) => setSection(section.id, { ...item, area: next })}
                        onImage={async (file) => {
                          const url = await uploadImage(file, section.id);
                          if (url) {
                            setSection(section.id, {
                              ...look.sections[section.id],
                              area: { ...resolveArea(look, section.id), image: url },
                            });
                          }
                        }}
                        onClearImage={() =>
                          setSection(section.id, {
                            ...item,
                            area: { ...resolveArea(look, section.id), image: "" },
                          })
                        }
                      />
                      </div>
                    </>
                  )}
                </Block>
                {section.id === "header" && (
                  <Block
                    id="page"
                    title="Behind Video, Notes, and Sessions"
                    open={open === "page"}
                    onToggle={() => setOpen(open === "page" ? "" : "page")}
                  >
                    <p className="text-sm text-slate-400">
                      This is the page color those areas sit on. It also shows inside them until you turn off Use the course default and set a different fill.
                    </p>
                    <AreaFields
                      value={look.course.area}
                      uploading={uploading === "course"}
                      onChange={setCourseArea}
                      onImage={async (file) => {
                        const url = await uploadImage(file, "course");
                        if (url) setCourseArea({ ...look.course.area, image: url });
                      }}
                      onClearImage={() => setCourseArea({ ...look.course.area, image: "" })}
                    />
                  </Block>
                )}
                </Fragment>
              );
            })}
          </div>
        </section>

        <section className="lg:sticky lg:top-8 lg:max-h-[calc(100vh-4rem)] lg:self-start lg:overflow-y-auto">
          <p className="mb-4 text-xl font-medium leading-snug text-orange-500">
            Click the space around Video, Notes, and Sessions to open its background on the left.
          </p>
          <CoursePreview
            title={title}
            description={description}
            template={template}
            thumbnail={thumbnail}
            sessions={sessions}
            look={look}
            focus={focus}
            onPick={pick}
          />
        </section>
      </div>
      {help && <HowTo onClose={() => setHelp(false)} />}
    </main>
  );
}

function HowTo({ onClose }: { onClose: () => void }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4"
      onClick={onClose}
    >
      <div
        className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-700 bg-[#111827] p-6"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <h2 className="text-xl font-semibold">How to customize</h2>
          <button type="button" onClick={onClose} className="text-sm text-slate-400 hover:text-white">
            Close
          </button>
        </div>
        <ol className="mt-4 list-decimal space-y-3 pl-5 text-sm leading-6 text-slate-300">
          <li>Click a part of the course on the right. Its controls open on the left.</li>
          <li>
            <span className="text-white">Behind Video, Notes, and Sessions</span> is under Header.
            That is the page color those boxes sit on. Set Fill, then the color and Transparency.
          </li>
          <li>
            <span className="text-white">Course default</span> sets the text used everywhere until
            you change one section.
          </li>
          <li>
            Click Video, Notes, Sessions, Materials, Tabs, or the title. Use the course default
            turns off, so that section can have its own look.
          </li>
          <li>
            In a section, set font, size, type, and text color. Scroll down for the border and the
            background. Fill can be one color, a fade, or no color.
          </li>
          <li>Each color picker keeps your last 7 colors. Click a square to use it again.</li>
          <li>Click Save. The Web App uses this look.</li>
        </ol>
      </div>
    </div>
  );
}

function Block({
  id,
  title,
  open,
  onToggle,
  children,
}: {
  id: string;
  title: string;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  return (
    <div id={`look-${id}`} className="scroll-mt-4 rounded-2xl border border-slate-800 bg-[#111827]">
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center justify-between px-4 py-3 text-left font-medium"
      >
        {title}
        <span className="text-slate-500">{open ? "-" : "+"}</span>
      </button>
      {open && <div className="space-y-4 border-t border-slate-800 px-4 py-4">{children}</div>}
    </div>
  );
}

function TextFields({
  label,
  value,
  onChange,
  anchor,
  active,
}: {
  label: string;
  value: TextStyle;
  onChange: (next: TextStyle) => void;
  anchor?: string;
  active?: boolean;
}) {
  return (
    <div id={anchor} className={active ? "rounded-lg ring-1 ring-orange-400" : undefined}>
      <p className="text-sm text-slate-200">{label}</p>
      <div className="mt-2 grid grid-cols-2 gap-2">
        <Field label="Font">
          <select
            value={value.font}
            onChange={(event) => onChange({ ...value, font: event.target.value })}
            className="w-full rounded-lg border border-slate-700 bg-[#0B1220] px-2 py-2 text-sm"
          >
            {Object.values(fonts).map((font) => (
              <option key={font.id} value={font.id}>
                {font.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Size">
          <select
            value={value.size}
            onChange={(event) => onChange({ ...value, size: Number(event.target.value) })}
            className="w-full rounded-lg border border-slate-700 bg-[#0B1220] px-2 py-2 text-sm"
          >
            {textSizes.map((size) => (
              <option key={size} value={size}>
                {size}px
              </option>
            ))}
          </select>
        </Field>
        <Field label="Type">
          <select
            value={value.type}
            onChange={(event) =>
              onChange({ ...value, type: event.target.value as TextStyle["type"] })
            }
            className="w-full rounded-lg border border-slate-700 bg-[#0B1220] px-2 py-2 text-sm"
          >
            <option value="normal">Normal</option>
            <option value="bold">Bold</option>
            <option value="italic">Italics</option>
          </select>
        </Field>
        <Field label="Color">
          <ColorInput
            value={value.color}
            onChange={(color) => onChange({ ...value, color })}
          />
        </Field>
      </div>
    </div>
  );
}

function AreaFields({
  value,
  uploading,
  onChange,
  onImage,
  onClearImage,
}: {
  value: AreaStyle;
  uploading: boolean;
  onChange: (next: AreaStyle) => void;
  onImage: (file: File) => void;
  onClearImage: () => void;
}) {
  return (
    <div className="space-y-3">
      <p className="text-sm text-slate-200">Text area border</p>
      <div className="grid grid-cols-3 gap-2">
        <Field label="Size">
          <select
            value={value.borderSize}
            onChange={(event) => onChange({ ...value, borderSize: Number(event.target.value) })}
            className="w-full rounded-lg border border-slate-700 bg-[#0B1220] px-2 py-2 text-sm"
          >
            {[0, 1, 2, 3, 4, 6, 8].map((size) => (
              <option key={size} value={size}>
                {size}px
              </option>
            ))}
          </select>
        </Field>
        <Field label="Type">
          <select
            value={value.borderType}
            onChange={(event) =>
              onChange({ ...value, borderType: event.target.value as AreaStyle["borderType"] })
            }
            className="w-full rounded-lg border border-slate-700 bg-[#0B1220] px-2 py-2 text-sm"
          >
            <option value="none">None</option>
            <option value="solid">Solid</option>
            <option value="dashed">Dashed</option>
            <option value="dotted">Dotted</option>
          </select>
        </Field>
        <Field label="Color">
          <ColorInput
            value={value.borderColor}
            onChange={(borderColor) => onChange({ ...value, borderColor })}
          />
        </Field>
      </div>

      <p className="text-sm text-slate-200">Background</p>
      <Field label="Fill">
        <select
          value={value.bgMode}
          onChange={(event) =>
            onChange({ ...value, bgMode: event.target.value as AreaStyle["bgMode"] })
          }
          className="w-full rounded-lg border border-slate-700 bg-[#0B1220] px-2 py-2 text-sm"
        >
          <option value="none">No color</option>
          <option value="solid">One color</option>
          <option value="fade">Fade two colors</option>
        </select>
      </Field>
      {value.bgMode !== "none" && (
        <div className="grid grid-cols-2 items-end gap-3">
          <Field label={value.bgMode === "fade" ? "First color" : "Color"}>
            <ColorInput
              value={value.bgColor}
              onChange={(bgColor) => onChange({ ...value, bgColor })}
            />
          </Field>
          <Field label={`Transparency ${100 - (value.bgOpacity ?? 100)}%`}>
            <input
              type="range"
              min={0}
              max={100}
              value={100 - (value.bgOpacity ?? 100)}
              onChange={(event) =>
                onChange({ ...value, bgOpacity: 100 - Number(event.target.value) })
              }
              className="w-full accent-orange-500"
            />
          </Field>
          {value.bgMode === "fade" && (
            <Field label="Second color">
              <ColorInput
                value={value.fadeColor}
                onChange={(fadeColor) => onChange({ ...value, fadeColor })}
              />
            </Field>
          )}
        </div>
      )}
      {value.bgMode === "fade" && (
        <Field label="Fade from">
          <select
            value={value.fadeFrom}
            onChange={(event) =>
              onChange({ ...value, fadeFrom: event.target.value as AreaStyle["fadeFrom"] })
            }
            className="w-full rounded-lg border border-slate-700 bg-[#0B1220] px-2 py-2 text-sm"
          >
            <option value="top">Top</option>
            <option value="bottom">Bottom</option>
            <option value="left">Left</option>
            <option value="right">Right</option>
          </select>
        </Field>
      )}
      <Field label="Change background image">
        <input
          type="file"
          accept="image/*"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) onImage(file);
          }}
          className="w-full text-sm text-slate-300"
        />
      </Field>
      {uploading && <p className="text-xs text-orange-400">Uploading...</p>}
      {value.image && (
        <button type="button" onClick={onClearImage} className="text-xs text-slate-400 hover:text-white">
          Remove image
        </button>
      )}
    </div>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block text-xs text-slate-400">
      {label}
      <div className="mt-1">{children}</div>
    </label>
  );
}

function CoursePreview({
  title,
  description,
  template,
  thumbnail,
  sessions,
  look,
  focus,
  onPick,
}: {
  title: string;
  description: string;
  template: string;
  thumbnail: string;
  sessions: Session[];
  look: Appearance;
  focus: { section: string; role?: string } | null;
  onPick: (section: string, role?: string) => void;
}) {
  const page = resolveArea(look, "course");
  const header = resolveArea(look, "header");
  const video = resolveArea(look, "video");
  const notes = resolveArea(look, "notes");
  const sessionArea = resolveArea(look, "sessions");
  const materials = resolveArea(look, "materials");
  const tabs = resolveArea(look, "tabs");
  const shown = template === "focused_path" ? sessions.slice(0, 1) : sessions;
  const note = sessions.find((session) => session.body)?.body || "";

  return (
    <Hot section="course" focus={focus} onPick={onPick} className="overflow-hidden rounded-2xl" style={areaCss(page)}>
      <Hot section="header" focus={focus} onPick={onPick} className="p-5" style={areaCss(header)}>
        {(header.image || thumbnail) && (
          <img
            src={header.image || thumbnail}
            alt=""
            className="mb-4 aspect-video w-full rounded-xl object-cover"
          />
        )}
        <Hot section="header" role="subtitle" focus={focus} onPick={onPick}>
          <p style={textCss(resolveText(look, "header", "subtitle"))}>
            {templateNames[template] || "Course"}
          </p>
        </Hot>
        <Hot section="header" role="title" focus={focus} onPick={onPick} className="mt-1">
          <h2 style={textCss(resolveText(look, "header", "title"))}>{title}</h2>
        </Hot>
        <Hot section="header" role="paragraph" focus={focus} onPick={onPick} className="mt-3">
          <p style={textCss(resolveText(look, "header", "paragraph"))}>
            {description || "No description yet."}
          </p>
        </Hot>
      </Hot>

      <Hot section="video" focus={focus} onPick={onPick} className="m-4 flex aspect-video items-center justify-center rounded-xl" style={areaCss(video)}>
        <Hot section="video" role="subtitle" focus={focus} onPick={onPick}>
          <p style={textCss(resolveText(look, "video", "subtitle"))}>
            {sessions[0]?.title || "Video"}
          </p>
        </Hot>
      </Hot>

      <Hot section="notes" focus={focus} onPick={onPick} className="mx-4 rounded-xl p-4" style={areaCss(notes)}>
        <Hot section="notes" role="tab" focus={focus} onPick={onPick}>
          <p style={textCss(resolveText(look, "notes", "tab"))}>Notes</p>
        </Hot>
        <Hot section="notes" role="paragraph" focus={focus} onPick={onPick} className="mt-2">
          <p className="whitespace-pre-wrap" style={textCss(resolveText(look, "notes", "paragraph"))}>
            {note || "Session notes appear here."}
          </p>
        </Hot>
      </Hot>

      <Hot section="sessions" focus={focus} onPick={onPick} className="m-4 rounded-xl p-4" style={areaCss(sessionArea)}>
        <Hot section="sessions" role="tab" focus={focus} onPick={onPick}>
          <p style={textCss(resolveText(look, "sessions", "tab"))}>
            {template === "modular_chapters" ? "Chapter" : "Sessions"}
          </p>
        </Hot>
        <div className={template === "card_grid" ? "mt-3 grid grid-cols-2 gap-2" : "mt-3 space-y-2"}>
          {shown.map((session) => (
            <Hot
              key={session.id}
              section="sessions"
              role="subtitle"
              focus={focus}
              onPick={onPick}
              className="rounded-lg p-3"
              style={areaCss(sessionArea)}
            >
              {session.thumbnail_url && (
                <img src={session.thumbnail_url} alt="" className="mb-2 aspect-video w-full rounded object-cover" />
              )}
              <p style={textCss(resolveText(look, "sessions", "subtitle"))}>
                {session.order_index}. {session.title}
              </p>
            </Hot>
          ))}
          {!shown.length && (
            <Hot section="sessions" role="paragraph" focus={focus} onPick={onPick}>
              <p style={textCss(resolveText(look, "sessions", "paragraph"))}>No sessions yet.</p>
            </Hot>
          )}
        </div>
      </Hot>

      <div className="m-4 grid grid-cols-2 gap-2">
        <Hot section="tabs" role="tab" focus={focus} onPick={onPick} className="rounded-xl p-3" style={areaCss(tabs)}>
          <p style={textCss(resolveText(look, "tabs", "tab"))}>Session materials</p>
        </Hot>
        <Hot section="materials" role="tab" focus={focus} onPick={onPick} className="rounded-xl p-3" style={areaCss(materials)}>
          <p style={textCss(resolveText(look, "materials", "tab"))}>Extra</p>
        </Hot>
      </div>
    </Hot>
  );
}

function Hot({
  section,
  role,
  focus,
  onPick,
  className,
  style,
  children,
}: {
  section: string;
  role?: string;
  focus: { section: string; role?: string } | null;
  onPick: (section: string, role?: string) => void;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  const selected = focus?.section === section && (focus.role || "") === (role || "");
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={(event) => {
        event.stopPropagation();
        onPick(section, role);
      }}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          event.stopPropagation();
          onPick(section, role);
        }
      }}
      className={`${className || ""} cursor-pointer ${
        selected ? "outline outline-2 outline-orange-400" : "hover:outline hover:outline-1 hover:outline-orange-400/80"
      }`}
      style={style}
    >
      {children}
    </div>
  );
}

function ColorInput({ value, onChange }: { value: string; onChange: (color: string) => void }) {
  const recent = useRecentColors();
  const slots = Array.from({ length: 7 }, (_, index) => recent[index] || "");
  return (
    <div>
      <input
        type="color"
        value={toColor(value)}
        onChange={(event) => onChange(event.target.value)}
        onBlur={(event) => rememberColor(event.target.value)}
        className="h-10 w-full rounded-lg border border-slate-700 bg-[#0B1220]"
      />
      <div className="mt-1 grid grid-cols-7 gap-1">
        {slots.map((color, index) => (
          <button
            key={index}
            type="button"
            disabled={!color}
            aria-label={color ? `Use ${color}` : "Empty color"}
            onClick={() => {
              if (!color) return;
              onChange(color);
              rememberColor(color);
            }}
            className="h-5 rounded border border-slate-600 disabled:cursor-default"
            style={{ backgroundColor: color || "#0B1220" }}
          />
        ))}
      </div>
    </div>
  );
}

const recentColorKey = "tk-recent-colors";
let recentColors: string[] = [];
const recentListeners = new Set<() => void>();

function readRecentColors() {
  if (typeof window === "undefined") return recentColors;
  try {
    const saved = JSON.parse(window.localStorage.getItem(recentColorKey) || "[]");
    recentColors = Array.isArray(saved)
      ? saved.filter((color) => /^#[0-9a-fA-F]{6}$/.test(color)).slice(0, 7)
      : [];
  } catch {
    recentColors = [];
  }
  return recentColors;
}

function rememberColor(color: string) {
  if (!/^#[0-9a-fA-F]{6}$/.test(color)) return;
  const next = [color, ...readRecentColors().filter((item) => item.toLowerCase() !== color.toLowerCase())].slice(0, 7);
  recentColors = next;
  window.localStorage.setItem(recentColorKey, JSON.stringify(next));
  recentListeners.forEach((listener) => listener());
}

function useRecentColors() {
  const [colors, setColors] = useState<string[]>([]);
  useEffect(() => {
    setColors(readRecentColors());
    const update = () => setColors([...recentColors]);
    recentListeners.add(update);
    return () => {
      recentListeners.delete(update);
    };
  }, []);
  return colors;
}

function toColor(value: string) {
  return /^#[0-9a-fA-F]{6}$/.test(value) ? value : "#000000";
}
