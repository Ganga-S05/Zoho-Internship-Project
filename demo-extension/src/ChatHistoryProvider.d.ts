export interface ChatMessage {
    role: "user" | "model" | "tool";
    parts: any[];
}
export interface ChatSession {
    chatId: string;
    title: string;
    createdAt: string;
    updatedAt: string;
}
export declare function loadSessions(): ChatSession[];
export declare function saveSessions(sessions: ChatSession[]): void;
export declare function createSession(): ChatSession;
export declare function deleteSession(chatId: string): void;
export declare function renameSession(chatId: string, title: string): void;
export declare function touchSession(chatId: string): void;
export declare function loadChat(chatId: string): ChatMessage[];
export declare function saveChat(chatId: string, history: ChatMessage[]): void;
//# sourceMappingURL=ChatHistoryProvider.d.ts.map