import {createRequire} from 'node:module';
import path from 'node:path';
import fs from 'node:fs';

// Reuse tsx's installed parser. Parse and resolve only, never execute a script.
const require = createRequire(process.argv[3] || import.meta.url);
let build;
try {
  ({build} = createRequire(require.resolve('tsx'))('esbuild'));
} catch {
  throw new Error('Share import checking requires the locked dependencies; run npm ci --ignore-scripts in ebug-creator');
}
const entries = JSON.parse(await new Promise(resolve => {
  let text = '';
  process.stdin.setEncoding('utf8');
  process.stdin.on('data', chunk => { text += chunk; });
  process.stdin.on('end', () => resolve(text));
}));
const dependencies = [];
const skillRoot = fs.realpathSync(process.argv[2]);
function dependencyGap(resolved, specifier) {
  const relative = path.relative(skillRoot, resolved);
  if (relative === '..' || relative.startsWith('..' + path.sep) || path.isAbsolute(relative)) {
    return 'Missing or external script dependency: ' + specifier;
  }
  if (relative.split(path.sep).some(part => ['node_modules', '.git', '__pycache__'].includes(part.toLowerCase())) ||
      ['.pyc', '.sha256'].includes(path.extname(resolved).toLowerCase()) ||
      ['corpus-compiled.json', 'share-manifest.json'].includes(path.basename(resolved).toLowerCase())) {
    return 'Script dependency is excluded from archive: ' + specifier;
  }
}
try {
  await build({
    entryPoints: entries,
    bundle: true,
    write: false,
    outdir: 'unused-share-analysis',
    format: 'esm',
    platform: 'node',
    packages: 'external',
    logLevel: 'silent',
    plugins: [{
      name: 'share-imports',
      setup(builder) {
        builder.onResolve({filter: /.*/}, async args => {
          if (args.kind === 'entry-point' || args.pluginData?.shareResolution) return;
          if (path.isAbsolute(args.path) || /^file:/i.test(args.path)) {
            return {errors: [{text: 'Absolute script dependency is not portable: ' + args.path}]};
          }
          if (!args.path.startsWith('.')) return;
          const lexicalGap = dependencyGap(path.resolve(args.resolveDir, args.path), args.path);
          if (lexicalGap) return {errors: [{text: lexicalGap}]};
          const result = await builder.resolve(args.path, {
            resolveDir: args.resolveDir,
            kind: args.kind,
            pluginData: {shareResolution: true},
          });
          if (result.errors.length) return {errors: result.errors};
          const resolved = fs.realpathSync(result.path);
          const resolvedGap = dependencyGap(resolved, args.path);
          if (resolvedGap) return {errors: [{text: resolvedGap}]};
          dependencies.push({source: args.importer, specifier: args.path, resolved: result.path});
          return {path: resolved};
        });
      },
    }],
  });
  process.stdout.write(JSON.stringify(dependencies));
} catch (error) {
  process.stderr.write('Missing or external script dependency, or invalid script syntax: ' +
    (error.errors?.map(item => item.text).join('\n') ?? error.message) + '\n');
  process.exitCode = 1;
}
