"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.activate = activate;
exports.deactivate = deactivate;
const vscode = __importStar(require("vscode"));
const UI_1 = require("./UI");
const AiService_1 = require("./AiService");
const ChatHistoryProvider_1 = require("./ChatHistoryProvider");
const indexer_1 = require("./rag/indexer");
const vectorStore_1 = require("./rag/vectorStore");
class ChatTreeItem extends vscode.TreeItem {
    session;
    constructor(session) {
        super(session.title || "Untitled", vscode.TreeItemCollapsibleState.None);
        this.session = session;
        this.id = session.chatId;
        this.contextValue = "chatSession";
        this.description = session.updatedAt
            ? new Date(session.updatedAt).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
            })
            : "";
        this.command = {
            command: "myextension.openChat",
            title: "Open Chat",
            arguments: [session.chatId],
        };
    }
}
class RecentChatsProvider {
    _emitter = new vscode.EventEmitter();
    onDidChangeTreeData = this._emitter.event;
    refresh() {
        this._emitter.fire();
    }
    getTreeItem(element) {
        return element;
    }
    getChildren() {
        return (0, ChatHistoryProvider_1.loadSessions)().map((s) => new ChatTreeItem(s));
    }
}
let currentPanel;
function ensurePanel(context, provider) {
    if (currentPanel) {
        currentPanel.reveal(vscode.ViewColumn.One);
        return currentPanel;
    }
    const panel = vscode.window.createWebviewPanel("chatbot", "Chatbot", vscode.ViewColumn.One, {
        enableScripts: true,
        retainContextWhenHidden: true,
    });
    panel.webview.html = (0, UI_1.getWebview)();
    panel.onDidDispose(() => {
        currentPanel = undefined;
    });
    panel.webview.onDidReceiveMessage(async (msg) => {
        try {
            if (msg.type === "user") {
                let userPrompt = msg.text;
                // Safe PDF import
                let pdfParse;
                try {
                    pdfParse = require("pdf-parse");
                }
                catch {
                    pdfParse = null;
                }
                if (msg.file?.base64) {
                    const buffer = Buffer.from(msg.file.base64, "base64");
                    let text = "";
                    const name = msg.file.name.toLowerCase();
                    if (name.endsWith(".txt") || name.endsWith(".md")) {
                        text = buffer.toString("utf-8");
                    }
                    else if (name.endsWith(".pdf") && pdfParse) {
                        const parsed = await pdfParse(buffer);
                        text = parsed.text || "";
                    }
                    else {
                        text = buffer.toString("utf-8");
                    }
                    if (text.trim()) {
                        await (0, vectorStore_1.addMemory)(text);
                        userPrompt += `\n\n[File context loaded]`;
                    }
                }
                const [response, didRename] = await (0, AiService_1.getBotResponse)(userPrompt);
                panel.webview.postMessage({
                    type: "bot",
                    text: response,
                });
                if (didRename) {
                    provider.refresh();
                }
            }
            if (msg.type === "newChat") {
                (0, AiService_1.startNewChat)();
                panel.webview.postMessage({ type: "chatCleared" });
                provider.refresh();
            }
        }
        catch (err) {
            vscode.window.showErrorMessage("Chat error: " + err.message);
        }
    });
    currentPanel = panel;
    return panel;
}
function activate(context) {
    try {
        console.log("Chatbot extension activated");
        vscode.window.showInformationMessage("Chatbot Extension Loaded ✅");
        const provider = new RecentChatsProvider();
        vscode.window.registerTreeDataProvider("myextension.recentChats", provider);
        context.subscriptions.push(vscode.commands.registerCommand("myextension.openPanel", () => {
            const panel = ensurePanel(context, provider);
            setTimeout(() => {
                panel.webview.postMessage({
                    type: "loadHistory",
                    history: (0, AiService_1.getHistory)(),
                });
            }, 300);
        }), vscode.commands.registerCommand("myextension.openChat", (id) => {
            const panel = ensurePanel(context, provider);
            const history = (0, AiService_1.switchChat)(id);
            panel.webview.postMessage({ type: "chatCleared" });
            setTimeout(() => {
                panel.webview.postMessage({
                    type: "loadHistory",
                    history,
                });
            }, 200);
        }), vscode.commands.registerCommand("myextension.newChat", () => {
            (0, AiService_1.startNewChat)();
            ensurePanel(context, provider);
            if (currentPanel) {
                currentPanel.webview.postMessage({ type: "chatCleared" });
            }
            provider.refresh();
        }), vscode.commands.registerCommand("myextension.refreshChats", () => {
            provider.refresh();
        }), vscode.commands.registerCommand("myextension.deleteChat", async (node) => {
            const ok = await vscode.window.showWarningMessage("Delete chat?", "Delete", "Cancel");
            if (ok === "Delete") {
                (0, ChatHistoryProvider_1.deleteSession)(node?.id);
                provider.refresh();
            }
        }), vscode.commands.registerCommand("myextension.renameChat", async (node) => {
            const name = await vscode.window.showInputBox({
                prompt: "Rename chat",
            });
            if (name) {
                (0, ChatHistoryProvider_1.renameSession)(node?.id, name);
                provider.refresh();
            }
        }), vscode.commands.registerCommand("myextension.indexDocument", async () => {
            const files = await vscode.window.showOpenDialog({
                canSelectMany: true,
                filters: { docs: ["pdf", "txt", "md"] },
            });
            if (!files)
                return;
            for (const f of files) {
                await (0, indexer_1.indexDocument)(f.fsPath);
            }
            vscode.window.showInformationMessage("Indexed successfully");
        }), vscode.commands.registerCommand("myextension.clearMemory", () => {
            (0, vectorStore_1.clearStore)();
            vscode.window.showInformationMessage("Memory cleared");
        }), vscode.commands.registerCommand("myextension.setApiKey", async () => {
            const key = await vscode.window.showInputBox({
                password: true,
            });
            if (key) {
                await context.secrets.store("gemini_api_key", key);
            }
        }));
    }
    catch (err) {
        vscode.window.showErrorMessage("Extension failed: " + err.message);
        console.error(err);
    }
}
function deactivate() { }
//# sourceMappingURL=extension.js.map