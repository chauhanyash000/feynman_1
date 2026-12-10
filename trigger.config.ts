import { defineConfig } from "@trigger.dev/sdk";
import { pythonExtension } from "@trigger.dev/python/extension";

export default defineConfig({
  project: "YOUR_TRIGGER_PROJECT_REF",
  runtime: "node",
  build: {
    extensions: [
      pythonExtension({
        scripts: ["./python/**/*.py"],
        requirementsFile: "./requirements.txt",
        devPythonBinaryPath: ".venv/bin/python",
      }),
    ],
  },
});