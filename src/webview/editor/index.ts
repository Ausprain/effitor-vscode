/** custom editor webview 加载的脚本 */
import "../../styles/editor.css"

import type { EditorSendMessages } from "@/shared/ports"
import type { EditorPlugin } from "effitor"

import { CONSTANTS } from "@/shared"
import { type EditorReceiveMessages } from "@/shared/ports"

import { getIpcRenderer } from "../utils"

const host = document.getElementById(CONSTANTS.EFFITOR_HOST_DIV_ID) as HTMLDivElement | null
if (!host) {
  throw new Error("Effitor host not found in the Preview Webview")
}

const ipc = getIpcRenderer<EditorSendMessages, EditorReceiveMessages>()

let autoSave = 0
let autoSaveTimer = 0

const savePlugin: EditorPlugin = {
  name: "save-plugin",
  effector: {
    enforce: "pre",
    onMounted: (ctx) => {
      ctx.hotkeyManager.addActions({
        saveContent: ctx.hotkeyManager.createAction("editor", "save", {
          hotkey: ctx.hotkeyManager.create("KeyS", 8),
          run: (ctx) => {
            const md = ctx.editor.toMarkdown()
            ipc.send({
              type: "updateDocument",
              content: md,
            })
          },
        }),
      })
    },
    afterInputSolver: {
      default: (_ev, ctx) => {
        clearTimeout(autoSaveTimer)
        if (!autoSave) {
          return
        }
        autoSaveTimer = setTimeout(() => {
          ipc.send({ type: "updateDocument", content: ctx.editor.toMarkdown() })
        }, autoSave)
      },
    },
  },
}

window.__vs_createEffitor = async (cb) => {
  const editor = await cb({ type: "editor", plugins: [savePlugin] })
  editor.mount(host)

  ipc.send({ type: "ready" })
  ipc.listen("updateConfig", (data) => {
    editor.setColorScheme(data.colorScheme === "dark")
    if (data.autoSave) {
      autoSave = data.autoSave >= 1000 ? data.autoSave : 1000
    } else {
      autoSave = 0
    }
  })
  ipc.listen("updateContent", (data) => {
    editor.fromMarkdown(data.content)
  })
}
