import { ChatMessage } from "../ChatHistoryProvider";
export declare function startNewChat(): string;
export declare function switchChat(chatId: string): ChatMessage[];
export declare function getActiveChatId(): string | null;
export declare function getHistory(): ChatMessage[];
export declare function clearHistory(): void;
/**
 * Handles incoming chat messages, runs tools, and returns the final response.
 * @returns An array containing [botResponseText, didRenameSession]
 */
export declare function getBotResponse(text: string): Promise<[string, boolean]>;
export declare function runToolLoop(): Promise<string>;
//# sourceMappingURL=AiService.d.ts.map