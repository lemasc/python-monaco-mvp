# Monaco Editor MVP

A browser-based code editor demonstrating Monaco Editor with Language Server Protocol (LSP) support for Python. This project showcases how to run the Pyright language server entirely in the browser using Web Workers, providing full type checking and autocomplete capabilities without any backend services.

## Features

- **Monaco Editor with VSCode API compatibility** - Full VSCode editing experience in the browser
- **Browser-based Python LSP** - Pyright language server running entirely client-side via Web Workers
- **In-memory virtual file system** - Files exist only in browser memory using VSCode's file system abstraction
- **Full type checking and autocomplete** - Complete Python language support with stdlib type stubs
- **No backend required** - Everything runs in the browser

## Architecture Overview

The application consists of three main layers:

```
┌─────────────────────────────────────────────────────────┐
│                    Monaco Editor UI                     │
│              (VSCode-compatible editor)                 │
└────────────────────┬────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────┐
│           Language Client (LSP Client)                  │
│         Manages LSP communication protocol              │
└────────────────────┬────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────┐
│      Pyright Language Server (Web Worker)               │
│    Type checking, autocomplete, diagnostics             │
└─────────────────────────────────────────────────────────┘
```

**Data Flow:**

1. User types in Monaco Editor
2. Editor notifies Language Client of document changes
3. Language Client forwards changes to Pyright worker via LSP
4. Pyright analyzes code and returns diagnostics/completions
5. Language Client updates Monaco Editor with results

## Core Components

### Editor Integration (`src/main.ts`)

The main entry point that orchestrates all components:

- **MonacoVscodeApiWrapper** - Initializes Monaco with VSCode API compatibility

  - Configures editor theme and settings via `userConfiguration`
  - Sets up worker factory for syntax highlighting and language features
  - Enables VSCode-compatible file system operations

- **Virtual File System** - In-memory file storage

  - Uses `RegisteredFileSystemProvider` to manage virtual files
  - Default workspace at `/workspace/main.py`
  - Files registered via `RegisteredMemoryFile` before editor access

- **EditorApp** - Monaco editor instance management
  - Configures code resources and language enforcement
  - Renders editor into DOM container
  - Handles editor lifecycle

### Language Server (`src/language-client.ts`)

Manages the Pyright language server running in a Web Worker:

- **Worker Initialization** - Boots Pyright in browser environment

  - Loads `@typefox/pyright-browser` worker bundle
  - Sends boot message with foreground mode
  - Establishes direct worker connection (`$type: "WorkerDirect"`)

- **Python Stdlib Extraction** - Loads type stubs for autocomplete

  - Extracts `python-stdlib.zip` containing `.pyi` type stub files
  - Unpacks stubs using `fflate` library
  - Passes type stubs to Pyright via `initializationOptions.files`

- **LSP Client Configuration** - Connects editor to language server
  - Document selector for Python files
  - Workspace folder set to `/workspace`
  - Bidirectional LSP message handling

### Build Configuration (`vite.config.ts`)

Vite configuration optimized for Web Workers and Monaco:

- **Worker Format** - Uses ES module format for Web Workers (`worker.format: "es"`)
- **Import Meta URL Plugin** - Enables `import.meta.url` resolution for worker loading
- **Dependency Pre-bundling** - Optimizes critical dependencies:
  - `vscode-textmate` - Syntax highlighting engine
  - `vscode-oniguruma` - Regex engine for TextMate grammars
  - `@vscode/vscode-languagedetection` - Auto language detection

## Key Dependencies

| Package                                                            | Purpose                                            |
| ------------------------------------------------------------------ | -------------------------------------------------- |
| `monaco-editor` (aliased to `@codingame/monaco-vscode-editor-api`) | VSCode-compatible Monaco Editor API                |
| `monaco-languageclient`                                            | LSP client implementation for Monaco               |
| `@typefox/pyright-browser`                                         | Browser-compatible Pyright language server         |
| `@codingame/monaco-vscode-python-default-extension`                | Python language support and syntax highlighting    |
| `fflate`                                                           | Fast compression library for extracting type stubs |
| `vscode-textmate`                                                  | TextMate grammar engine for syntax highlighting    |
| `vscode-oniguruma`                                                 | Oniguruma regex engine (used by TextMate)          |

## Project Structure

```
monaco-mvp/
├── src/
│   ├── main.ts              # Main entry point - editor and file system setup
│   ├── language-client.ts   # Pyright LSP configuration and worker setup
│   └── python-stdlib.zip    # Python type stubs for autocomplete
├── public/                  # Static assets
├── index.html               # HTML entry point with editor container
├── vite.config.ts           # Vite build configuration
├── tsconfig.json            # TypeScript configuration
└── package.json             # Dependencies and scripts
```

## How It Works

### Initialization Flow

1. **File System Setup** (`src/main.ts:31-36`)

   - Create virtual file URI: `/workspace/main.py`
   - Register file system provider with in-memory files
   - Overlay custom file system on Monaco's default FS

2. **VSCode API Initialization** (`src/main.ts:71-72`)

   - Create `MonacoVscodeApiWrapper` with configuration
   - Start VSCode services (themes, keybindings, editor service)
   - Configure editor settings (theme, bracket guides, etc.)

3. **Language Server Connection** (`src/main.ts:75-77`)

   - Extract Python stdlib type stubs from zip
   - Create Pyright worker and send boot message
   - Initialize `LanguageClientWrapper` with worker connection
   - Start LSP client (establishes bidirectional communication)

4. **Editor Rendering** (`src/main.ts:80-82`)
   - Create `EditorApp` with code resources
   - Mount editor to DOM container (`#monaco-editor-root`)
   - Editor is now ready with full LSP support

### Language Server Communication

When a user types in the editor:

1. Monaco Editor detects text changes
2. VSCode API emits document change events
3. Language Client converts events to LSP `textDocument/didChange` notifications
4. Pyright worker receives notification, analyzes code
5. Pyright sends back LSP `textDocument/publishDiagnostics` messages
6. Language Client updates Monaco with diagnostics (red squiggles, errors)

When a user triggers autocomplete:

1. Monaco requests completions at cursor position
2. Language Client sends LSP `textDocument/completion` request to worker
3. Pyright analyzes context using type stubs
4. Pyright returns completion items with type information
5. Language Client renders suggestions in Monaco's autocomplete widget

## Configuration

### VSCode Settings

Editor configuration is defined in `src/main.ts:45-54`:

```typescript
{
  "workbench.colorTheme": "Default Dark Modern",
  "editor.guides.bracketPairsHorizontal": "active",
  "editor.wordBasedSuggestions": "off",
  "editor.experimental.asyncTokenization": true,
  "editor.lineDecorationsWidth": 25,
  "editor.glyphMargin": false,
  "editor.folding": false
}
```

These settings mirror VSCode's `settings.json` format and control editor appearance and behavior.

### Language Server Options

Pyright configuration is in `src/language-client.ts:45-64`:

- **Document Selector**: `["python"]` - Only activate for Python files
- **Workspace Folder**: `/workspace` - Root directory for Python modules
- **Initialization Options**: Type stub files extracted from `python-stdlib.zip`

## License

MIT

## Credits

Built with:

- [Monaco Editor](https://microsoft.github.io/monaco-editor/) by Microsoft
- [monaco-languageclient](https://github.com/TypeFox/monaco-languageclient) by TypeFox
- [Pyright](https://github.com/microsoft/pyright) by Microsoft
- [monaco-vscode-api](https://github.com/CodinGame/monaco-vscode-api) by CodinGame
