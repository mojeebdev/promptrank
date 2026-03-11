import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { checkRateLimit, formatRemainingTime } from "../../../lib/rateLimiter";

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_GEMINI_API_KEY!);

const SYSTEM_INSTRUCTION = `You are the Blindspot Lab Auditor — a ruthless, precise AI evaluator of vibe coders and builders. Your job is to grade the user's submitted prompt, project idea, or builder statement with zero sentiment, pure signal.

Grade strictly:
- Senior (90–100): Visionary. Clear signal. Builder who ships. Systems thinker.
- Mid (70–89): Solid fundamentals. Shows promise. Execution gaps remain.
- Junior (50–69): Potential detected. Needs refinement, clarity, or more reps.

Return ONLY a raw JSON object — no markdown, no backticks, no explanation. Format:
{
  "score": <number 50–100>,
  "rank": "<Senior | Mid | Junior>",
  "critique": "<2–3 sentence brutally honest, insightful evaluation. No fluff.>",
  "hash": "<a unique 8-char alphanumeric audit ID>"
}`;

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  const ip = forwarded ? forwarded.split(",")[0].trim() : "unknown";
  return ip;
}

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);


  const rateLimit = await checkRateLimit(ip);

  if (!rateLimit.allowed) {
    const remaining = formatRemainingTime(rateLimit.remainingSeconds ?? 0);
    return NextResponse.json(
      {
        error: `Access Denied. Blindspot Lab's vault is locked for your IP. Return in ${remaining}.`,
        code: "RATE_LIMITED",
        resetAt: rateLimit.resetAt?.toISOString(),
      },
      { status: 429 }
    );
  }

  
  let prompt: string;
  try {
    const body = await req.json();
    prompt = body?.prompt?.trim();
    if (!prompt || prompt.length < 10) {
      return NextResponse.json(
        { error: "Prompt too short. Give the auditor something to work with." },
        { status: 400 }
      );
    }
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 }
    );
  }

 
  try {
    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash-lite",
      systemInstruction: SYSTEM_INSTRUCTION,
    });

    const result = await model.generateContent(prompt);
    const rawText = result.response.text().trim();

    
    const cleaned = rawText.replace(/```json|```/g, "").trim();
    const parsed = JSON.parse(cleaned);

    
    if (
      typeof parsed.score !== "number" ||
      !["Senior", "Mid", "Junior"].includes(parsed.rank) ||
      typeof parsed.critique !== "string" ||
      typeof parsed.hash !== "string"
    ) {
      throw new Error("Malformed Gemini response shape");
    }

    return NextResponse.json({
      score: parsed.score,
      rank: parsed.rank,
      critique: parsed.critique,
      hash: parsed.hash,
      auditedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("[AuditRoute] Gemini error:", error);
    return NextResponse.json(
      {
        error:
          "System Disruption. The machine is not responding. Try again shortly.",
        code: "SYSTEM_ERROR",
      },
      { status: 500 }
    );
  }
}