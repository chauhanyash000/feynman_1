# Feynman Lens

Search papers on Semantic Scholar and turn them into Feynman-style visual lecture notes.

- **exe.dev**: hosts the Next.js app and SQLite database, and provides the LLM through the default `llm` integration (no API key).
- **Trigger.dev**: runs the 3-step pipeline (Deconstructor, Storyteller, Critic) and streams progress to the UI.
- **Semantic Scholar**: the only external key.

## How the pieces connect

```
Browser -> /api/distill -> Trigger.dev task (cloud)
                              | x-ingest-secret
                              v
          https://<vm>.exe.xyz/api/internal/llm -> llm.int.exe.xyz (exe.dev gateway)
                              v
          https://<vm>.exe.xyz/api/notes/ingest -> SQLite
```

The exe.dev LLM gateway is only reachable from an attached VM, and Trigger.dev tasks run in
Trigger.dev's cloud. So each LLM call goes through `/api/internal/llm` on the VM, protected by `INGEST_SECRET`.

## Setup

1. On the exe.dev VM, clone this repo and `npm install`.
2. Make the app public so Trigger.dev can call it: `ssh exe.dev share set-public <vm>` and
   `ssh exe.dev share port <vm> 8000`.
3. Copy `.env.example` to `.env` and fill in `SEMANTIC_SCHOLAR_API_KEY`, `INGEST_SECRET`,
   `APP_PUBLIC_URL=https://<vm>.exe.xyz`.
4. In the Trigger.dev dashboard, create a project. Put its ref in `TRIGGER_PROJECT_REF` and the
   environment's secret key in `TRIGGER_SECRET_KEY`.
5. Deploy the task: `npx trigger.dev@latest login && npm run trigger:deploy`. This syncs
   `APP_PUBLIC_URL` and `INGEST_SECRET` to Trigger.dev. Use the Prod secret key (`tr_prod_...`) when deploying.
6. `npm run build && npm start` (serves on port 8000).

`npm run dev` works for UI work, but LLM calls only succeed from the VM, and Trigger.dev needs
`APP_PUBLIC_URL` to be reachable from the internet.

`/api/distill` is unauthenticated, so anyone with the URL can spend your LLM credits. Put it behind
exe.dev login or a rate limit before sharing the URL widely.
