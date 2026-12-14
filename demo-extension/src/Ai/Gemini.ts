
import * as vscode from "vscode";

export async function getApiKey(): Promise<string> {
  let apiKey = process.env.GEMINI_API_KEY || "";

  if (!apiKey) {
    const secrets = await vscode.commands.executeCommand(
      "myextension.getSavedKey",
    );

    if (secrets) {
      apiKey = secrets as string;
    }
  }

  if (!apiKey) {
    throw new Error("Gemini API key is not configured.");
  }

  return apiKey;
}
