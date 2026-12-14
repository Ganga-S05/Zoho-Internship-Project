export interface Chunk {
    text: string;
    source: string;
    index: number;
}
export declare function chunkText(text: string, source: string, size?: number, overlap?: number): Chunk[];
//# sourceMappingURL=chunker.d.ts.map