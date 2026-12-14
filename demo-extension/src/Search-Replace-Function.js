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
exports.replacefile = replacefile;
const fs = __importStar(require("fs"));
const fspromises = __importStar(require("fs/promises"));
const path = __importStar(require("path"));
const vscode = __importStar(require("vscode"));
const child_process_1 = require("child_process");
const Tools_functions_js_1 = require("./Tools_functions.js");
async function findBestMatch(target, candidates) {
    return new Promise((resolve, reject) => {
        const child = (0, child_process_1.fork)(path.join(__dirname, "Distance.js"));
        child.send({
            target,
            candidates,
        });
        child.on("message", (result) => {
            resolve(result);
            child.kill();
        });
        child.on("error", reject);
    });
}
async function replacefile(filePath, searchtext, replacetext) {
    const resolvedPath = (0, Tools_functions_js_1.resolveWorkspacePath)(filePath);
    if (!fs.existsSync(resolvedPath)) {
        return `Error: File not found at path: ${resolvedPath}`;
    }
    const target = searchtext.trim();
    target.replace(/[-\/\\^$*+?.()|[\]{}]/g, "\\$&");
    if (!target) {
        return "Error: search text is empty";
    }
    const fileContent = await fspromises.readFile(resolvedPath, "utf8");
    if (fileContent.includes(target)) {
        const answer = await vscode.window.showWarningMessage(`Replace "${target}" with "${replacetext}" in ${filePath}?`, Tools_functions_js_1.UserChoice.ALLOW, Tools_functions_js_1.UserChoice.CANCEL);
        if (answer !== Tools_functions_js_1.UserChoice.ALLOW) {
            return "User did not allow the replacement.";
        }
        const escaped = target.replace(/[-\/\\^$*+?.()|[\]{}]/g, "\\$&");
        const updated = fileContent.replace(new RegExp(escaped, "g"), replacetext);
        return await (0, Tools_functions_js_1.writeFile)(resolvedPath, updated);
    }
    const tokens = fileContent.split(/\s+/);
    const targetWords = target.split(/\s+/);
    const candidates = [];
    if (targetWords.length === 1) {
        // Single-word search
        for (const token of tokens) {
            candidates.push(token);
        }
    }
    // Slinding window
    else {
        const targetWordCount = targetWords.length;
        for (let i = 0; i + targetWordCount <= tokens.length; i++) {
            const windowText = tokens
                .slice(i, i + targetWordCount)
                .join(" ");
            if (Math.abs(windowText.length -
                target.length) > 5) {
                continue;
            }
            candidates.push(windowText);
        }
    }
    if (candidates.length === 0) {
        return `No close match for "${searchtext}".`;
    }
    const result = await findBestMatch(target, candidates);
    const bestCandidate = result.bestCandidate;
    const bestDistance = result.bestDistance;
    const maxLen = Math.max(target.length, bestCandidate.length);
    const similarity = maxLen === 0
        ? 0
        : ((maxLen - bestDistance) /
            maxLen) * 100;
    if (similarity >= 75) {
        const answer = await vscode.window.showWarningMessage(`No exact match. Did you mean "${bestCandidate}"? Replace with "${replacetext}"? (Similarity: ${similarity.toFixed(2)}%)`, Tools_functions_js_1.UserChoice.ALLOW, Tools_functions_js_1.UserChoice.CANCEL);
        if (answer !== Tools_functions_js_1.UserChoice.ALLOW) {
            return "User declined fuzzy replacement.";
        }
        const escapedCandidate = bestCandidate.replace(/[-\/\\^$*+?.()|[\]{}]/g, "\\$&");
        const updated = fileContent.replace(new RegExp(`\\b${escapedCandidate}\\b`, "g"), replacetext);
        return await (0, Tools_functions_js_1.writeFile)(resolvedPath, updated);
    }
    return `No close match for "${searchtext}". Best candidate "${bestCandidate}" at ${similarity.toFixed(2)}%.`;
}
//# sourceMappingURL=Search-Replace-Function.js.map