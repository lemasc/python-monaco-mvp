import type { UserConfig } from "vite";
import importMetaUrlPlugin from "@codingame/esbuild-import-meta-url-plugin";

export default {
  optimizeDeps: {
    include: [
      "vscode-textmate",
      "vscode-oniguruma",
      "@vscode/vscode-languagedetection",
    ],
    esbuildOptions: {
      plugins: [importMetaUrlPlugin],
    },
  },
  worker: {
    format: "es",
  },
} satisfies UserConfig;
