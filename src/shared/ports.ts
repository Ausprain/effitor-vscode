import type { MessageData } from "@/shared/ipc";
import type { EditorSettings, PreviewSettings, TopLevelSettings } from "./settings";

interface ReadyMessage extends MessageData {
  type: "ready";
}

/**
 * markdown预览webview与vscode通信ipc消息定义
 */
namespace PreviewMessage {
  /* ----------------------------------- preview webview send ----------------------------------- */
  export interface Ready extends ReadyMessage {
    type: "ready";
  }
  /* ----------------------------------- preview webview receive ----------------------------------- */
  export interface UpdateConfig extends MessageData, PreviewSettings, TopLevelSettings {
    type: "updateConfig";
  }
  export interface UpdateContent extends MessageData {
    type: "updateContent";
    filePath: string;
    content: string;
  }
  export interface ChangeDocument extends MessageData {
    type: "changeDocument";
    filePath: string;
    content: string;
  }
}
/**
 * 自定义编辑器webview与vscode通信ipc消息定义
 */
namespace EditorMessage {
  /* ----------------------------------- editor webview send ----------------------------------- */
  export interface Ready extends ReadyMessage {
    type: "ready";
  }
  export interface UpdateDocument extends MessageData {
    type: "updateDocument";
    content: string;
  }
  /* ----------------------------------- editor webview receive ----------------------------------- */
  export interface UpdateConfig extends MessageData, EditorSettings, TopLevelSettings {
    type: "updateConfig";
  }
  export interface UpdateContent extends MessageData {
    type: "updateContent";
    filePath: string;
    content: string;
  }
}
/**
 * 自定义explorer与vscode通信ipc消息定义
 */
// namespace ExplorerMessage {}

/** vscode -> preview webview */
export type PreviewReceiveMessages =
  | PreviewMessage.UpdateConfig
  | PreviewMessage.UpdateContent
  | PreviewMessage.ChangeDocument;
/** preview webview -> vscode */
export type PreviewSendMessages = PreviewMessage.Ready;
/** vscode -> editor webview */
export type EditorReceiveMessages = EditorMessage.UpdateConfig | EditorMessage.UpdateContent;
/** editor webview -> vscode */
export type EditorSendMessages = EditorMessage.Ready | EditorMessage.UpdateDocument;

// export type ExplorerReceiveMessages = never;
// export type ExplorerSendMessages = never;
