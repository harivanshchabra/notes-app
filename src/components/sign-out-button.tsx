"use client";

import { useRouter } from "next/navigation";
import { createPublicSupabaseClient } from "@/lib/supabase";

export function SignOutButton() {
  const router = useRouter();

  const handleSignOut = async () => {
    const supabase = createPublicSupabaseClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  };

  return (
    <button onClick={handleSignOut} className="rounded-md border border-zinc-700 px-3 py-1.5 text-sm">
      Sign out
    </button>
  );
}
