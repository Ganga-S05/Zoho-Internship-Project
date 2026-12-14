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
exports.addChunks = addChunks;
exports.addMemory = addMemory;
exports.searchSimilar = searchSimilar;
exports.clearStore = clearStore;
exports.listSources = listSources;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const vscode = __importStar(require("vscode"));
const lancedb = __importStar(require("@lancedb/lancedb"));
const embeddings_1 = require("./embeddings");
const chunker_1 = require("./chunker");
const TABLE = "chunks";
let dbPromise = null;
let tablePromise = null;
function storeDir() {
    const root = vscode.workspace.workspaceFolders?.[0]?.uri.fsPath ||
        process.env.HOME ||
        process.env.USERPROFILE ||
        process.cwd();
    const dir = path.join(root, ".chatbot", "lancedb");
    if (!fs.existsSync(dir))
        fs.mkdirSync(dir, { recursive: true });
    return dir;
}
async function getDb() {
    if (!dbPromise)
        dbPromise = lancedb.connect(storeDir());
    return dbPromise;
}
async function getTable() {
    if (tablePromise)
        return tablePromise;
    tablePromise = (async () => {
        const db = await getDb();
        const names = await db.tableNames();
        if (names.includes(TABLE))
            return db.openTable(TABLE);
        // seed with one dummy row to define schema, then delete it
        const seed = [{
                id: "__seed__",
                text: "seed",
                source: "seed",
                vector: new Array(256).fill(0),
                createdAt: new Date().toISOString(),
            }];
        const t = await db.createTable(TABLE, seed);
        await t.delete(`id = '__seed__'`);
        return t;
    })();
    return tablePromise;
}
async function addChunks(chunks) {
    if (!chunks.length)
        return 0;
    const t = await getTable();
    const rows = [];
    for (const c of chunks) {
        rows.push({
            id: `${c.source}#${c.index}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
            text: c.text,
            source: c.source,
            vector: await (0, embeddings_1.embed)(c.text),
            createdAt: new Date().toISOString(),
        });
    }
    await t.add(rows);
    return chunks.length;
}
async function addMemory(text) {
    const t = await getTable();
    await t.add([{
            id: `memory-${Date.now().toString(36)}`,
            text,
            source: "memory",
            vector: await (0, embeddings_1.embed)(text),
            createdAt: new Date().toISOString(),
        }]);
}
async function searchSimilar(query, topK = 5) {
    const t = await getTable();
    const q = await (0, embeddings_1.embed)(query);
    const results = await t.search(q).limit(topK).toArray();
    return results
        .map((r) => ({
        text: r.text,
        source: r.source,
        // LanceDB returns _distance (L2 by default). Convert via cosine on raw vector for stable score.
        score: (0, embeddings_1.cosine)(q, Array.from(r.vector)),
    }))
        .filter((r) => r.score > 0.05)
        .sort((a, b) => b.score - a.score);
}
async function clearStore() {
    const db = await getDb();
    const names = await db.tableNames();
    if (names.includes(TABLE))
        await db.dropTable(TABLE);
    tablePromise = null;
}
async function listSources() {
    const t = await getTable();
    const rows = await t.query().select(["source"]).toArray();
    return Array.from(new Set(rows.map((r) => r.source)));
}
//# sourceMappingURL=vectorStore.js.map