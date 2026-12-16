"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase-browser";

export default function PublishLights({
  courseId,
  published,
  onChange,
}: {
  courseId: string;
  published: boolean;
  onChange?: (next: boolean) => void;
}) {
  const [live, setLive] = useState(published);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setLive(published);
  }, [published]);

  async function setPublished(next: boolean) {
    if (busy || next === live) return;
    setBusy(true);
    const supabase = createClient();
    const { error } = await supabase
      .from("courses")
      .update({
        is_published: next,
        updated_at: new Date().toISOString(),
      })
      .eq("id", courseId);
    setBusy(false);
    if (error) return;
    setLive(next);
    onChange?.(next);
  }

  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 align-middle">
      <button
        type="button"
        title="Pause"
        aria-label="Pause course"
        aria-pressed={!live}
        disabled={busy}
        onClick={() => setPublished(false)}
        className={`h-3.5 w-3.5 rounded-full border-2 border-yellow-400 ${
          live ? "bg-transparent" : "bg-yellow-400 shadow-[0_0_8px_rgba(250,204,21,0.95)]"
        }`}
      />
      <button
        type="button"
        title="Live"
        aria-label="Publish course"
        aria-pressed={live}
        disabled={busy}
        onClick={() => setPublished(true)}
        className={`h-3.5 w-3.5 rounded-full border-2 border-green-500 ${
          live ? "bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.95)]" : "bg-transparent"
        }`}
      />
    </span>
  );
}
