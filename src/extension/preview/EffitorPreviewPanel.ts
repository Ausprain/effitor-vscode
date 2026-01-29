import { basename } from "path"

import type { PreviewReceiveMessages, PreviewSendMessages } from "@/shared/ports"
import * as vscode from "vscode"

import { CONSTANTS } from "@/shared"

import { extensionConfig } from "../config"
import { extensionConstant } from "../constant"
import { getIpcMain, getNonce, isDarkTheme } from "../utils"

export class EffitorPreviewPanel {
  public static currentPanel: EffitorPreviewPanel | undefined
  private readonly _ipc: ReturnType<typeof getIpcMain<PreviewReceiveMessages, PreviewSendMessages>>
  private readonly _panel: vscode.WebviewPanel
  private readonly _extensionUri: vscode.Uri
  private _disposables: vscode.Disposable[] = []
  private _currentDocument: vscode.TextDocument | undefined
  private _documentPreviousVersion: number = -1
  private _updateTimeout = 500
  private _updateInterval = 1500
  private _backgroundPreview = true

  public static get isVisible(): boolean {
    return !!this.currentPanel && this.currentPanel._panel.visible
  }

  public static get viewColumn(): vscode.ViewColumn | undefined {
    return this.currentPanel && this.currentPanel._panel.viewColumn
  }

  public static register(context: vscode.ExtensionContext) {
    context.subscriptions.push(
      // 注册预览命令
      vscode.commands.registerCommand(CONSTANTS.COMMAND_PREVIEW, () => {
        const editor = vscode.window.activeTextEditor
        if (editor) {
          EffitorPreviewPanel.createOrShow(context.extensionUri, editor.document)
        }
      }),
      // 监听文档变化，自动更新预览
      // TODO 只有当存在preview时才需要监听, 因为该方法会监听所有文档的变化
      vscode.workspace.onDidChangeTextDocument((event) => {
        if (event.document.languageId === "markdown" && EffitorPreviewPanel.currentPanel) {
          EffitorPreviewPanel.currentPanel.updateContent(event.document)
        }
      }),
      // 活跃编辑器切换时，更新Preview
      vscode.window.onDidChangeActiveTextEditor((e) => {
        // 当聚焦非TextEditor时也会触发此事件，但e为undefined
        if (
          !e ||
          e.document.languageId !== "markdown" ||
          // 没有panel时不显示
          !EffitorPreviewPanel.currentPanel ||
          // 活跃编辑器与preview面板在同一列时不显示
          e.viewColumn === EffitorPreviewPanel.viewColumn
        ) {
          return
        }
        this.revealPanel(e.document)
      }),
    )
  }

  private constructor(panel: vscode.WebviewPanel, extensionUri: vscode.Uri) {
    this._panel = panel
    this._extensionUri = extensionUri

    // 设置 Webview 选项
    this._panel.webview.options = {
      enableScripts: true,
      // localResourceRoots: [this._extensionUri],
    }

    // 设置 Webview 内容
    this._panel.webview.html = this._getHtmlForWebview(this._panel.webview)

    // 处理消息
    this._ipc = getIpcMain<PreviewReceiveMessages, PreviewSendMessages>(
      this._panel.webview,
      this._disposables,
    )
    this._ipc.listen("ready", () => {
      this.updateConfig()
      // Webview 已准备就绪，可以发送数据
      if (this._currentDocument) {
        this._changeDocument(this._currentDocument)
      }
    })

    // 监听配置更改
    const configListener = () => {
      this.updateConfig()
    }
    extensionConfig.onDidChange(configListener)

    // 处理面板关闭
    this._panel.onDidDispose(
      () => {
        this.dispose()
        extensionConfig.removeChangeListener(configListener)
      },
      null,
      this._disposables,
    )
  }

  /**
   * 将面板调入前台，没有面板则直接返回
   */
  public static revealPanel(document: vscode.TextDocument) {
    const currPanel = EffitorPreviewPanel.currentPanel
    if (!currPanel) {
      return
    }
    if (
      currPanel._currentDocument === document &&
      currPanel._currentDocument.version === document.version
    ) {
      // 文档没变, 不用更新
      currPanel._panel.reveal(void 0, true)
      return
    }
    currPanel._changeDocument(document)
    currPanel._panel.reveal(void 0, true)
    return
  }

  public static createOrShow(extensionUri: vscode.Uri, document: vscode.TextDocument) {
    // 如果已有面板，重新显示
    if (EffitorPreviewPanel.currentPanel) {
      this.revealPanel(document)
    }

    // 创建新面板，在右侧显示
    const column = vscode.window.activeTextEditor?.viewColumn
      ? vscode.ViewColumn.Beside
      : vscode.ViewColumn.One
    const panel = vscode.window.createWebviewPanel(
      CONSTANTS.PREVIEW_VIEW_TYPE,
      this.__getPanelTitle(document),
      {
        viewColumn: column,
        preserveFocus: true, // 预览webview不要获取焦点
      },
      {
        enableScripts: true,
        // localResourceRoots: [extensionUri],   // 需要允许preview读取工作区下的图片来渲染markdown图片
        retainContextWhenHidden: true, // TODO 增加settings.backgroundPreview配置项控制
      },
    )
    if (extensionConstant.iconPath) {
      panel.iconPath = extensionConstant.iconPath
    }

    EffitorPreviewPanel.currentPanel = new EffitorPreviewPanel(panel, extensionUri)
    EffitorPreviewPanel.currentPanel._changeDocument(document)
  }

  private _getHtmlForWebview(webview: vscode.Webview): string {
    // 获取本地资源路径
    const scriptUri = webview.asWebviewUri(
      vscode.Uri.joinPath(this._extensionUri, "dist", "webview", "preview.js"),
    )
    const styleUri = webview.asWebviewUri(
      vscode.Uri.joinPath(this._extensionUri, "dist", "webview", "preview.css"),
    )
    const effitorUri = webview.asWebviewUri(
      vscode.Uri.joinPath(this._extensionUri, "dist", "webview", "effitor.js"),
    )
    const effitorStyleUri = webview.asWebviewUri(
      vscode.Uri.joinPath(this._extensionUri, "dist", "webview", "effitor.css"),
    )

    const scriptContent = `window.__vs_isColorSchemeDark=${isDarkTheme()};`

    // Use a nonce to only allow specific scripts to be run
    const nonce = getNonce()

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">

  <!--
  Use a content security policy to only allow loading images from https or from our extension directory,
  and only allow scripts that have a specific nonce.
  -->
  <meta http-equiv="Content-Security-Policy"
    content="default-src 'none';
      img-src ${webview.cspSource} data:;
      font-src ${webview.cspSource};
      style-src ${webview.cspSource};
      script-src 'nonce-${nonce}' ${webview.cspSource};">

  <meta name="viewport" content="width=device-width, initial-scale=1.0">

  <link href="${effitorStyleUri}" rel="stylesheet" />
  <link href="${styleUri}" rel="stylesheet" />

  <title>Effitor Preview</title>
</head>
<body>
  <div id="${CONSTANTS.EFFITOR_HOST_DIV_ID}"></div>
  <script nonce="${nonce}">${scriptContent}</script>
  <script nonce="${nonce}" src="${scriptUri}"></script>
  <script nonce="${nonce}" type="module" src="${effitorUri}"></script>
</body>
</html>`
  }

  private static __getPanelTitle(document: vscode.TextDocument): string {
    return `Effitor Preview - ${basename(document.fileName)}`
  }

  private _updatePanelTitle(document: vscode.TextDocument) {
    this._panel.title = EffitorPreviewPanel.__getPanelTitle(document)
  }

  private __updateContentTimer: NodeJS.Timeout | undefined
  private __previousUpdateTime = Number.MAX_SAFE_INTEGER
  private _updatePreview(document: vscode.TextDocument) {
    if (this.__previousUpdateTime === Number.MAX_SAFE_INTEGER) {
      this.__previousUpdateTime = Date.now()
      return
    }
    if (Date.now() - this.__previousUpdateTime > this._updateInterval) {
      return
    }
    clearTimeout(this.__updateContentTimer)
    this.__updateContentTimer = setTimeout(() => {
      this.__previousUpdateTime = Date.now()
      this._ipc.send({
        type: "updateContent",
        content: document.getText(),
        filePath: document.fileName,
      })
    }, this._updateTimeout)
  }
  public _changeDocument(document: vscode.TextDocument) {
    if (!EffitorPreviewPanel.isVisible && !this._backgroundPreview) {
      return
    }
    clearTimeout(this.__updateContentTimer)
    this._currentDocument = document
    this._updatePanelTitle(document)
    this._documentPreviousVersion = document.version
    this._ipc.send({
      type: "changeDocument",
      content: document.getText(),
      filePath: document.fileName,
    })
  }

  public dispose() {
    EffitorPreviewPanel.currentPanel = undefined
    // 清理资源
    this._panel.dispose()
    while (this._disposables.length) {
      const x = this._disposables.pop()
      if (x) {
        x.dispose()
      }
    }
  }

  // 更新上下文信息
  public updateConfig() {
    const config = extensionConfig.settings.preview
    if (config?.updateTimeout) {
      this._updateTimeout = config.updateTimeout
    }
    if (config?.updateInterval) {
      this._updateInterval = config.updateInterval
    }
    this._backgroundPreview = !!config?.backgroundPreview
    this._ipc.send({
      type: "updateConfig",
      colorScheme: isDarkTheme() ? "dark" : "light",
      ...config,
    })
  }

  // 更新预览内容
  public updateContent(document: vscode.TextDocument) {
    if (!EffitorPreviewPanel.isVisible && !this._backgroundPreview) {
      return
    }
    if (this._currentDocument !== document) {
      this._changeDocument(document)
      return
    }
    if (this._documentPreviousVersion === document.version) {
      return
    }
    this._documentPreviousVersion = document.version
    this._updatePreview(document)
  }
}
