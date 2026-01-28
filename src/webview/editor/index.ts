/** custom editor webview 加载的脚本 */
import "../../styles/editor.css";

import { CONSTANTS } from "@/shared";
import { getIpcRenderer } from "../utils";
import type { EditorSendMessages } from "@/shared/ports";
import { type EditorReceiveMessages } from "@/shared/ports";

const host = document.getElementById(CONSTANTS.EFFITOR_HOST_DIV_ID) as HTMLDivElement | null;
if (!host) {
  throw new Error("Effitor host not found in the Preview Webview");
}

const ipc = getIpcRenderer<EditorSendMessages, EditorReceiveMessages>();

window.__vs_createEffitor = async cb => {
  const editor = await cb({ type: "editor" });
  editor.mount(host);

  ipc.send({ type: "ready" });
  ipc.listen("updateConfig", data => {
    editor.setColorScheme(data.colorScheme === "dark");
  });
  ipc.listen("updateContent", data => {
    editor.fromMarkdown(data.content);
  });
};
