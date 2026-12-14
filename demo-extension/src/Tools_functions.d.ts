export declare enum UserChoice {
    YES = "Yes",
    NO = "No",
    ALLOW = "Allow",
    CANCEL = "Cancel"
}
declare function resolveWorkspacePath(filePath: string): string;
declare function readFile(filePath: string): Promise<string>;
declare function writeFile(filePath: string, content: string): Promise<string>;
declare function deletefile(filepath: string): Promise<string>;
declare function appendFile(filePath: string, content: string): Promise<string>;
declare function renamefile(filepath: string, filepath1: string): Promise<string>;
export { readFile, writeFile, deletefile, renamefile, appendFile, resolveWorkspacePath, };
//# sourceMappingURL=Tools_functions.d.ts.map