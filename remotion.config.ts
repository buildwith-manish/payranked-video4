import {createRequire} from 'node:module';
import path from 'node:path';
import {Config} from '@remotion/cli/config';

// Rooted at package.json (not import.meta.url): Remotion compiles this config to CJS, where import.meta.url is undefined.
const require = createRequire(path.resolve(process.cwd(), 'package.json'));
const {DefinePlugin} = require('webpack') as {DefinePlugin: new (defs: Record<string, string>) => unknown};

// PNG frames: no JPEG artifacts or banding in dark gradients.
Config.setVideoImageFormat('png');
Config.setOverwriteOutput(true);
// Map tiles, fonts and big data can be slow on a CI runner: give delayRender room.
Config.setDelayRenderTimeoutInMilliseconds(120000);
// `import ... from 'ios-motion-kit'` resolves to the kit submodule (tsconfig.json has the matching path).
// Also inline MAP_COUNTDOWN so `MAP_COUNTDOWN=1 npx remotion ...` reaches src/flags.ts in the browser bundle.
Config.overrideWebpackConfig((config) => ({
  ...config,
  plugins: [
    ...(config.plugins ?? []),
    new DefinePlugin({'process.env.MAP_COUNTDOWN': JSON.stringify(process.env.MAP_COUNTDOWN ?? '')}) as never,
  ],
  resolve: {
    ...config.resolve,
    alias: {...(config.resolve?.alias ?? {}), 'ios-motion-kit': path.resolve(process.cwd(), 'kit/src/kit')},
  },
}));
