# ThatSearch v2

A minimalist, fast, open-source search engine with **Search**, **Deep**, and **Code** modes.

**Search powered by [Tavily](https://tavily.com)**

---

## Early Access

The hosted version at **[search.moin26.dev](https://search.moin26.dev)** is currently in **Early Access** via the **m26 Account** waitlist. The full source code is open source and ready to self-host.

---

## Features

- **Three Search Modes**
  - **Search** — Fast, concise answers with top web sources (`basic` search depth, 4 sources).
  - **Deep** — In-depth research with expanded context (`advanced` search depth, 8 sources, 3 chunks per source).
  - **Code** — Developer-focused queries targeting documentation and code examples (`advanced` search depth, 6 sources).
- **Direct Web Retrieval** — Uses Tavily's Search API for live web retrieval and built-in answers with no external LLM APIs required.
- **Follow-up Suggestions** — Context-aware follow-up queries tailored to the active search mode.
- **OAuth 2.0 + PKCE Authentication** — Integrated with Clerk OAuth 2.0 (`m26 Account`) and signed HTTP-only session cookies.

---

## Tech Stack

- **Framework:** [Next.js 15](https://nextjs.org/) (App Router) & [React 19](https://react.dev/)
- **Language:** [TypeScript](https://www.typescriptlang.org/)
- **Styling:** [Tailwind CSS v4](https://tailwindcss.com/) & [Lucide Icons](https://lucide.dev/)
- **Search Engine:** [Tavily Search API](https://tavily.com/) — direct web retrieval and built-in answers (no external LLM APIs such as OpenAI, Groq, or Gemini)
- **Authentication:** [Clerk](https://clerk.com/) OAuth 2.0 (PKCE) integrated with the central **m26 Account** system (`clerk.moin26.dev`)

---

## Local Setup

### Prerequisites

- Node.js 20+
- A [Tavily API key](https://app.tavily.com/home)
- Clerk OAuth 2.0 application credentials

### 1. Clone the repository

```bash
git clone https://github.com/MOINtwentysix/ThatSearch-v2.git
cd ThatSearch-v2
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Copy `.env.local.example` to `.env.local` and fill in your values:

```bash
cp .env.local.example .env.local
```

| Variable | Description |
| --- | --- |
| `TAVILY_API_KEY` | Your Tavily Search API key from [app.tavily.com/home](https://app.tavily.com/home). |
| `OAUTH_CLIENT_ID` | Clerk OAuth 2.0 application client ID (m26 Account). |
| `OAUTH_CLIENT_SECRET` | Clerk OAuth 2.0 application client secret. |
| `SESSION_SECRET` | Long random string used to HMAC-sign the HTTP-only session cookie (`thatsearch_session`). |

> **Note:** OAuth endpoints (`https://clerk.moin26.dev/oauth/authorize`, `/oauth/token`, and `/oauth/userinfo`) are configured in `src/lib/oauth.ts`, and the redirect URI is automatically derived as `<origin>/api/auth/callback`. If you are self-hosting with your own Clerk instance, update `OAUTH_URLS` in `src/lib/oauth.ts` accordingly.

### 4. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Scripts

- `npm run dev` — Start the Next.js development server
- `npm run build` — Build the production bundle
- `npm run start` — Start the production server
- `npm run lint` — Run ESLint
