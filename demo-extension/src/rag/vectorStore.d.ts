import { Chunk } from "./chunker";
export declare function addChunks(chunks: Chunk[]): Promise<number>;
export declare function addMemory(text: string): Promise<void>;
export declare function searchSimilar(query: string, topK?: number): Promise<{
    text: any;
    source: any;
    score: number;
}[]>;
export declare function clearStore(): Promise<void>;
export declare function listSources(): Promise<string[]>;
//# sourceMappingURL=vectorStore.d.ts.map