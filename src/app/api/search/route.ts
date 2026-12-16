import { NextRequest, NextResponse } from "next/server";
import type { SearchMode, SearchResponse, SearchSource } from "@/lib/types";
import { SESSION_COOKIE_NAME, verifySession } from "@/lib/oauth";

interface TavilyApiResult {
  title?: string;
  url?: string;
  content?: string;
  score?: number;
}

interface TavilyApiResponse {
  query?: string;
  answer?: string;
  results?: TavilyApiResult[];
  response_time?: number;
}

function extractDomain(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function buildFollowUps(query: string, mode: SearchMode): string[] {
  const trimmed = query.trim().replace(/[?!.]+$/, "");
  if (mode === "code") {
    return [
      `${trimmed} example`,
      `${trimmed} best practices`,
      `${trimmed} common pitfalls`,
    ];
  }
  if (mode === "deep") {
    return [
      `Key studies on ${trimmed}`,
      `Pros and cons of ${trimmed}`,
      `Latest 2026 updates on ${trimmed}`,
    ];
  }
  return [
    `More details on ${trimmed}`,
    `Compare alternatives to ${trimmed}`,
    `Quick summary of ${trimmed}`,
  ];
}

export async function POST(request: NextRequest) {
  const sessionToken = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const user = verifySession(sessionToken);
  if (!user) {
    return NextResponse.json(
      { error: "Authentication required. Please sign in to search." },
      { status: 401 }
    );
  }

  const apiKey = process.env.TAVILY_API_KEY;
  if (!apiKey || apiKey === "tvly-your-api-key-here") {
    return NextResponse.json(
      {
        error:
          "Missing TAVILY_API_KEY. Add your key to .env.local and restart the dev server.",
      },
      { status: 500 }
    );
  }

  let body: { query?: string; mode?: SearchMode };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const query = typeof body.query === "string" ? body.query.trim() : "";
  const mode: SearchMode =
    body.mode === "deep" || body.mode === "code" ? body.mode : "search";

  if (!query) {
    return NextResponse.json(
      { error: "Please enter a search query." },
      { status: 400 }
    );
  }

  const startedAt = Date.now();

  const tavilyPayload =
    mode === "deep"
      ? {
          api_key: apiKey,
          query,
          search_depth: "advanced",
          include_answer: "advanced",
          max_results: 8,
          chunks_per_source: 3,
        }
      : mode === "code"
        ? {
            api_key: apiKey,
            query: `${query} documentation code example`,
            search_depth: "advanced",
            include_answer: "advanced",
            max_results: 6,
          }
        : {
            api_key: apiKey,
            query,
            search_depth: "basic",
            include_answer: "basic",
            max_results: 4,
          };

  try {
    const res = await fetch("https://api.tavily.com/search", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(tavilyPayload),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      return NextResponse.json(
        {
          error: `Tavily API error (${res.status}): ${errText || res.statusText}`,
        },
        { status: res.status }
      );
    }

    const data: TavilyApiResponse = await res.json();
    const elapsedSeconds = Number(
      (data.response_time ?? (Date.now() - startedAt) / 1000).toFixed(2)
    );

    const sources: SearchSource[] = (data.results ?? []).map((item) => {
      const url = item.url ?? "";
      return {
        title: item.title || extractDomain(url) || "Untitled source",
        url,
        domain: extractDomain(url),
        content: item.content ?? "",
        score: item.score,
      };
    });

    const response: SearchResponse = {
      query,
      mode,
      answer:
        data.answer?.trim() ||
        sources[0]?.content ||
        "No summary was returned for this query.",
      sources,
      responseTime: elapsedSeconds,
      followUpSuggestions: buildFollowUps(query, mode),
    };

    return NextResponse.json(response);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to reach Tavily API.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
