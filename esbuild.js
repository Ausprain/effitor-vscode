const esbuild = require("esbuild");

const production = process.argv.includes("--production");
const watch = process.argv.includes("--watch");

/**
 * @type {import('esbuild').Plugin}
 */
const esbuildProblemMatcherPlugin = {
  name: "esbuild-problem-matcher",

  setup(build) {
    build.onStart(() => {
      console.log("[watch] build started");
    });
    build.onEnd(result => {
      result.errors.forEach(({ text, location }) => {
        console.error(`✘ [ERROR] ${text}`);
        console.error(`    ${location.file}:${location.line}:${location.column}:`);
      });
      console.log("[watch] build finished");
    });
  },
};

const main = async () => {
  // ExecSync("npm exec vite build");
  const ctx = await esbuild.context({
    bundle: true,
    entryPoints: ["src/extension/extension.ts"],
    external: ["vscode"],
    format: "cjs",
    logLevel: "silent",
    minify: production,
    outfile: "dist/extension.js",
    platform: "node",
    plugins: [
      /* Add to the end of plugins array */
      esbuildProblemMatcherPlugin,
    ],
    sourcemap: !production,
    sourcesContent: false,
  });
  const webviewCtx = await esbuild.context({
    entryPoints: [
      "src/webview/effitor/index.ts",
      "src/webview/editor/index.ts",
      "src/webview/preview/index.ts",
    ],
    outdir: "dist/webview",
    outbase: "src/webview",
    entryNames: "[dir]",
    assetNames: "assets/[name].[ext]",
    format: "esm",
    platform: "browser",
    bundle: true,
    // Minify: production,
    minify: true,
    plugins: [esbuildProblemMatcherPlugin],
    sourcemap: !production,
    sourcesContent: false,

    loader: {
      ".ttf": "file",
      ".woff": "file",
      ".woff2": "file",
    },
  });

  if (watch) {
    await ctx.watch();
    await webviewCtx.watch();
  } else {
    await ctx.rebuild();
    await ctx.dispose();
    await webviewCtx.rebuild();
    await webviewCtx.dispose();
  }
};

main().catch(error => {
  console.error(error);
  process.exit(1);
});
