"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.embed = embed;
exports.cosine = cosine;
const DIM = 256; // size of the embedding vector
function hash(str, seed) {
    let h = seed >>> 0;
    for (let i = 0; i < str.length; i++) { //h ^ 106 → mix
        //multiply by 16777619
        //make positive number
        h = Math.imul(h ^ str.charCodeAt(i), 16777619) >>> 0;
    }
    return h;
}
function tokenize(text) {
    return text
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, " ") // remove special characters eg expect (0-9, a-z, A-Z) but not special characters(!@#$%^&*()_+)
        .split(/\s+/)
        .filter((t) => t.length > 1); // remove single character words for example ["java","is a","programming","language"] => ["java","is","programming","language"]
}
async function embed(text) {
    const vec = new Array(DIM).fill(0);
    const tokens = tokenize(text); // text=> array of words["hello", "world"]
    for (const tok of tokens) {
        const i1 = hash(tok, 1) % DIM;
        const i2 = hash(tok, 2654435761) % DIM;
        vec[i1] += 1;
        vec[i2] += 1;
    }
    let norm = 0; //  puriyala 
    for (const v of vec)
        norm += v * v;
    norm = Math.sqrt(norm) || 1;
    return vec.map((v) => v / norm);
}
function cosine(a, b) {
    let s = 0;
    const n = Math.min(a.length, b.length);
    for (let i = 0; i < n; i++)
        s += a[i] * b[i];
    return s;
}
//# sourceMappingURL=embeddings.js.map