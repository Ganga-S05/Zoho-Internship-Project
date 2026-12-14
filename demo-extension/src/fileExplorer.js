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
exports.listFiles = listFiles;
const Tools_functions_1 = require("./Tools_functions");
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
async function listFiles(folderPath, maxDepth) {
    const resolvedPath = (0, Tools_functions_1.resolveWorkspacePath)(folderPath);
    if (!fs.existsSync(resolvedPath)) {
        return `error: Folder not found at path: ${resolvedPath}`;
    }
    const stats = fs.statSync(resolvedPath);
    if (stats.isFile()) {
        return path.basename(resolvedPath);
    }
    function scanDir(dir, prefix = "", currentDepth = 0) {
        if (currentDepth >= maxDepth)
            return "";
        try {
            const items = fs.readdirSync(dir);
            let result = "";
            for (const item of items) {
                if (item === "node_modules" || item === ".git" || item === ".chatbot")
                    continue;
                const fullPath = path.join(dir, item);
                const stat = fs.statSync(fullPath);
                if (stat.isDirectory()) {
                    result += `${prefix}${item}/\n`;
                    result += scanDir(fullPath, prefix + "  ", currentDepth + 1);
                }
                else {
                    result += `${prefix}${item}\n`;
                }
            }
            return result;
        }
        catch {
            return "";
        }
    }
    const tree = scanDir(resolvedPath, "", 0);
    return tree || "Empty folder";
}
//# sourceMappingURL=fileExplorer.js.map