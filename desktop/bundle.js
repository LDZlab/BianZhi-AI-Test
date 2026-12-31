import { build } from 'esbuild'
import { join } from 'node:path'
await build({
  entryPoints: ['mcp.js'],
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node24',
  external: ['./bank-store.js','./engine.js', './server.js'],
  banner: {
    js: "import {createRequire as nodeRequire} from 'node:module';const require=nodeRequire(import.meta.url);",
  },
  outfile: join(process.argv[2], 'mcp.js'),
})
