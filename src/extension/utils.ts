import { getIpc, type MessageData } from "@/shared/ipc";
import * as vscode from "vscode";

export const getNonce = (): string => {
  let text = "";
  const possible = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  for (let i = 0; i < 32; i++) {
    text += possible.charAt(Math.floor(Math.random() * possible.length));
  }
  return text;
};

export const isDarkTheme = (): boolean => {
  const themeKind = vscode.window.activeColorTheme.kind;
  return (
    themeKind === vscode.ColorThemeKind.Dark || themeKind === vscode.ColorThemeKind.HighContrast
  );
};

export const getIpcMain = <S extends MessageData, R extends MessageData>(
  webview: vscode.Webview,
  disposables: vscode.Disposable[],
) => {
  return getIpc<S, R>(
    data => webview.postMessage(data),
    listener => webview.onDidReceiveMessage(listener, undefined, disposables),
  );
};
