import type { EditorPlugin, Effitor } from "effitor"

export interface CreateEffitorOptions {
  type: "editor" | "preview"
  onInfo?: (msg: string, type: string) => void
  plugins?: EditorPlugin[]
}

declare global {
  const acquireVsCodeApi: () => {
    postMessage: (message: any) => void
  }
  interface Window {
    __vs_createEffitor: (
      callback: (options: CreateEffitorOptions) => Promise<Effitor>,
    ) => Promise<void>
    readonly __vs_isColorSchemeDark: "light" | "dark"
  }
}

// oxlint-disable-next-line unicorn/require-module-specifiers
