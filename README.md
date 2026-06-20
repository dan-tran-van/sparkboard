# Sparkboard

A beginner-friendly hardware idea companion — turn rough product ideas into concept sketches, block diagrams, component lists, assumptions, and next steps.

**Repository:** [github.com/dan-tran-van/sparkboard](https://github.com/dan-tran-van/sparkboard)

## What it does

- Chat about hardware, electronics, and maker projects in plain language
- Stream structured answers with titled sections and bullet points
- Show embedded block-diagram concept previews (React Flow) inline in the chat
- Expand previews fullscreen for diagrams, components, assumptions, and next steps
- Persist conversation history locally in the browser (IndexedDB)

Sparkboard is a brainstorming companion, not professional CAD, PCB layout, or production engineering software.

## Privacy and API keys

Sparkboard is **frontend-only**:

- OpenAI requests are sent **directly from your browser** to the OpenAI API
- Your API key is stored in **`sessionStorage`** only (`sparkboard:openai-api-key`) for the current tab session
- Keys are **not** sent to a Sparkboard backend and are **not** stored in IndexedDB
- You bring your own OpenAI API key

## Tech stack

| Layer | Tools |
| --- | --- |
| Framework | [Next.js 16](https://nextjs.org), [React 19](https://react.dev) |
| Styling | [Tailwind CSS v4](https://tailwindcss.com), [shadcn/ui](https://ui.shadcn.com) |
| Diagrams | [@xyflow/react](https://reactflow.dev), [dagre](https://github.com/dagrejs/dagre) |
| AI parsing | [Zod](https://zod.dev), [partial-zod](https://www.npmjs.com/package/partial-zod) (streaming JSON) |
| Storage | [idb](https://github.com/jakearchibald/idb) (IndexedDB) |
| Icons | [@phosphor-icons/react](https://phosphoricons.com) |
| Model | `gpt-4o-mini` (see `lib/ai/openai-client.ts`) |

The `shadcn` npm package is required for `@import "shadcn/tailwind.css"` in `app/globals.css`.

## Getting started

### Prerequisites

- Node.js 20+
- An [OpenAI API key](https://platform.openai.com/api-keys)

### Install and run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000), enter your API key, and start chatting.

### Other scripts

```bash
npm run build   # production build
npm run start   # serve production build
npm run lint    # ESLint
```

## How to use

1. **Connect your key** — On first visit, paste your OpenAI API key. Use “Change API key” in the header to swap keys later.
2. **Describe an idea** — Try a starter prompt or type something like “I want to design a desk lamp that changes color with temperature.”
3. **Read the answer** — Sparkboard streams a structured response with sections as it generates.
4. **Explore the preview** — When your message warrants a concept sketch, an embedded diagram appears below the answer. Click **Expand** for the full concept board.
5. **Manage conversations** — Open the sidebar (list icon) to switch, create, or delete conversations.

### When previews appear

Design previews are shown for concrete hardware product requests (e.g. “design”, “sketch”, “I want to build…”). Off-topic messages, greetings, and pure definition questions get text-only answers — no diagram.

## Architecture

```
app/page.tsx
  └── ApiKeyProvider          sessionStorage API key
        └── AppShell          header, sidebar, chat shell
              └── ChatPanel   streaming chat + persistence
```

**AI pipeline**

1. Browser `fetch` → OpenAI Chat Completions (SSE, `response_format: json_object`)
2. `partial-zod` `streamParse` → progressive UI while JSON arrives
3. Final Zod validation → structured answer + optional design
4. `sanitize-ai-response` → strips design for off-topic messages (client safeguard alongside hardened prompts)

**Storage**

- Conversations, messages, and per-message design snapshots → IndexedDB database `sparkboard`
- Each assistant message stores its own design snapshot; older previews do not change when the concept evolves

## Project structure

```
app/                    Next.js App Router entry, globals, layout
components/
  app/                  API key gate, shell, sidebar, GitHub link
  chat/                 Chat panel, messages, input, answer cards
  design/               Block diagrams, previews, expanded dialog
  ui/                   shadcn/ui primitives
hooks/                  useOrientation, useContainerSize
lib/
  ai/                   Prompts, OpenAI client, streaming, parsing, sanitization
  diagram/              dagre layout, hardware-design → React Flow
  db/                   IndexedDB repository
types/                  design, ai, chat, conversation types
```

## Diagram layout

- **Embedded (compact):** top-to-bottom layout, tight spacing, no edge labels, fixed height
- **Expanded:** smart TB/LR direction based on topology, dynamic edge routing (four-way handles), tuned spacing in `lib/diagram/layout-flow.ts`

## Deployment

There are no custom API routes today — the app runs as a standard Next.js frontend. Deploy to any platform that supports Next.js, for example:

- [Vercel](https://vercel.com)
- Netlify, Cloudflare Pages, or a Node host via `npm run build && npm run start`

No server-side secrets are required for the core app. Each user still enters their own OpenAI key in the browser after deploy.

## Disclaimer

Sparkboard produces **concept sketches for learning and exploration**. Outputs are not production-ready, safety-certified, or manufacturing-ready. Always validate designs, electrical limits, and safety requirements before building real hardware.

## License

See the repository for license terms.
