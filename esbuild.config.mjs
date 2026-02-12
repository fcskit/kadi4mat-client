import * as esbuild from 'esbuild';

const args = process.argv.slice(2);
const format = args.find(arg => arg.startsWith('--format='))?.split('=')[1] || 'esm';
const watch = args.includes('--watch');

const commonConfig = {
  entryPoints: ['src/index.ts'],
  bundle: true,
  sourcemap: true,
  platform: 'neutral', // Works in both Node and browser
  target: ['es2020'],
  external: ['fs', 'path'], // Node.js built-ins (for config.ts)
  logLevel: 'info',
};

const config = {
  ...commonConfig,
  format,
  outdir: `dist/${format}`,
  outExtension: { '.js': format === 'cjs' ? '.cjs' : '.js' },
};

async function build() {
  if (watch) {
    const context = await esbuild.context(config);
    await context.watch();
    console.log(`Watching for changes (${format})...`);
  } else {
    await esbuild.build(config);
    console.log(`Build complete (${format})`);
  }
}

build().catch((error) => {
  console.error('Build failed:', error);
  process.exit(1);
});
