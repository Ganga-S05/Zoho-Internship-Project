"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.chunkText = chunkText;
function chunkText(text, source, size = 500, overlap = 100) {
    const clean = text.replace(/\r\n/g, "\n").replace(/\s+\n/g, "\n").trim(); // clean up whitespace and newlines
    const chunks = []; // list
    if (!clean)
        return chunks;
    let i = 0;
    let idx = 0;
    const step = Math.max(1, size - overlap);
    while (i < clean.length) {
        chunks.push({
            text: clean.slice(i, i + size),
            source,
            index: idx++
        });
        i += step; // 400->800->1200
    }
    return chunks;
}
//# sourceMappingURL=chunker.js.map