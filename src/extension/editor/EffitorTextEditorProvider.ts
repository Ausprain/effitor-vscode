import * as vscode from "vscode";
import { getIpcMain, isDarkTheme } from "../utils";
import { getNonce } from "../utils";
import { CONSTANTS } from "@/shared";
import type { EditorReceiveMessages, EditorSendMessages } from "@/shared/ports";
import { extensionConstant } from "../constant";

type EditorIPC = ReturnType<typeof getIpcMain<EditorReceiveMessages, EditorSendMessages>>;

export class EffitorTextEditorProvider implements vscode.CustomTextEditorProvider {
  public static register(context: vscode.ExtensionContext) {
    context.subscriptions.push(
      vscode.window.registerCustomEditorProvider(
        CONSTANTS.EDITOR_VIEW_TYPE,
        new EffitorTextEditorProvider(context),
        {
          webviewOptions: {
            retainContextWhenHidden: true,
          },
        },
      ),
      vscode.commands.registerCommand(CONSTANTS.COMMAND_OPEN_FILE, async (uri: vscode.Uri) => {
        // 使用 Custom Editor 打开文件
        await vscode.commands.executeCommand("vscode.openWith", uri, CONSTANTS.EDITOR_VIEW_TYPE);
      }),
    );
  }

  private constructor(private readonly context: vscode.ExtensionContext) {}

  async resolveCustomTextEditor(
    document: vscode.TextDocument,
    webviewPanel: vscode.WebviewPanel,
    _token: vscode.CancellationToken,
  ): Promise<void> {
    // 设置 Webview 选项
    webviewPanel.webview.options = {
      enableScripts: true,
      localResourceRoots: [this.context.extensionUri],
    };

    // 设置 Webview 内容
    webviewPanel.webview.html = this._getHtmlForWebview(webviewPanel.webview);
    if (extensionConstant.iconPath) {
      webviewPanel.iconPath = extensionConstant.iconPath;
    }

    // 处理消息通信
    this._resolveIpc(
      document,
      getIpcMain<EditorReceiveMessages, EditorSendMessages>(
        webviewPanel.webview,
        this.context.subscriptions,
      ),
    );
  }

  private _getHtmlForWebview(webview: vscode.Webview): string {
    // 获取本地资源路径
    const scriptUri = webview.asWebviewUri(
      vscode.Uri.joinPath(this.context.extensionUri, "dist", "webview", "editor.js"),
    );
    const styleUri = webview.asWebviewUri(
      vscode.Uri.joinPath(this.context.extensionUri, "dist", "webview", "editor.css"),
    );
    const effitorUri = webview.asWebviewUri(
      vscode.Uri.joinPath(this.context.extensionUri, "dist", "webview", "effitor.js"),
    );
    const effitorStyleUri = webview.asWebviewUri(
      vscode.Uri.joinPath(this.context.extensionUri, "dist", "webview", "effitor.css"),
    );

    const scriptContent = `window.__vs_isColorSchemeDark=${isDarkTheme()};`;

    // Use a nonce to only allow specific scripts to be run
    const nonce = getNonce();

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
</html>`;
  }

  private _resolveIpc(document: vscode.TextDocument, ipc: EditorIPC) {
    ipc.listen("ready", () => {
      ipc.send({ type: "updateConfig", colorScheme: isDarkTheme() ? "dark" : "light" });
      // 初始化内容
      this._updateContent(document, ipc);
    });

    // 监听文档变化, 通知webview更新
    vscode.workspace.onDidChangeTextDocument(
      e => {
        console.warn("onDidChangeTextDocument", document.version);
        // vscode中资源uri是唯一的，不同时期可能由不同document管理，此处需要通过uri判断是同一个文档
        if (e.document.uri.toString() === document.uri.toString()) {
          this._updateContent(e.document, ipc);
        }
      },
      undefined,
      // 扩展停用或编辑器关闭时清理订阅
      this.context.subscriptions,
    );
    // 监听webview “更新文档” 消息
    ipc.listen("updateDocument", async data => {
      await this._updateDocument(document, data.content);
    });
  }

  private _updateContent(document: vscode.TextDocument, ipc: EditorIPC) {
    ipc.send({
      type: "updateContent",
      content: document.getText(),
      filePath: document.fileName,
    });
  }

  private async _updateDocument(document: vscode.TextDocument, newContent: string) {
    // 创建一个vscode编辑对象来替换整个文档内容（以支持vscode内置的undo/redo）
    const edit = new vscode.WorkspaceEdit();
    edit.replace(
      document.uri,
      new vscode.Range(
        0,
        0,
        document.lineCount,
        document.lineAt(document.lineCount - 1).text.length,
      ),
      newContent,
    );

    // 应用编辑
    await vscode.workspace.applyEdit(edit);
    await vscode.workspace.save(document.uri);
  }
}
