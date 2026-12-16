import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase-server";

export default async function PersonalizePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: course } = await supabase
    .from("courses")
    .select("id, title, teacher_id")
    .eq("id", id)
    .maybeSingle();

  if (!course || course.teacher_id !== user.id) notFound();

  return (
    <main className="min-h-screen bg-[#0B1220] px-6 py-10 text-white">
      <div className="mx-auto max-w-3xl">
        <a href={`/teacher/${id}`} className="text-sm text-slate-400 hover:text-white">
          Back to course
        </a>
        <p className="mt-6 text-sm text-orange-400">Personalize</p>
        <h1 className="mt-2 text-3xl font-semibold">{course.title || "Untitled"}</h1>
        <p className="mt-4 max-w-xl text-slate-300">
          This page is for a closer look at how the course looks. The choices will go here.
        </p>
      </div>
    </main>
  );
}
