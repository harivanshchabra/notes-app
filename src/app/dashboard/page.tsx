import Link from "next/link";
import { redirect } from "next/navigation";
import { SignOutButton } from "@/components/sign-out-button";
import { createServerSupabaseClient } from "@/lib/supabase";

export default async function DashboardPage() {
  const supabase = createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: conversations, error } = await supabase
    .from("conversations")
    .select("id, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return (
    <main className="mx-auto min-h-screen max-w-4xl space-y-6 px-6 py-10">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold">Dashboard</h1>
          <p className="text-zinc-400">Your uploaded conversations and reports.</p>
        </div>
        <SignOutButton />
      </header>

      <Link href="/upload" className="inline-block rounded-md bg-zinc-100 px-4 py-2 text-zinc-900">
        Upload new conversation
      </Link>

      {error && <p className="text-red-400">Failed to load conversations: {error.message}</p>}

      <section className="space-y-3">
        {conversations && conversations.length > 0 ? (
          conversations.map((conversation) => (
            <Link
              key={conversation.id}
              href={`/conversations/${conversation.id}`}
              className="block rounded-md border border-zinc-800 p-4 hover:border-zinc-700"
            >
              <p className="font-medium">Conversation {conversation.id.slice(0, 8)}</p>
              <p className="text-sm text-zinc-400">
                Uploaded {new Date(conversation.created_at).toLocaleString()}
              </p>
            </Link>
          ))
        ) : (
          <p className="text-zinc-400">No conversations uploaded yet.</p>
        )}
      </section>
    </main>
  );
}
