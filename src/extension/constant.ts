import path from "path"

import * as vscode from "vscode"

interface ExtensionConstant {
  iconPath: vscode.IconPath
  iconUri: vscode.Uri
}

export const extensionConstant: Partial<ExtensionConstant> & {
  init: (context: vscode.ExtensionContext) => void
} = {
  init(context) {
    this.iconUri = vscode.Uri.file(
      path.join(context.extensionUri.path, "media", "effitor-icon.svg"),
    )
    this.iconPath = {
      dark: this.iconUri,
      light: this.iconUri,
    }
  },
}
