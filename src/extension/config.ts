import type { VSEffitorSettings } from "@/shared/settings";
import * as vscode from "vscode";

export type ConfigManager = {
  settings: VSEffitorSettings;
  onDidChange: (listener: (settings: VSEffitorSettings) => void) => void;
};

/**
 * 获取配置管理器
 */
export const getConfigManager = (context: vscode.ExtensionContext) => {
  const listeners: Parameters<ConfigManager["onDidChange"]>[0][] = [];

  const _config: ConfigManager = {
    settings: getSettings(),
    onDidChange: listener => {
      listeners.push(listener);
    },
  };
  vscode.workspace.onDidChangeConfiguration(
    e => {
      if (e.affectsConfiguration("effitor")) {
        const settings = getSettings();
        _config.settings = settings;
        for (const listener of listeners) {
          listener(settings);
        }
      }
    },
    undefined,
    context.subscriptions,
  );

  return _config;
};

const getSettings = (): VSEffitorSettings => {
  const config = vscode.workspace.getConfiguration("effitor");
  return {
    editor: {
      autoSave: config.get("editor.autoSave", 5000),
      assetsDir: config.get("editor.assetsDir", "${workspace}/assets"),
    },
    preview: {
      updateTimeout: config.get("preview.updateTimeout", 500),
      updateInterval: config.get("preview.updateInterval", 1500),
    },
  };
};
