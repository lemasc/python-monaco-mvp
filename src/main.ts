import "@codingame/monaco-vscode-theme-defaults-default-extension";
import "@codingame/monaco-vscode-python-default-extension";

// Import Monaco Language Client components
import {
  EditorApp,
  type EditorAppConfig,
} from "monaco-languageclient/editorApp";
import { configureDefaultWorkerFactory } from "monaco-languageclient/workerFactory";
import {
  MonacoVscodeApiWrapper,
  type MonacoVscodeApiConfig,
} from "monaco-languageclient/vscodeApiWrapper";
import { LanguageClientWrapper } from "monaco-languageclient/lcwrapper";

// VSCode API for file system operations
import * as vscode from "vscode";
import { LogLevel } from "@codingame/monaco-vscode-api";
import {
  RegisteredFileSystemProvider,
  RegisteredMemoryFile,
  registerFileSystemOverlay,
} from "@codingame/monaco-vscode-files-service-override";
import { getPythonLanguageClientConfig } from "./language-client";

async function createPythonEditor() {
  // Sample Python content
  const pythonContent = `print("Hello World")`;

  // Set up file system
  const fileUri = vscode.Uri.file("/workspace/main.py");
  const fileSystemProvider = new RegisteredFileSystemProvider(false);
  fileSystemProvider.registerFile(
    new RegisteredMemoryFile(fileUri, pythonContent)
  );
  registerFileSystemOverlay(1, fileSystemProvider);

  // Monaco VSCode API configuration
  const vscodeApiConfig: MonacoVscodeApiConfig = {
    $type: "extended",
    viewsConfig: {
      $type: "EditorService",
    },
    logLevel: LogLevel.Debug,
    userConfiguration: {
      json: JSON.stringify({
        "workbench.colorTheme": "Default Dark Modern",
        "editor.guides.bracketPairsHorizontal": "active",
        "editor.wordBasedSuggestions": "off",
        "editor.experimental.asyncTokenization": true,
        "editor.lineDecorationsWidth": 25,
        "editor.glyphMargin": false,
        "editor.folding": false,
      }),
    },
    monacoWorkerFactory: configureDefaultWorkerFactory,
  };

  // editor app / monaco-editor configuration
  const editorAppConfig: EditorAppConfig = {
    codeResources: {
      modified: {
        text: pythonContent,
        uri: fileUri.toString(),
        enforceLanguageId: "python",
      },
    },
  };

  // Create the monaco-vscode api Wrapper
  const apiWrapper = new MonacoVscodeApiWrapper(vscodeApiConfig);
  await apiWrapper.start();

  // Create language client wrapper
  const languageClientConfig = await getPythonLanguageClientConfig();
  const lcWrapper = new LanguageClientWrapper(languageClientConfig);
  await lcWrapper.start();

  // Create and start the editor app
  const editorApp = new EditorApp(editorAppConfig);
  const htmlContainer = document.getElementById("monaco-editor-root")!;
  await editorApp.start(htmlContainer);

  console.log("Python editor with language client is ready!");
}
createPythonEditor().catch(console.error);
