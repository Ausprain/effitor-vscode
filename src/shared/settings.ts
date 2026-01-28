/**
 * 扩展配置项
 */

export interface VSEffitorSettings extends TopLevelSettings {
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
  /** 自动保存间隔 (毫秒), 默认5000, 最小值为2000 */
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
  backgroundPrevew?: boolean
}
export interface ExplorerSettings {
  /** 是否禁用activity bar导览side bar */
  disabled?: boolean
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
