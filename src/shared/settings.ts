/**
 * 扩展配置项
 */

export interface ExtensionSettings extends TopLevelSettings {
  editor?: EditorSettings
  preview?: PreviewSettings
  explorer?: ExplorerSettings
}

export interface TopLevelSettings {
  /** 强制插件颜色模式 （缺省时跟随vscode主题） */
  colorScheme?: "dark" | "light"
}
export interface EffitorSettings {
  /** effitor 编辑器配置 */
  effitor?: {}
}
export interface EditorSettings extends EffitorSettings {
  /** 每次编辑后多少毫秒自动保存, 最小值为1000；未设置时不会自动保存，须手动保存才会写入磁盘 */
  autoSave?: number
  /**
   * 粘贴图片/音/视频时，文件保存目录;
   * 占位符:
   * - `${workspace}`: 工作区根目录;
   * - `${file}`: 当前文件所在目录;
   */
  assetsDir?: string
}
export interface PreviewSettings extends EffitorSettings {
  /** 每次编辑延迟多久渲染（防抖），默认500ms */
  updateTimeout?: number
  /** 连续编辑时多久强制渲染（节流），大于previewTimeout才有效, 默认1500ms */
  updateInterval?: number
  /**
   * 当预览webview不可见时（后台）是否依然渲染当前活跃的markdown, 默认true；
   * 当设置为false时，每次将preview页面置于后台（不可见）后，都会卸载，在再次可见时重新渲染
   */
  backgroundPreview?: boolean
}
export interface ExplorerSettings {
  /**
   * 是否允许通过Effitor打开.md文件；默认为false；
   * Effitor的md互转功能依赖于插件实现，它不是完全无损的，对于已有内容的md文件，通过Effitor打开后再保存，
   * 即使没有编辑，内容也可能发生改变。
   * 当设定为false时（默认），只允许用Effitor打开后缀名为.et的文本文件，.md依旧通过vscode默认编辑器打开。
   * 但无论如何，explorer始终会显示工作区下的.md,.et文件
   */
  allowMarkdown?: boolean
  /**
   * 指定从哪些目录中查找markdown文件，默认查找当前工作区;
   * 每一项必须是从工作区根目录开始的路径，如`docs, dir/docs`
   */
  includes?: string[]
  /**
   * 查找markdown文件排除的目录，该配置的语义是从includes中排除,
   * 以下目录始终递归排除
   * ```
   * node_modules,
   * target,
   * build,
   * vendor,
   * venv,
   * .venv,
   * __pycache__,
   * dist,
   * .git
   * ```
   */
  excludes?: string[]
}
