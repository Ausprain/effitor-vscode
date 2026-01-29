export const enum CONSTANTS {
  EXTENSION_ID = "effitor-vscode",
  EFFITOR_HOST_DIV_ID = "effitor-host",
  PREVIEW_VIEW_TYPE = "effitor-vscode.previewView",
  EDITOR_VIEW_TYPE = "effitor-vscode.editorView",
  COMMAND_PREVIEW = "effitor-vscode.preview",
  COMMAND_OPEN_FILE = "effitor-vscode.openFile",
  VIEW_CONTAINER_ID = "effitor-explorer",
  VIEW_TREE_VIEW_ID = "effitor-treeView",
}

export const debounce = (fn: Function, delay: number) => {
  let timeoutId: ReturnType<typeof setTimeout>
  return function debounce(this: any, ...args: any[]) {
    clearTimeout(timeoutId)
    timeoutId = setTimeout(() => fn.apply(this, args), delay)
  }
}
