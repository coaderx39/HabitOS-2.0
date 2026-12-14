import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

type ChatMessage = { role: "user" | "assistant"; content: string };

export async function POST(request: NextRequest) {
  const key = process.env.OPENAI_API_KEY;
  if (!key) {
    return NextResponse.json(
      { error: "The AI provider is not configured on this deployment yet." },
      { status: 503 }
    );
  }

  try {
    const body = await request.json() as {
      messages?: ChatMessage[];
      context?: Record<string, unknown>;
    };
    const messages = Array.isArray(body.messages)
      ? body.messages.filter((m) =>
          (m.role === "user" || m.role === "assistant") &&
          typeof m.content === "string"
        ).slice(-12)
      : [];

    if (!messages.length) {
      return NextResponse.json({ error: "Add a message to get started." }, { status: 400 });
    }

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + key,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
        temperature: 0.5,
        max_tokens: 700,
        messages: [
          {
            role: "system",
            content: "You are Habit OS Companion, a calm and practical productivity assistant. Help the user make realistic plans, break work into manageable steps, reflect on routines, and learn effectively. Be encouraging without pressure, shame, exaggerated claims, or medical advice. Never invent activity statistics; use only the supplied workspace context. Keep replies concise, clear, and actionable. If the user seems overwhelmed, suggest one small next step and room for rest. Workspace context: " + JSON.stringify(body.context || {})
          },
          ...messages
        ]
      })
    });

    if (!response.ok) {
      return NextResponse.json({ error: "The AI service could not respond. Please try again later." }, { status: 502 });
    }

    const result = await response.json();
    const reply = result.choices?.[0]?.message?.content;
    if (typeof reply !== "string" || !reply.trim()) {
      return NextResponse.json({ error: "The AI service returned an empty reply." }, { status: 502 });
    }
    return NextResponse.json({ reply: reply.trim() });
  } catch {
    return NextResponse.json({ error: "The request could not be processed." }, { status: 400 });
  }
}
