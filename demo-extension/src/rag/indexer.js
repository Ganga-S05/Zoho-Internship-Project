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
exports.indexDocument = indexDocument;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const chunker_1 = require("./chunker");
const vectorStore_1 = require("./vectorStore");
async function extractText(filePath) {
    const ext = path.extname(filePath).toLowerCase(); // .txt, .md, .pdf
    if (ext === ".txt" || ext === ".md") {
        return fs.readFileSync(filePath, "utf8");
    }
    if (ext === ".pdf") {
        try {
            const pdfParse = require("pdf-parse"); // Eppo text file na direct ta read panna mudiyum because they contain only text but pdf can have fonts, pdf metadata ,images so we need the pdf-parse library to convert the pdf text into normal text
            const dataBuffer = fs.readFileSync(filePath);
            const data = await pdfParse(dataBuffer); // data.text la namakku pdf file la irukkura text ah kedaikkum
            return data.text || "";
        }
        catch (err) {
            throw new Error(`Failed to parse PDF file: ${err.message}`);
        }
    }
    throw new Error(`Unsupported file type: ${ext}`);
}
async function indexDocument(filePath) {
    const text = await extractText(filePath);
    const chunks = (0, chunker_1.chunkText)(text, path.basename(filePath), 500, 100);
    return await (0, vectorStore_1.addChunks)(chunks); // vectorStore la irukkura addChunks function call pannitu chunks ah add pannum
}
//# sourceMappingURL=indexer.js.map