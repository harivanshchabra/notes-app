import { NextResponse } from "next/server";
import OpenAI from "openai";
import { createRouteSupabaseClient, type AnalysisResult } from "@/lib/supabase";

const model = process.env.OPENAI_MODEL ?? "gpt-4o-mini";

const systemPrompt = `You analyze conversations for business decision support.
Return JSON only with this exact schema:
{
  "urgent_items": string[],
  "possible_opportunities": string[],
  "risks": string[],
  "people_to_follow_up": string[],
  "recommended_actions": string[]
}`;

export async function POST(request: Request) {
  const supabase = createRouteSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const openAiKey = process.env.OPENAI_API_KEY;
  if (!openAiKey) {
    return NextResponse.json({ error: "Missing OPENAI_API_KEY" }, { status: 500 });
  }

  try {
    const body = (await request.json()) as { conversationId?: string; rawText?: string };

    if (!body.conversationId || !body.rawText) {
      return NextResponse.json(
        { error: "conversationId and rawText are required." },
        { status: 400 },
      );
    }

    const client = new OpenAI({ apiKey: openAiKey });
    const completion = await client.chat.completions.create({
      model,
      temperature: 0.2,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: systemPrompt },
        {
          role: "user",
          content: `Analyze this conversation:\n\n${body.rawText.slice(0, 12000)}`,
        },
      ],
    });

    const content = completion.choices[0]?.message?.content;
    if (!content) {
      throw new Error("No content returned by OpenAI.");
    }

    const parsed = JSON.parse(content) as AnalysisResult;
    const normalized: AnalysisResult = {
      urgent_items: parsed.urgent_items ?? [],
      possible_opportunities: parsed.possible_opportunities ?? [],
      risks: parsed.risks ?? [],
      people_to_follow_up: parsed.people_to_follow_up ?? [],
      recommended_actions: parsed.recommended_actions ?? [],
    };

    const { error: reportError } = await supabase.from("analysis_reports").insert({
      user_id: user.id,
      conversation_id: body.conversationId,
      result: normalized,
    });

    if (reportError) {
      throw new Error(reportError.message);
    }

    return NextResponse.json(normalized);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Analysis failed." },
      { status: 500 },
    );
  }
}
