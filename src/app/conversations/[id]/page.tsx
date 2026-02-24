import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createServerSupabaseClient, type AnalysisResult } from "@/lib/supabase";

type Props = { params: { id: string } };

const sections: Array<{ key: keyof AnalysisResult; label: string }> = [
  { key: "urgent_items", label: "Urgent items" },
  { key: "possible_opportunities", label: "Possible opportunities" },
  { key: "risks", label: "Risks" },
  { key: "people_to_follow_up", label: "People to follow up" },
  { key: "recommended_actions", label: "Recommended actions" },
];

export default async function ConversationReportPage({ params }: Props) {
  const supabase = createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: conversation } = await supabase
    .from("conversations")
    .select("id, created_at")
    .eq("id", params.id)
    .eq("user_id", user.id)
    .single();

  if (!conversation) {
    notFound();
  }

  const { data: report } = await supabase
    .from("analysis_reports")
    .select("result, created_at")
    .eq("conversation_id", params.id)
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  return (
    <main className="mx-auto min-h-screen max-w-4xl space-y-6 px-6 py-10">
      <Link href="/dashboard" className="text-sm text-zinc-400 hover:text-zinc-200">
        ← Back to dashboard
      </Link>

      <header>
        <h1 className="text-3xl font-semibold">Conversation report</h1>
        <p className="text-sm text-zinc-400">
          Conversation {conversation.id.slice(0, 8)} · Uploaded {new Date(conversation.created_at).toLocaleString()}
        </p>
      </header>

      {report ? (
        <div className="space-y-4">
          {sections.map((section) => (
            <section key={section.key} className="rounded-md border border-zinc-800 p-4">
              <h2 className="text-lg font-medium">{section.label}</h2>
              {Array.isArray(report.result[section.key]) && report.result[section.key].length > 0 ? (
                <ul className="mt-2 list-disc space-y-1 pl-5 text-zinc-300">
                  {report.result[section.key].map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-zinc-500">No items identified.</p>
              )}
            </section>
          ))}
        </div>
      ) : (
        <p className="text-zinc-400">Analysis report not found yet for this conversation.</p>
      )}
    </main>
  );
}
