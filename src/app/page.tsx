import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-4xl flex-col items-center justify-center gap-6 px-6 text-center">
      <h1 className="text-4xl font-semibold tracking-tight">Inbox Decision Assistant</h1>
      <p className="max-w-2xl text-zinc-300">
        Upload your chat export and get a structured AI report with urgent items,
        opportunities, risks, follow-ups, and recommended actions.
      </p>
      <div className="flex gap-3">
        <Link href="/login" className="rounded-md bg-zinc-100 px-4 py-2 text-zinc-900">
          Log in
        </Link>
        <Link href="/upload" className="rounded-md border border-zinc-700 px-4 py-2">
          Upload conversation
        </Link>
      </div>
    </main>
  );
}
