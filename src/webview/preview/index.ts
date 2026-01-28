/** Preview webview 加载的脚本, 非module形式加载 */
import "../../styles/preview.css";

import type { PreviewReceiveMessages, PreviewSendMessages } from "@/shared/ports";

import { CONSTANTS } from "@/shared";
import { getIpcRenderer } from "../utils";

const host = document.getElementById(CONSTANTS.EFFITOR_HOST_DIV_ID) as HTMLDivElement | null;
if (!host) {
  throw new Error("Effitor host not found in the Custom Editor Webview");
}

const ipc = getIpcRenderer<PreviewSendMessages, PreviewReceiveMessages>();

window.__vs_createEffitor = async cb => {
  const editor = await cb({ type: "preview" });
  editor.mount(host);

  ipc.send({ type: "ready" });
  ipc.listen("updateConfig", data => {
    editor.setColorScheme(data.colorScheme === "dark");
  });
  ipc.listen("updateContent", data => {
    console.warn("preview updateContent");
    editor.fromMarkdown(data.content);
  });

  let changeDocumentTimer: number | undefined = void 0;
  ipc.listen("changeDocument", data => {
    console.warn("changeDocument");
    clearTimeout(changeDocumentTimer);
    // changeDocumentTimer = setTimeout(() => {
    editor.fromMarkdown(data.content);
    // }, 100);
  });
};
