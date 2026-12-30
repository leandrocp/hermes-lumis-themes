// Bundles `src/` into `../desktop/plugin.js`, the one plain file Hermes loads: `npm run build`.
import { readFileSync } from "node:fs";
import { build } from "esbuild";

const { version } = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));

await build({
	absWorkingDir: new URL("..", import.meta.url).pathname,
	entryPoints: ["src/plugin.tsx"],
	outfile: "../desktop/plugin.js",
	bundle: true,
	format: "esm",
	target: "es2024",
	jsx: "automatic",
	charset: "utf8",
	// The only modules Hermes gives a plugin.
	external: ["@hermes/plugin-sdk", "react", "react/jsx-runtime"],
	banner: {
		js: `// Lumis themes ${version} for Hermes. Built from dev/src/ by \`npm run build\`: don't edit this file.\n// https://github.com/leandrocp/hermes-lumis-themes`,
	},
});
