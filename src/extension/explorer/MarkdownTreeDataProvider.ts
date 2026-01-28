import path from "path"

import * as vscode from "vscode"

import { CONSTANTS } from "@/shared"

class EffitorTreeItem extends vscode.TreeItem {
  constructor(
    public override readonly label: string,
    public override readonly collapsibleState: vscode.TreeItemCollapsibleState,
    public override readonly resourceUri: vscode.Uri,
  ) {
    super(label, collapsibleState)
    if (resourceUri) {
      this.command = {
        command: CONSTANTS.COMMAND_OPEN_FILE,
        title: "Open with Effitor",
        arguments: [resourceUri],
      }
      this.iconPath = vscode.ThemeIcon.File
    } else {
      this.iconPath = vscode.ThemeIcon.Folder
    }
  }

  public static fileToTreeItem(file: vscode.Uri) {
    return new EffitorTreeItem(
      path.basename(file.path),
      vscode.TreeItemCollapsibleState.Collapsed,
      file,
    )
  }
}

export class EffitorTreeDataProvider implements vscode.TreeDataProvider<EffitorTreeItem> {
  private _onDidChangeTreeData: vscode.EventEmitter<EffitorTreeItem | undefined | null | void> =
    new vscode.EventEmitter<EffitorTreeItem | undefined | null | void>()
  readonly onDidChangeTreeData: vscode.Event<EffitorTreeItem | undefined | null | void> =
    this._onDidChangeTreeData.event

  constructor(private readonly workspaceRoot?: string) {}

  public static register(context: vscode.ExtensionContext) {
    const treeDataProvider = new EffitorTreeDataProvider()
    context.subscriptions.push(
      vscode.window.registerTreeDataProvider(CONSTANTS.VIEW_TREE_VIEW_ID, treeDataProvider),
      // 监听工作区变化
      vscode.workspace.onDidChangeWorkspaceFolders(() => {
        treeDataProvider.refresh()
      }),
      vscode.workspace.onDidCreateFiles(() => {
        treeDataProvider.refresh()
      }),
      vscode.workspace.onDidDeleteFiles(() => {
        treeDataProvider.refresh()
      }),
    )
  }

  refresh(): void {
    this._onDidChangeTreeData.fire()
  }

  getTreeItem(element: EffitorTreeItem): vscode.TreeItem {
    return element
  }

  async getChildren(element?: EffitorTreeItem): Promise<EffitorTreeItem[]> {
    if (element) {
      const files = await vscode.workspace.findFiles(path.join(element.resourceUri.fsPath, "*.md"))
      return files.map(EffitorTreeItem.fileToTreeItem)
    } else {
      // 获取工作区根目录
      const workspaceFolders = vscode.workspace.workspaceFolders
      if (!workspaceFolders) {
        return []
      }
      console.log("worker space folders", workspaceFolders)

      // 遍历工作区中的 Markdown 文件
      // const markdownFiles = await vscode.workspace.findFiles("**/*.md");
      // 实现目录树逻辑
      // ...
    }
    return []
  }
}
