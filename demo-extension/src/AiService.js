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
exports.startNewChat = startNewChat;
exports.switchChat = switchChat;
exports.getActiveChatId = getActiveChatId;
exports.getHistory = getHistory;
exports.clearHistory = clearHistory;
exports.getBotResponse = getBotResponse;
exports.runToolLoop = runToolLoop;
const vscode = __importStar(require("vscode"));
const Tools_functions_1 = require("./Tools_functions");
const fileExplorer_1 = require("./fileExplorer");
const Tools_1 = require("./Tools");
const Search_Replace_Function_1 = require("./Search-Replace-Function");
const ChatHistoryProvider_1 = require("./ChatHistoryProvider");
const vectorStore_1 = require("./rag/vectorStore");
let activeChatId = null;
let conversationHistory = [];
function ensureActiveChat() {
    if (activeChatId)
        return activeChatId;
    const sessions = (0, ChatHistoryProvider_1.loadSessions)();
    if (sessions.length > 0) {
        activeChatId = sessions[0].chatId;
        conversationHistory = (0, ChatHistoryProvider_1.loadChat)(activeChatId);
    }
    else {
        const s = (0, ChatHistoryProvider_1.createSession)();
        activeChatId = s.chatId;
        conversationHistory = [];
    }
    return activeChatId;
}
function startNewChat() {
    const s = (0, ChatHistoryProvider_1.createSession)();
    activeChatId = s.chatId;
    conversationHistory = [];
    (0, ChatHistoryProvider_1.saveChat)(activeChatId, conversationHistory);
    return activeChatId;
}
function switchChat(chatId) {
    activeChatId = chatId;
    conversationHistory = (0, ChatHistoryProvider_1.loadChat)(chatId);
    return conversationHistory;
}
function getActiveChatId() {
    return activeChatId;
}
function getHistory() {
    ensureActiveChat();
    return conversationHistory;
}
function clearHistory() {
    conversationHistory = [];
    if (activeChatId) {
        (0, ChatHistoryProvider_1.saveChat)(activeChatId, []);
    }
}
const MEMORY_PATTERNS = [
    /^remember(?:\s+that)?\s+(.+)$/i,
    /^note(?:\s+that)?\s+(.+)$/i,
    /\bmy\s+\w+\s+is\s+.+/i,
    /\bi\s+(?:like|love|prefer|hate|use)\s+.+/i,
];
async function maybeStoreMemory(text) {
    for (const re of MEMORY_PATTERNS) {
        if (re.test(text)) {
            await (0, vectorStore_1.addMemory)(text);
            return;
        }
    }
}
async function buildRagContext(query) {
    try {
        const config = vscode.workspace.getConfiguration("myextension");
        const topK = config.get("rag.topK", 5);
        const hits = await (0, vectorStore_1.searchSimilar)(query, topK);
        if (!hits.length)
            return "";
        const chunks = hits
            .map((h, i) => `<<chunk${i + 1} (Source: ${h.source})>>\n${h.text}`)
            .join("\n\n");
        return `Relevant Context:\n${chunks}\n\n`;
    }
    catch (e) {
        console.error("RAG context lookup failed:", e);
        return "";
    }
}
async function getApiKey() {
    let apiKey = process.env.GEMINI_API_KEY || "";
    if (!apiKey) {
        const secrets = await vscode.commands.executeCommand("myextension.getSavedKey");
        if (secrets)
            apiKey = secrets;
    }
    if (!apiKey) {
    throw new Error("Gemini API key is not configured.");
}
    return apiKey;
}
/**
 * ChatGPT-Style Auto Title Generator
 * Uses the first full round-trip exchange to build contextual topics.
 */
async function generateTitleWithGemini(userPrompt, botResponse) {
    try {
        const { GoogleGenAI } = await import("@google/genai");
        const config = vscode.workspace.getConfiguration("myextension");
        const configuredModel = config.get("model", "gemini-2.5-flash");
        const apiKey = await getApiKey();
        const ai = new GoogleGenAI({ apiKey });
        // Ensure we stripped out injected RAG context boilerplate to keep token payload clean
        const cleanPrompt = userPrompt
            .replace(/^Relevant Context:[\s\S]*?User Question:\n/, "")
            .trim();
        const response = await ai.models.generateContent({
            model: configuredModel,
            config: {
   systemInstruction: `
You are a helpful AI assistant.

Rules:
- Keep answers short and concise by default (2-5 sentences).
- Do not give long explanations unless the user specifically asks for them.
- If the user says "explain in detail", "elaborate", or "teach me", then provide a detailed answer.
- For coding questions, provide the code first, then a brief explanation.
- Use tools ONLY when the user explicitly asks to read, write, modify, delete, or list files.
- Never mention internal tool names.
`,
            },
            contents: [
                {
                    role: "user",
                    parts: [
                        {
                            text: `User Prompt: ${cleanPrompt}\n\nAssistant Response: ${botResponse}`,
                        },
                    ],
                },
            ],
        });
        const title = (response.text || "")
            .trim()
            .replace(/^["'`]+|["'`]+$/g, "")
            .replace(/\s+/g, " ");
        return title.slice(0, 50) || cleanPrompt.split("\n")[0].slice(0, 45);
    }
    catch (e) {
        console.error("Title generation execution error:", e);
        return userPrompt.trim().split("\n")[0].slice(0, 45);
    }
}
/**
 * Handles incoming chat messages, runs tools, and returns the final response.
 * @returns An array containing [botResponseText, didRenameSession]
 */
async function getBotResponse(text) {
    try {
        const chatId = ensureActiveChat();
        // Check if this chat session needs an AI generated title
        const sessions = (0, ChatHistoryProvider_1.loadSessions)();
        const currentSession = sessions.find((s) => s.chatId === chatId);
        const isInitialUnnammedChat = !currentSession || currentSession.title === "New Chat";
        await maybeStoreMemory(text);
        // Save the user prompt to historical logs
        conversationHistory.push({
            role: "user",
            parts: [{ text }],
        });
        (0, ChatHistoryProvider_1.saveChat)(chatId, conversationHistory);
        // Process agent loop blocks (Tool calls, file manipulation, context injection)
        const finalBotResponse = await runToolLoop();
        let didRename = false;
        // Trigger AI title updates after the first assistant response resolves
        if (isInitialUnnammedChat && finalBotResponse) {
            try {
                const aiTitle = await generateTitleWithGemini(text, finalBotResponse);
                if (aiTitle && aiTitle.trim()) {
                    (0, ChatHistoryProvider_1.renameSession)(chatId, aiTitle.trim());
                    didRename = true;
                }
            }
            catch (titleError) {
                console.error("Background title processing failed:", titleError);
            }
        }
        return [finalBotResponse, didRename];
    }
    catch (error) {
        return ["Error encountered: " + (error.message || error), false];
    }
}
async function runToolLoop() {
    const { GoogleGenAI } = await import("@google/genai");
    const config = vscode.workspace.getConfiguration("myextension");
    const configuredModel = config.get("model", "gemini-2.5-flash");
    const apiKey = await getApiKey();
    const ai = new GoogleGenAI({ apiKey });
    const chatId = ensureActiveChat();
    // Deep clone history to isolate runtime RAG injections
    const historyForModel = JSON.parse(JSON.stringify(conversationHistory));
    for (let i = 0; i < historyForModel.length; i++) {
        if (historyForModel[i].role === "user") {
            const originalText = historyForModel[i].parts?.[0]?.text || "";
            if (!originalText.startsWith("Relevant Context:")) {
                const ragContext = await buildRagContext(originalText);
                if (ragContext) {
                    historyForModel[i].parts = [
                        { text: `${ragContext}User Question:\n${originalText}` },
                    ];
                }
            }
        }
    }
    const contentsPayload = historyForModel.map((msg) => ({
        role: msg.role === "model" ? "model" : msg.role === "tool" ? "tool" : "user",
        parts: msg.parts,
    }));
    const response = await ai.models.generateContent({
        model: configuredModel,
        config: {
            systemInstruction: `You are a helpful and intelligent AI Assistant.
- Answer general knowledge questions, conversational text, and coding requests accurately.
- Use tools ONLY when the user explicitly asks to read, write, modify, delete, or list files in their workspace.
- Always reply in clean markdown styling with short direct explanations, code blocks if needed, or optional bullet points.
- Never mention internal tool names in your final written text response.
- If "Relevant Context" from indexed documents is provided above a question, give priority to that context to answer accurately.`,
            tools: Tools_1.tools,
        },
        contents: contentsPayload,
    });
    if (response.candidates?.[0]?.content) {
        const responseContent = response.candidates[0].content;
        conversationHistory.push({
            role: "model",
            parts: responseContent.parts,
        });
        (0, ChatHistoryProvider_1.saveChat)(chatId, conversationHistory);
    }
    const functionCalls = response.functionCalls;
    if (!functionCalls || functionCalls.length === 0) {
        return response.text || "No response generated.";
    }
    for (const call of functionCalls) {
        const args = (call.args || {});
        let toolResult = "";
        try {
            switch (call.name) {
                case "read_file":
                    toolResult = await (0, Tools_functions_1.readFile)(args.path);
                    break;
                case "replace_text":
                    toolResult = await (0, Search_Replace_Function_1.replacefile)(args.path, args.searchText, args.replaceText);
                    break;
                case "rename_file":
                    toolResult = await (0, Tools_functions_1.renamefile)(args.Oldpath, args.Newpath);
                    break;
                case "Delete_file":
                    toolResult = await (0, Tools_functions_1.deletefile)(args.path);
                    break;
                case "write_file":
                    toolResult = await (0, Tools_functions_1.writeFile)(args.path, args.content);
                    break;
                case "append_file":
                    toolResult = await (0, Tools_functions_1.appendFile)(args.path, args.content);
                    break;
                case "get_current_time":
                    toolResult = new Date().toLocaleString();
                    break;
                case "list_files":
                    toolResult = await (0, fileExplorer_1.listFiles)(args.path, args.number || args.maxDepth || 3);
                    break;
                default:
                    toolResult = `Error: Tool ${call.name} could not be resolved.`;
            }
        }
        catch (err) {
            toolResult = `Error executing tool ${call.name}: ${err.message || err}`;
        }
        conversationHistory.push({
            role: "tool",
            parts: [
                {
                    functionResponse: {
                        name: call.name,
                        response: { result: toolResult },
                    },
                },
            ],
        });
    }
    (0, ChatHistoryProvider_1.saveChat)(chatId, conversationHistory);
    return await runToolLoop();
}
//# sourceMappingURL=AiService.js.map