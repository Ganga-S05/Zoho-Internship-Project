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
exports.loadSessions = loadSessions;
exports.saveSessions = saveSessions;
exports.createSession = createSession;
exports.deleteSession = deleteSession;
exports.renameSession = renameSession;
exports.touchSession = touchSession;
exports.loadChat = loadChat;
exports.saveChat = saveChat;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const vscode = __importStar(require("vscode"));
const SESSIONS_FILE = "chat_sessions.json";
function getStorageDir() {
    const root = vscode.workspace.workspaceFolders?.[0]?.uri.fsPath ||
        process.env.HOME ||
        process.env.USERPROFILE ||
        process.cwd();
    const dir = path.join(root, ".chatbot");
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
    return dir;
}
function sessionsPath() {
    return path.join(getStorageDir(), SESSIONS_FILE);
}
function chatPath(chatId) {
    return path.join(getStorageDir(), `chat_${chatId}.json`);
}
function loadSessions() {
    try {
        const f = sessionsPath();
        if (!fs.existsSync(f))
            return [];
        const list = JSON.parse(fs.readFileSync(f, "utf8"));
        return list.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
    }
    catch {
        return [];
    }
}
function saveSessions(sessions) {
    try {
        fs.writeFileSync(sessionsPath(), JSON.stringify(sessions, null, 2), "utf8");
    }
    catch (e) {
        console.error("saveSessions failed", e);
    }
}
function createSession() {
    const session = {
        chatId: Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
        title: "New Chat",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    };
    const sessions = loadSessions();
    sessions.unshift(session);
    saveSessions(sessions);
    saveChat(session.chatId, []);
    return session;
}
function deleteSession(chatId) {
    const sessions = loadSessions().filter((s) => s.chatId !== chatId);
    saveSessions(sessions);
    try {
        const f = chatPath(chatId);
        if (fs.existsSync(f)) {
            fs.unlinkSync(f);
        }
    }
    catch (e) {
        console.error("deleteSession file failed", e);
    }
}
function renameSession(chatId, title) {
    const sessions = loadSessions();
    const s = sessions.find((x) => x.chatId === chatId);
    if (!s)
        return;
    s.title = title.slice(0, 60);
    s.updatedAt = new Date().toISOString();
    saveSessions(sessions);
}
function touchSession(chatId) {
    const sessions = loadSessions();
    const s = sessions.find((x) => x.chatId === chatId);
    if (!s)
        return;
    s.updatedAt = new Date().toISOString();
    saveSessions(sessions);
}
function loadChat(chatId) {
    try {
        const f = chatPath(chatId);
        if (!fs.existsSync(f))
            return [];
        return JSON.parse(fs.readFileSync(f, "utf8"));
    }
    catch {
        return [];
    }
}
function saveChat(chatId, history) {
    try {
        fs.writeFileSync(chatPath(chatId), JSON.stringify(history, null, 2), "utf8");
        touchSession(chatId);
    }
    catch (e) {
        console.error("saveChat failed", e);
    }
}
//# sourceMappingURL=ChatHistoryProvider.js.map