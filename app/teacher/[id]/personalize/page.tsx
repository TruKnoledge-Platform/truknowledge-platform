import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase-server";
import PersonalizeEditor from "./editor";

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

  return <PersonalizeEditor courseId={id} />;
}
