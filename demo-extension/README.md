# My Chatbot – AI Coding Assistant for VS Code

An AI-powered chatbot extension that brings Gemini-powered assistance and retrieval-augmented generation (RAG) into Visual Studio Code. It includes chat history and document indexing backed by LanceDB.

## Features

- **AI chat:** Interact with Google's Gemini model from inside VS Code.
- **RAG memory:** Store and retrieve relevant indexed content using LanceDB.
- **Recent chats:** Create, reopen, rename, delete, and refresh chat sessions.
- **Document indexing:** Index documents for retrieval through the chatbot.
- **Source management:** View the sources used by the RAG workflow.
- **Secure API-key storage:** Save your Gemini API key using VS Code Secret Storage.

## Requirements

- Visual Studio Code version 1.80.0 or later.
- A Google Gemini API key.
- Node.js and npm are required only when building the extension from source.

## Installation and setup

1. Install **My Chatbot** in Visual Studio Code.
2. Open the Command Palette with `Ctrl+Shift+P`.
3. Run **Chatbot: Set Gemini API Key** and enter your own Gemini API key.
4. Open the **My Chatbot** view from the Activity Bar and start a chat.

Each user must provide their own Gemini API key. Do not commit API keys or other secrets to source control.

## Extension settings

The extension contributes these settings:

| Setting | Default | Description |
|---|---:|---|
| `myextension.rag.chunkSize` | `500` | RAG text chunk size. |
| `myextension.rag.chunkOverlap` | `100` | Overlap between consecutive chunks. |
| `myextension.rag.topK` | `5` | Number of relevant chunks retrieved. |
| `myextension.model` | `gemini-2.5-flash` | Gemini model used by the extension. |

## Build from source

Clone the repository and open the extension folder:

```bash
git clone https://github.com/Ganga-S05/Zoho-Internship-Project.git
cd Zoho-Internship-Project/demo-extension
npm install
npm run compile
```

To package the extension as a VSIX file, install the VS Code Extension Manager and run:

```bash
npm install -g @vscode/vsce
vsce package
```

## Source code

[GitHub repository](https://github.com/Ganga-S05/Zoho-Internship-Project)

## Feedback and issues

Please report bugs or feature requests through the repository's GitHub Issues page.

## Release notes

### 0.0.1

- Initial development release of the Gemini-powered VS Code chatbot with LanceDB-based RAG memory and recent chat management.

---

Developed by **Ganga S**.
