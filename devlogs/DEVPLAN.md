# VSCode Extension for Effitor

## prer

本文档名词解释

> effitor：指运行在对应webview中的`effitor`编辑器实例  
> webview端：指vscode中扩展打开的面板里的webview运行时（iframe），在这里有预览markdown的`preview`和自定义编辑器`editor`  
> vscode端：此扩展在vscode中的运行时

## IPC封装

## 开发细节

### Markdown Preview by Effitor

#### contributes

```json
// package.json
"contributes": {
  "commands": [
    {
      "command": "effitor-vscode.preview",
      "title": "Preview by Effitor",
      "icon": "$(eye)"    // 使用vscode内置图标, 语法: $(identifier)
    }
  ],
  "menus": {
    // 编辑器右上角菜单添加preview按钮, 图标在commands中定义
    "editor/title": [
      {
        "command": "effitor-vscode.preview",
        "group": "navigation",
        "when": "editorLangId == markdown"
      }
    ]
  }
}
```

#### 文档同步

##### 1. 当前渲染的文档更新内容

> `onDidChangeTextDocument` -> 防抖发送`updateContent` -> webview端更新（全量渲染markdown，不带撤回）

##### 2. 用户切换active editor

> `onDidChangeActiveTextEditor` -> 立即发送`changeDocument` -> webview端防抖更新（全量渲染markdown，不带撤回）

```ts
// extension.ts
vscode.window.onDidChangeActiveTextEditor(
  e => {
    if (e?.document.languageId === "markdown") {
      EffitorPreviewPanel.createOrShow(context.extensionUri, e.document);
      // create or show 内关键逻辑
      // 如果已有panel，reveal；
      // 判断document及document.version是否改变 -> 更新
    }
  },
  undefined,
  context.subscriptions,
);
```

##### 3. 文件重命名

> `onDidRenameFiles` -> 判断该文件是否正在被effitor预览 -> 立即发送`changeFileName` -> 更新webview面板标题

##### 4. 文件删除

#### [Preview UX](#preview-ux-1)

### Markdown Editing in Effitor

#### 前言

effitor被设计为以WYSIWYG方式编辑富文本，原生不支持markdown局部渲染；如果没有中间件支持，每次从effitor富文本输出到markdown，都是全量的。

因此在此扩展中，用户应该要么通过vscode编辑器编辑markdown，然后通过effitor预览；要么仅使用effitor以富文本方式编辑markdown，同时不要用vscode内置编辑器来编辑该markdown文件。
当然硬要编辑也可以，只是每次都会进行全量的转换，如果是大文档（>10万字符），性能将会变得糟糕。

因此此扩展还提供了 `Markdown Files Explorer` 侧边栏；通过vscode原生`Explorer`打开的markdown文件，会以vscode内置编辑器打开；通过此侧边栏打开的markdown文件，会以effitor打开。

#### 文档同步

##### 在vscode端操作

> 打开、编辑、保存、关闭、删除

###### 在vscode内置编辑器中编辑

> `onDidChangeTextDocument` -> 防抖发送`updateContent` -> effitor全量更新（带撤回）

###### 在vscode内置编辑器中按下保存

> `onDidSaveTextDocument` -> 立即发送`updateContent` -> effitor全量更新（带撤回）

##### 在webview端操作

> 1. 文本编辑、保存
> 2. 插入媒体（图片、音视频）

###### 在effitor编辑

> 默认不进行文档同步，或通过定时器来定时保存

###### 在effitor保存

> 保存（手动按下，或定时保存）-> 立即发送`saveDocument` -> vscode创建一个edit，全量更新document, 然后save

```ts
const edit = new vscode.WorkspaceEdit();
edit.replace(
  document.uri,
  new vscode.Range(0, 0, document.lineCount, document.lineAt(document.lineCount - 1).text.length),
  newContent,
);

// 应用编辑
await vscode.workspace.applyEdit(edit);
await vscode.workspace.save(document.uri);
```

###### 在effitor粘贴文件

### Markdown Files Explorer

### Configuration

#### 配置如何传递给webview

1. 通过ipc
2. 通过设置webview的html时，添加一个script，给webview设置一个全局变量，将配置的json赋给这个变量
3.

### UX 优化细节

#### Preview UX

- [x] preview时不要获取焦点
- [x] preview与活跃编辑器在同一列时不要reveal
- [ ] 跟随滚动

##### preview的panel不获取焦点

```ts
// 创建时
const panel = vscode.window.createWebviewPanel(
  "viewType",
  "panel title",
  {
    // 在哪一列显示，有活跃编辑器就在其右侧，无则在第一列
    viewColumn: vscode.window.activeTextEditor?.viewColumn ? vscode.ViewColumn.Beside : vscode.ViewColumn.One,
    preserveFocus: true, // 预览webview不要获取焦点
  },
  {
    enableScripts: true,
    // localResourceRoots: [extensionUri],  // 指定webview能从哪里加载资源，默认是扩展安装目录和当前工作区，因此不用设置
    retainContextWhenHidden: true, // webview保活
  },
)
// reveal时
panel.reveal(viewColumn?: vscode.ViewColumn, preserveFocus?: boolean)
```

##### 判断活跃编辑器是否同一列

```ts
// 活跃编辑器事件，拿到新的活跃编辑器所在列
vscode.window.onDidChangeActiveTextEditor(e => {
  e.viewColumn
})

// 获取panel所在列
const panel = vscode.window.createWebviewPanel(...)
panel.viewColumn
```

##### 跟随滚动

#### Custom Editor UX

- [ ] 将vscode部分全局快捷键（如ctrl+shift+p，ctrl+p）等透传到iframe外

# 附录

## 需要在effitor解决的问题

- [ ] 超链接的页内跳转（如引用某个标题）和页外跳转
- [ ]

## 所有vscode内置监听器

```ts
vscode.tasks
onDidStartTask: Event<TaskStartEvent>;
onDidEndTask: Event<TaskEndEvent>;
onDidStartTaskProcess: Event<TaskProcessStartEvent>;
onDidEndTaskProcess: Event<TaskProcessEndEvent>;

vscode.env
onDidChangeTelemetryEnabled: Event<boolean>;
onDidChangeShell: Event<string>;
onDidChangeLogLevel: Event<LogLevel>;

vscode.window
onDidChangeActiveTextEditor: Event<TextEditor | undefined>;
onDidChangeVisibleTextEditors: Event<readonly TextEditor[]>;
onDidChangeTextEditorSelection: Event<TextEditorSelectionChangeEvent>;
onDidChangeTextEditorVisibleRanges: Event<TextEditorVisibleRangesChangeEvent>;
onDidChangeTextEditorOptions: Event<TextEditorOptionsChangeEvent>;
onDidChangeTextEditorViewColumn: Event<TextEditorViewColumnChangeEvent>;
onDidChangeVisibleNotebookEditors: Event<readonly NotebookEditor[]>;
onDidChangeActiveNotebookEditor: Event<NotebookEditor | undefined>;
onDidChangeNotebookEditorSelection: Event<NotebookEditorSelectionChangeEvent>;
onDidChangeNotebookEditorVisibleRanges: Event<NotebookEditorVisibleRangesChangeEvent>;
onDidChangeActiveTerminal: Event<Terminal | undefined>;
onDidOpenTerminal: Event<Terminal>;
onDidCloseTerminal: Event<Terminal>;
onDidChangeTerminalState: Event<Terminal>;
onDidChangeTerminalShellIntegration: Event<TerminalShellIntegrationChangeEvent>;
onDidStartTerminalShellExecution: Event<TerminalShellExecutionStartEvent>;
onDidEndTerminalShellExecution: Event<TerminalShellExecutionEndEvent>;
onDidChangeWindowState: Event<WindowState>;
onDidChangeActiveColorTheme: Event<ColorTheme>;

vscode.workspace
onDidChangeWorkspaceFolders: Event<WorkspaceFoldersChangeEvent>;
onDidOpenTextDocument: Event<TextDocument>;
onDidCloseTextDocument: Event<TextDocument>;
onDidChangeTextDocument: Event<TextDocumentChangeEvent>;
onDidSaveTextDocument: Event<TextDocument>;
onDidChangeNotebookDocument: Event<NotebookDocumentChangeEvent>;
onDidSaveNotebookDocument: Event<NotebookDocument>;
onDidOpenNotebookDocument: Event<NotebookDocument>;
onDidCloseNotebookDocument: Event<NotebookDocument>;
onDidCreateFiles: Event<FileCreateEvent>;
onDidDeleteFiles: Event<FileDeleteEvent>;
onDidRenameFiles: Event<FileRenameEvent>;
onDidChangeConfiguration: Event<ConfigurationChangeEvent>;
onDidGrantWorkspaceTrust: Event<void>;

vscode.languages
onDidChangeDiagnostics: Event<DiagnosticChangeEvent>;

vscode.debug
onDidChangeActiveDebugSession: Event<DebugSession | undefined>;
onDidStartDebugSession: Event<DebugSession>;
onDidReceiveDebugSessionCustomEvent: Event<DebugSessionCustomEvent>;
onDidTerminateDebugSession: Event<DebugSession>;
onDidChangeBreakpoints: Event<BreakpointsChangeEvent>;
onDidChangeActiveStackItem: Event<DebugThread | DebugStackFrame | undefined>;

vscode.extensions
onDidChange: Event<void>;

vscode.lm.
onDidChangeChatModels: Event<void>;

```
