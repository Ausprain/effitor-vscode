// The module 'vscode' contains the VS Code extensibility API
// Import the module and reference it with the alias vscode in your code below
import type * as vscode from "vscode"

import { extensionConfig } from "./config"
import { extensionConstant } from "./constant"
import { EffitorTextEditorProvider } from "./editor/EffitorTextEditorProvider"
import { EffitorTreeDataProvider } from "./explorer/MarkdownTreeDataProvider"
import { EffitorPreviewPanel } from "./preview/EffitorPreviewPanel"

// This method is called when your extension is activated
// Your extension is activated the very first time the command is executed
export function activate(context: vscode.ExtensionContext) {
  // 初始化全局常量
  extensionConstant.init(context)
  // 初始化扩展配置
  extensionConfig.init(context)
  // console.warn("config", extensionConfig)
  EffitorPreviewPanel.register(context)
  EffitorTextEditorProvider.register(context)
  EffitorTreeDataProvider.register(context)
}

// This method is called when your extension is deactivated
export function deactivate() {}
