import type { ExtensionSettings } from "@/shared/settings"
import * as vscode from "vscode"

import { CONSTANTS } from "@/shared"

export type ExtensionConfig = {
  settings: ExtensionSettings
  init: (context: vscode.ExtensionContext) => void
  onDidChange: (listener: (settings: ExtensionSettings) => void) => void
  removeChangeListener: (listener: Parameters<ExtensionConfig["onDidChange"]>[0]) => void
}

const getSettings = (): ExtensionSettings => {
  const config = vscode.workspace.getConfiguration(CONSTANTS.EXTENSION_ID)
  // TODO 需要校验，config.get不会检查类型是否正确
  return {
    colorScheme: config.get("colorScheme", void 0),
    editor: {
      autoSave: config.get("editor.autoSave", void 0),
      assetsDir: config.get("editor.assetsDir", "${workspace}/assets"),
    },
    preview: {
      updateTimeout: config.get("preview.updateTimeout", 500),
      updateInterval: config.get("preview.updateInterval", 1500),
      backgroundPreview: config.get("preview.backgroundPreview", true),
    },
    explorer: {
      allowMarkdown: config.get("explorer.allowMarkdown", false),
      includes: config.get("explorer.includes", void 0),
      excludes: config.get("explorer.excludes", void 0),
    },
  }
}
const listeners: Parameters<ExtensionConfig["onDidChange"]>[0][] = []

export const extensionConfig: ExtensionConfig = {
  settings: getSettings(),
  init(context) {
    context.subscriptions.push(
      vscode.workspace.onDidChangeConfiguration((e) => {
        if (e.affectsConfiguration(CONSTANTS.EXTENSION_ID)) {
          const settings = getSettings()
          this.settings = settings
          for (const listener of listeners) {
            listener(settings)
          }
        }
      }),
    )
  },
  onDidChange: (listener) => {
    listeners.push(listener)
  },
  removeChangeListener: (listener) => {
    const filter = listeners.filter((cb) => cb !== listener)
    listeners.length = 0
    listeners.push(...filter)
  },
}
