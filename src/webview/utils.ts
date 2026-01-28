import type { MessageData } from "@/shared/ipc"

import { getIpc } from "@/shared/ipc"

export const getIpcRenderer = <S extends MessageData, R extends MessageData>() => {
  const vscode = acquireVsCodeApi()
  return getIpc<S, R>(
    (data) => vscode.postMessage(data),
    (listener) => window.addEventListener("message", (event: MessageEvent) => listener(event.data)),
  )
}
