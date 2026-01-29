/**
 * custom editor, preview 的webview都通过加载此脚本（module）来创建编辑器；
 * 此脚本通过 window.__vs_EffitorCreated 来挂载编辑器
 */

import "@effitor/themes/default/index.css"

import { EtListItemElement } from "@effitor/plugin-list"
import { EtTableCellElement } from "@effitor/plugin-table"
import type { EditorPlugin } from "effitor"
import { Effitor, EtParagraphElement } from "effitor"
import {
  // useCounterAssist,
  useDialogAssist,
  useDropdownAssist,
  useMessageAssist,
  usePopupAssist,
} from "effitor/assists"
import {
  useBlockquotePlugin,
  useCodePlugin,
  useHeadingPlugin,
  useLinkPlugin,
  useListPlugin,
  useMarkPlugin,
  useMediaPlugin,
  useTablePlugin,
} from "effitor/plugins"

const buintinPlugins: EditorPlugin[] = [
  useMarkPlugin({
    needMarkEffectElementCtors: [EtListItemElement, EtTableCellElement, EtParagraphElement],
  }),
  useHeadingPlugin(),
  useListPlugin(),
  useLinkPlugin({
    needLinkEffectElementCtors: [EtListItemElement, EtTableCellElement],
  }),
  useMediaPlugin(),
  await useCodePlugin({
    // shikiOptions: {
    //   langs: [
    //     () => import("@shikijs/langs/applescript"),
    //     () => import("@shikijs/langs/bash"),
    //     () => import("@shikijs/langs/bat"),
    //     () => import("@shikijs/langs/c"),
    //     () => import("@shikijs/langs/csharp"),
    //     () => import("@shikijs/langs/cpp"),
    //     () => import("@shikijs/langs/cmake"),
    //     () => import("@shikijs/langs/cmd"),
    //     () => import("@shikijs/langs/css"),
    //     () => import("@shikijs/langs/csv"),
    //     () => import("@shikijs/langs/cypher"),
    //     () => import("@shikijs/langs/d"),
    //     () => import("@shikijs/langs/dart"),
    //     () => import("@shikijs/langs/diff"),
    //     () => import("@shikijs/langs/docker"),
    //     () => import("@shikijs/langs/dockerfile"),
    //     () => import("@shikijs/langs/dotenv"),
    //     () => import("@shikijs/langs/go"),
    //     () => import("@shikijs/langs/groovy"),
    //     () => import("@shikijs/langs/html"),
    //     () => import("@shikijs/langs/http"),
    //     () => import("@shikijs/langs/java"),
    //     () => import("@shikijs/langs/javascript"),
    //     () => import("@shikijs/langs/json"),
    //     () => import("@shikijs/langs/json5"),
    //     () => import("@shikijs/langs/jsonc"),
    //     () => import("@shikijs/langs/jsx"),
    //     () => import("@shikijs/langs/kotlin"),
    //     () => import("@shikijs/langs/latex"),
    //     () => import("@shikijs/langs/less"),
    //     () => import("@shikijs/langs/markdown"),
    //     () => import("@shikijs/langs/mdx"),
    //     () => import("@shikijs/langs/nginx"),
    //     () => import("@shikijs/langs/objective-c"),
    //     () => import("@shikijs/langs/perl"),
    //     () => import("@shikijs/langs/php"),
    //     () => import("@shikijs/langs/ps1"),
    //     () => import("@shikijs/langs/python"),
    //     () => import("@shikijs/langs/r"),
    //     () => import("@shikijs/langs/ruby"),
    //     () => import("@shikijs/langs/rust"),
    //     () => import("@shikijs/langs/sass"),
    //     () => import("@shikijs/langs/scss"),
    //     () => import("@shikijs/langs/shell"),
    //     () => import("@shikijs/langs/spl"),
    //     () => import("@shikijs/langs/svelte"),
    //     () => import("@shikijs/langs/swift"),
    //     () => import("@shikijs/langs/toml"),
    //     () => import("@shikijs/langs/tsx"),
    //     () => import("@shikijs/langs/typescript"),
    //     () => import("@shikijs/langs/vb"),
    //     () => import("@shikijs/langs/vue"),
    //     () => import("@shikijs/langs/wasm"),
    //     () => import("@shikijs/langs/xml"),
    //     () => import("@shikijs/langs/xsl"),
    //     () => import("@shikijs/langs/yaml"),
    //     () => import("@shikijs/langs/zig"),
    //     () => import("@shikijs/langs/zsh"),
    //   ],
    //   alias: {
    //     applescript: "applescript",
    //     bash: "bash",
    //     bat: "bat",
    //     c: "c",
    //     "c#": "csharp",
    //     csharp: "csharp",
    //     "c++": "cpp",
    //     cpp: "cpp",
    //     cmake: "cmake",
    //     cmd: "cmd",
    //     css: "css",
    //     csv: "csv",
    //     cypher: "cypher",
    //     dart: "dart",
    //     diff: "diff",
    //     docker: "docker",
    //     dockerfile: "dockerfile",
    //     dotenv: "dotenv",
    //     go: "go",
    //     groovy: "groovy",
    //     html: "html",
    //     http: "http",
    //     java: "java",
    //     javascript: "javascript",
    //     js: "javascript",
    //     cjs: "javascript",
    //     json: "json",
    //     json5: "json5",
    //     jsonc: "jsonc",
    //     jsx: "jsx",
    //     kotlin: "kotlin",
    //     latex: "latex",
    //     less: "less",
    //     markdown: "markdown",
    //     md: "markdown",
    //     mdx: "mdx",
    //     nginx: "nginx",
    //     "objective-c": "objective-c",
    //     perl: "perl",
    //     php: "php",
    //     ps1: "ps1",
    //     python: "python",
    //     r: "r",
    //     ruby: "ruby",
    //     rust: "rust",
    //     rs: "rust",
    //     sass: "sass",
    //     scss: "scss",
    //     shell: "shell",
    //     spl: "spl",
    //     svelte: "svelte",
    //     swift: "swift",
    //     toml: "toml",
    //     tsx: "tsx",
    //     typescript: "typescript",
    //     ts: "typescript",
    //     cts: "typescript",
    //     vb: "vb",
    //     vue: "vue",
    //     wasm: "wasm",
    //     xml: "xml",
    //     xsl: "xsl",
    //     yaml: "yaml",
    //     yml: "yaml",
    //     zig: "zig",
    //     zsh: "zsh",
    //   },
    // },
  }),
  useTablePlugin(),
  useBlockquotePlugin(),
  {
    name: "effitor-vscode-colortheme",
    effector: {
      onMounted: (ctx) => {
        if (window.__vs_isColorSchemeDark) {
          ;(ctx.root as HTMLElement).classList?.add("Et--dark")
        }
      },
    },
  },
]

window.__vs_createEffitor?.(async ({ type, onInfo, plugins }) => {
  let assists = []
  if (type === "preview") {
    assists = [useDialogAssist(), usePopupAssist()]
  } else {
    assists = [
      useDialogAssist(),
      useDropdownAssist(),
      useMessageAssist(
        // TODO 将effitor中的消息透传到vscode的内置消息窗口提示
        onInfo
          ? {
              render: (msg, type) => onInfo(msg, type),
            }
          : void 0,
      ),
      usePopupAssist(),
    ]
  }
  return new Effitor({
    readonly: type === "preview",
    config: {
      AUTO_CREATE_FIRST_PARAGRAPH: false,
    },
    assists,
    plugins: [...buintinPlugins, ...(plugins ?? [])],
  })
})
