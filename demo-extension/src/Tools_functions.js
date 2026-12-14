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
exports.UserChoice = void 0;
exports.readFile = readFile;
exports.writeFile = writeFile;
exports.deletefile = deletefile;
exports.renamefile = renamefile;
exports.appendFile = appendFile;
exports.resolveWorkspacePath = resolveWorkspacePath;
const path = __importStar(require("path"));
const vscode = __importStar(require("vscode"));
const fs = __importStar(require("fs"));
const fspromise = __importStar(require("fs/promises"));
var UserChoice;
(function (UserChoice) {
    UserChoice["YES"] = "Yes";
    UserChoice["NO"] = "No";
    UserChoice["ALLOW"] = "Allow";
    UserChoice["CANCEL"] = "Cancel";
})(UserChoice || (exports.UserChoice = UserChoice = {}));
function resolveWorkspacePath(filePath) {
    if (path.isAbsolute(filePath))
        return filePath;
    const workspaceFolders = vscode.workspace.workspaceFolders;
    if (workspaceFolders && workspaceFolders.length > 0) {
        let rootPath = workspaceFolders[0].uri.fsPath;
        if (rootPath.endsWith("chatbot-backend")) {
            rootPath = path.join(rootPath, "..", "demo-extension");
        }
        else if (!rootPath.endsWith("demo-extension")) {
            const explicitDemoPath = path.join(rootPath, "demo-extension");
            if (fs.existsSync(explicitDemoPath)) {
                rootPath = explicitDemoPath;
            }
        }
        return path.join(rootPath, filePath);
    }
    return filePath;
}
async function readFile(filePath) {
    try {
        const resolvedPath = resolveWorkspacePath(filePath);
        if (!fs.existsSync(resolvedPath)) {
            return `Error: File not found at path: ${filePath}`;
        }
        const readfileresult = await fspromise.readFile(resolvedPath, "utf8");
        return readfileresult;
    }
    catch (error) {
        return `Error: Could not read file: ${error.message}`;
    }
}
async function writeFile(filePath, content) {
    const answer = await vscode.window.showWarningMessage(`Allow AI to update:\n${filePath}?`, UserChoice.ALLOW, UserChoice.CANCEL);
    if (answer !== UserChoice.ALLOW) {
        return "User cancelled write.";
    }
    const resolvedPath = resolveWorkspacePath(filePath);
    fs.mkdirSync(path.dirname(resolvedPath), { recursive: true });
    await fspromise.writeFile(resolvedPath, content, "utf8");
    return `Updated ${filePath}`;
}
async function deletefile(filepath) {
    const answer = await vscode.window.showWarningMessage(`Allow AI to delete file:\n${filepath}?`, UserChoice.ALLOW, UserChoice.CANCEL);
    if (answer !== UserChoice.ALLOW) {
        return "User cancelled delete.";
    }
    const resolvedPath = resolveWorkspacePath(filepath);
    if (!fs.existsSync(resolvedPath)) {
        return "File does not exist.";
    }
    try {
        await fspromise.unlink(resolvedPath);
        return `Deleted file: ${resolvedPath}`;
    }
    catch (err) {
        return `Failed to delete file: ${err.message}`;
    }
}
async function appendFile(filePath, content) {
    const answer = await vscode.window.showWarningMessage(`Allow AI to append content to:\n${filePath}?`, UserChoice.ALLOW, UserChoice.CANCEL);
    if (answer !== UserChoice.ALLOW) {
        return "User cancelled append.";
    }
    const resolvedPath = resolveWorkspacePath(filePath);
    await fspromise.appendFile(resolvedPath, "\n" + content, "utf8");
    return `Appended content to ${filePath}`;
}
async function renamefile(filepath, filepath1) {
    const answer = await vscode.window.showWarningMessage(`Allow AI to RENAME FILE:\n${filepath}?`, UserChoice.ALLOW, UserChoice.CANCEL);
    if (answer === UserChoice.CANCEL) {
        return "User not Allow to Rename the file";
    }
    const resolvedPath = resolveWorkspacePath(filepath);
    if (!fs.existsSync(resolvedPath)) {
        return "Error: file not found";
    }
    const resolvedPathNew = resolveWorkspacePath(filepath1);
    await fspromise.rename(resolvedPath, resolvedPathNew);
    return "The file was renamed Successfully";
}
//# sourceMappingURL=Tools_functions.js.map