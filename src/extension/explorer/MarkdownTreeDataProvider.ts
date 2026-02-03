import path from "path"

import type { ExplorerSettings } from "@/shared/settings"
import * as vscode from "vscode"

import { CONSTANTS } from "@/shared"

import { extensionConfig } from "../config"
import { extensionConstant } from "../constant"

let allowMarkdown: undefined | boolean = false
class EffitorTreeItem extends vscode.TreeItem {
  constructor(label: string, options?: vscode.TreeItem) {
    super(label, options?.collapsibleState)
    Object.assign(this, options)
  }

  public static uriToTreeItem(uri: vscode.Uri) {
    const isMd = uri.path.endsWith(".md")
    const isEt = uri.path.endsWith(".et")
    if (isMd || isEt) {
      return new EffitorTreeItem(path.basename(uri.path), {
        collapsibleState: vscode.TreeItemCollapsibleState.None,
        resourceUri: uri,
        iconPath: isEt ? extensionConstant.iconUri! : vscode.ThemeIcon.File,
        command: {
          command: isEt || allowMarkdown ? CONSTANTS.COMMAND_OPEN_FILE : "vscode.open",
          title: `Open ${isEt || allowMarkdown ? "by Effitor" : "File"}`,
          arguments: [uri],
        },
      })
    }
    return new EffitorTreeItem(path.basename(uri.path), {
      collapsibleState: vscode.TreeItemCollapsibleState.Collapsed,
      resourceUri: uri,
      iconPath: vscode.ThemeIcon.Folder,
    })
  }
}

export class EffitorTreeDataProvider implements vscode.TreeDataProvider<EffitorTreeItem> {
  private _onDidChangeTreeData: vscode.EventEmitter<EffitorTreeItem | undefined | null | void> =
    new vscode.EventEmitter<EffitorTreeItem | undefined | null | void>()
  readonly onDidChangeTreeData: vscode.Event<EffitorTreeItem | undefined | null | void> =
    this._onDidChangeTreeData.event

  public static register(context: vscode.ExtensionContext) {
    const treeDataProvider = new EffitorTreeDataProvider(extensionConfig.settings.explorer)
    allowMarkdown = extensionConfig.settings.explorer?.allowMarkdown
    extensionConfig.onDidChange((settings) => {
      treeDataProvider._adoptSettings(settings.explorer)
      allowMarkdown = settings.explorer?.allowMarkdown
    })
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

  private readonly _buildinExcludes = [
    "node_modules",
    "target",
    "build",
    "vendor",
    "venv",
    ".venv",
    "__pycache__",
    "dist",
    ".git",
  ]
  private include = "**/*.{md,et}"
  private exclude: string | undefined = undefined

  constructor(settings?: ExplorerSettings) {
    this._adoptSettings(settings)
  }

  private _adoptSettings(settings?: ExplorerSettings) {
    if (!settings) {
      return
    }
    const { includes, excludes } = settings
    if (includes && includes.length) {
      this.include = `{${includes.join(",")}}/**/*.{md,et}`
    }
    const excludeSet = new Set(this._buildinExcludes)
    if (excludes && excludes.length) {
      excludes.forEach((exclude) => excludeSet.add(exclude))
    }
    this.exclude = `**/{${[...excludeSet.values()].join(",")}}/**`
  }

  refresh(): void {
    this._onDidChangeTreeData.fire()
  }

  getTreeItem(element: EffitorTreeItem): vscode.TreeItem {
    return element
  }

  /**
   * 获取根数据，或尝试展开某个`vscode.TreeItemCollapsibleState.Collapsed`的`element`时调用
   */
  async getChildren(element?: EffitorTreeItem): Promise<EffitorTreeItem[]> {
    // 获取工作区根目录, 暂且只处理一个工作区
    const workspace = vscode.workspace.workspaceFolders?.[0]
    if (!workspace) {
      return []
    }
    if (element) {
      if (element.resourceUri) {
        // 获取当前目录相对于工作区根目录的相对路径
        const basePath = path.relative(workspace.uri.fsPath, element.resourceUri.fsPath)
        // 找当前目录内的md文件
        const uris = await vscode.workspace.findFiles(
          path.join(basePath, "**/*.{md,et}"),
          this.exclude,
        )
        return this._parseChildren(uris, element.resourceUri)
      }
    } else {
      // 找工作区内的所有md文件，展示顶层目录和文件
      const uris = await vscode.workspace.findFiles(this.include, this.exclude)
      return this._parseChildren(uris, workspace.uri)
    }
    return []
  }

  /**
   * 处理找到的文件
   * @param files
   * @param baseUri 基准目录路径, 返回该目录下含有md文件的子目录，以及其直接md子文件
   * @returns TreeItem 先目录后文件
   */
  private _parseChildren(files: vscode.Uri[], baseUri: vscode.Uri) {
    // 基准目录下的文件
    const dirUris: vscode.Uri[] = []
    // 基准目录下内部含md文件的子目录
    const fileUris: vscode.Uri[] = []
    // 目录去重
    const dirMap: Record<string, string> = {}
    // vscode.workspace.findFiles的结果可能是无序的
    files.sort((a, b) => a.fsPath.localeCompare(b.fsPath))
    for (const file of files) {
      const parts = path.relative(baseUri.fsPath, file.fsPath).split(path.sep)
      if (parts.length <= 1) {
        fileUris.push(file)
      } else {
        const firstDir = parts[0]!
        if (!dirMap[firstDir]) {
          dirMap[firstDir] = firstDir
          dirUris.push(vscode.Uri.joinPath(baseUri, firstDir))
        }
      }
    }
    return dirUris
      .map(EffitorTreeItem.uriToTreeItem)
      .concat(fileUris.map(EffitorTreeItem.uriToTreeItem))
  }
}
