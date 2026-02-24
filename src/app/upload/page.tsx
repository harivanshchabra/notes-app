"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createPublicSupabaseClient } from "@/lib/supabase";

export default function UploadPage() {
  const [fileName, setFileName] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleUpload = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setStatus(null);

    const formData = new FormData(event.currentTarget);
    const file = formData.get("chatFile");

    if (!(file instanceof File)) {
      setError("Please choose a file.");
      return;
    }

    if (!file.name.toLowerCase().endsWith(".txt")) {
      setError("Only .txt chat export files are supported.");
      return;
    }

    setLoading(true);

    try {
      const rawText = await file.text();
      const supabase = createPublicSupabaseClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        throw new Error("You must be logged in to upload files.");
      }

      const { data: conversation, error: insertError } = await supabase
        .from("conversations")
        .insert({ user_id: user.id, raw_text: rawText })
        .select("id")
        .single();

      if (insertError || !conversation) {
        throw new Error(insertError?.message ?? "Failed to store conversation.");
      }

      setStatus("Conversation uploaded. Running analysis...");

      const analyzeResponse = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conversationId: conversation.id, rawText }),
      });

      if (!analyzeResponse.ok) {
        const body = (await analyzeResponse.json()) as { error?: string };
        throw new Error(body.error ?? "Analysis failed");
      }

      setStatus("Analysis complete. Redirecting...");
      setTimeout(() => {
        router.push(`/conversations/${conversation.id}`);
        router.refresh();
      }, 500);
    } catch (unknownError) {
      setError(unknownError instanceof Error ? unknownError.message : "Unexpected upload error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto min-h-screen max-w-3xl space-y-6 px-6 py-10">
      <h1 className="text-3xl font-semibold">Upload conversation</h1>
      <p className="text-zinc-400">Upload a plain text chat export to generate an AI decision report.</p>

      <form onSubmit={handleUpload} className="space-y-4 rounded-lg border border-zinc-800 p-6">
        <input
          name="chatFile"
          type="file"
          accept=".txt,text/plain"
          onChange={(event) => setFileName(event.target.files?.[0]?.name ?? null)}
          className="block w-full rounded-md border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm"
        />
        {fileName && <p className="text-sm text-zinc-400">Selected: {fileName}</p>}
        {status && <p className="text-sm text-emerald-400">{status}</p>}
        {error && <p className="text-sm text-red-400">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="rounded-md bg-zinc-100 px-4 py-2 text-zinc-900 disabled:opacity-50"
        >
          {loading ? "Processing..." : "Upload and analyze"}
        </button>
      </form>
    </main>
  );
}
