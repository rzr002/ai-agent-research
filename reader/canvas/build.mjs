import {build} from 'esbuild';
import {execFileSync} from 'node:child_process';
import {appendFile, readFile, readdir} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const sdkRoot = path.join(here, 'node_modules/@excalidraw/excalidraw/dist/prod');

// The SDK builds canvas FontFace sources at runtime. Resolve its font paths at
// build time so the local viewer also works when opened as an offline HTML file.
let commonHan = {};
try {
  const compacted = execFileSync('python3', [path.join(here, 'compact_fonts.py'), path.join(sdkRoot, 'fonts/Xiaolai')],
    {maxBuffer:25 * 1024 * 1024, encoding:'utf8'});
  commonHan = JSON.parse(compacted);
} catch (error) {
  console.warn('FontTools and Brotli are needed for the compact build. Embedding the original SDK fonts instead.');
}
// The view renders Excalifont with its Xiaolai fallback. Other editor-only typeface
// descriptors get the smallest Excalifont subset, keeping their disabled paths offline.
const unusedFace = (await readFile(path.join(sdkRoot, 'fonts/Excalifont/Excalifont-Regular-623ccf21b21ef6b3a0d87738f77eb071.woff2'))).toString('base64');
const inlineFonts = {
  name: 'offline-canvas-fonts',
  setup(builder) {
    builder.onLoad({filter:/[/\\]@excalidraw[/\\]excalidraw[/\\]dist[/\\]prod[/\\]chunk-[A-Z0-9]+\.js$/}, async args => {
      const original = await readFile(args.path, 'utf8');
      const uris = [...new Set(original.match(/\.\/fonts\/[\w/-]+\.woff2/g) || [])];
      if (!uris.length) return;
      const encoded = new Map(await Promise.all(uris.map(async uri => [uri,
        'data:font/woff2;base64,' + (uri.includes('/Excalifont/') || uri.includes('/Xiaolai/') ?
          commonHan[path.basename(uri)] || (await readFile(path.resolve(sdkRoot, uri))).toString('base64') : unusedFace)])));
      return {contents:original.replace(/\.\/fonts\/[\w/-]+\.woff2/g, uri => encoded.get(uri)),
        resolveDir:path.dirname(args.path), loader:'js'};
    });
  },
};

// The embedded editor is read-only and runs in Chinese. Mermaid insertion,
// font subsetting for image export, and other language packs are editor-only.
const viewerOnly = {
  name:'read-only-viewer',
  setup(builder) {
    builder.onResolve({filter:/^@excalidraw\/mermaid-to-excalidraw$|^\.\/subset-(?:worker|shared)\.chunk\.js$/}, args =>
      ({path:args.path, namespace:'viewer-unused'}));
    builder.onLoad({filter:/.*/, namespace:'viewer-unused'}, () => ({contents:'export default {};'}));
    builder.onResolve({filter:/^\.\/locales\/.+\.js$/}, args => {
      if (!/^\.\/locales\/(?:en-|zh-CN-|percentages-)/.test(args.path)) return {path:args.path,namespace:'viewer-unused'};
    });
  },
};
const output = await build({absWorkingDir:here, entryPoints:['board.jsx'], bundle:true, outfile:'dist/board.js', format:'iife', metafile:true,
  conditions:['production'], minify:true, legalComments:'eof', target:'es2022', loader:{'.woff2':'dataurl'},
  define:{'process.env.NODE_ENV':'"production"'}, plugins:[inlineFonts,viewerOnly], logLevel:'info'});

// Include notices in the JS itself so they also travel with the offline HTML.
const notices = [await readFile(path.join(here, 'NOTICE.txt'), 'utf8')];
const included = new Set();
for (const input of Object.keys(output.metafile.inputs)) {
  const pkg = input.match(/^(.*node_modules\/(?:@[^/]+\/)?[^/]+)/)?.[1];
  if (!pkg || included.has(pkg)) continue;
  included.add(pkg);
  const directory = path.join(here, pkg);
  const manifest = JSON.parse(await readFile(path.join(directory, 'package.json'), 'utf8'));
  if (manifest.name === '@excalidraw/excalidraw') continue;
  const file = (await readdir(directory)).find(name => /^(?:license|licence|copying)(?:\.(?:txt|md))?$/i.test(name));
  const details = file ? await readFile(path.join(directory, file), 'utf8') : manifest.license || '';
  notices.push(`${manifest.name}@${manifest.version}\n${details}`);
}
await appendFile(path.join(here, 'dist/board.js'), '\n/*!\n' + notices.join('\n\n').replaceAll('*/', '* /') + '\n*/\n');
