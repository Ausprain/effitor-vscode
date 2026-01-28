import path from "path";
import * as vscode from "vscode";

interface ExtensionConstant {
  iconPath: vscode.IconPath;
}

export const extensionConstant: Partial<ExtensionConstant> & {
  init: (context: vscode.ExtensionContext) => void;
} = {
  init(context) {
    this.iconPath = {
      dark: vscode.Uri.file(path.join(context.extensionUri.path, "media", "effitor-icon.svg")),
      light: vscode.Uri.file(path.join(context.extensionUri.path, "media", "effitor-icon.svg")),
    };
  },
};
