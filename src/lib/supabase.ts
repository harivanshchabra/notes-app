import { cookies } from "next/headers";
import {
  createRouteHandlerClient,
  createServerComponentClient,
} from "@supabase/auth-helpers-nextjs";
import { createClient } from "@supabase/supabase-js";

export type AnalysisResult = {
  urgent_items: string[];
  possible_opportunities: string[];
  risks: string[];
  people_to_follow_up: string[];
  recommended_actions: string[];
};

export type Conversation = {
  id: string;
  user_id: string;
  created_at: string;
  raw_text: string;
};

export type AnalysisReport = {
  id: string;
  conversation_id: string;
  user_id: string;
  created_at: string;
  result: AnalysisResult;
};

export const createServerSupabaseClient = () =>
  createServerComponentClient({ cookies });

export const createRouteSupabaseClient = () => createRouteHandlerClient({ cookies });

export const createPublicSupabaseClient = () => {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY");
  }

  return createClient(supabaseUrl, supabaseAnonKey);
};
