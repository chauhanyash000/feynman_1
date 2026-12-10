import { defineConfig } from "@trigger.dev/sdk";
import { syncEnvVars } from "@trigger.dev/build/extensions/core";

export default defineConfig({
  // Set TRIGGER_PROJECT_REF in .env (looks like proj_xxxxxxxx), from the Trigger.dev dashboard.
  project: process.env.TRIGGER_PROJECT_REF ?? "",
  dirs: ["./src/trigger"],
  runtime: "node",
  maxDuration: 600,
  build: {
    extensions: [
      // Copies these from .env into the Trigger.dev environment at deploy time.
      syncEnvVars(async () =>
        Object.entries({
          APP_PUBLIC_URL: process.env.APP_PUBLIC_URL,
          INGEST_SECRET: process.env.INGEST_SECRET,
        })
          .filter((e): e is [string, string] => Boolean(e[1]))
          .map(([name, value]) => ({ name, value }))
      ),
    ],
  },
});
