import type { LanguageClientConfig } from "monaco-languageclient/lcwrapper";
import { Uri } from "vscode";
import { strFromU8, unzip } from "fflate";

export const PyrightCommands = [
  "pyright.organizeimports",
  "pyright.restartserver",
];

const extractStdlib = async () => {
  let contents: Record<string, string> = {};
  const zip = await fetch(new URL("./python-stdlib.zip", import.meta.url).href);
  const buffer = new Uint8Array(await zip.arrayBuffer());
  return new Promise<Record<string, string>>((resolve, reject) => {
    unzip(buffer, (err, files) => {
      if (err) {
        reject(err);
      } else {
        for (const filename in files) {
          if (!filename.endsWith(".pyi")) {
            continue;
          }
          contents[filename.replace(/^(stdlib|stubs)/, "/$1")] = strFromU8(
            files[filename]
          );
        }
        resolve(contents);
      }
    });
  });
};

export async function getPythonLanguageClientConfig() {
  const pythonWorkerUrl = new URL(
    "@typefox/pyright-browser/dist/pyright.worker.js",
    import.meta.url
  ).href;
  const worker = new Worker(pythonWorkerUrl);
  worker.postMessage({
    type: "browser/boot",
    mode: "foreground",
  });

  // Language client configuration
  const languageClientConfig: LanguageClientConfig = {
    languageId: "python",
    connection: {
      options: {
        $type: "WorkerDirect",
        worker,
      },
    },
    clientOptions: {
      documentSelector: ["python"],
      workspaceFolder: {
        index: 0,
        name: "workspace",
        uri: Uri.file("/workspace"),
      },
      initializationOptions: {
        files: await extractStdlib(),
      },
    },
  };
  return languageClientConfig;
}
