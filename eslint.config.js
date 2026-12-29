/**
 * This config simultaneously supports apps, libraries, typescript, etc.
 *
 * but in a way that abstracts the dependencies and configuration
 * out of your project.
 *
 * Handles: (G)TS + (G)JS, QUnit, Supporting Node files
 *          for apps and libraries
 */
import { configs } from "@nullvoxpopuli/eslint-configs";

export default [
  ...configs.ember(import.meta.dirname),
  {
    /**
     * These files do math on arrays, sample by sample, with indexes that are always inside.
     * A check for undefined at each read would cost time on the audio thread.
     */
    files: [
      "app/synth/**/*.ts",
      "app/serum/md5.ts",
      "app/presets/{arcadia-waves,clock-waves,drum-waves,eighties-waves,bounce-render,bounce-waves,engine-waves,foley-render,foley-waves,growl-waves,hyper-waves,palette-render,palette-waves,shred-waves,shred-words,string-waves,voice-render,voice-waves,waves}.ts",
      "app/routes/index/{envelope-panel,filter-view,lfo-editor,path-editor,scope-view,sound-view}.gts",
      "tests/**/*.ts",
    ],
    rules: { "@typescript-eslint/no-non-null-assertion": "off" },
  },
  // your modifications here
  // see: https://eslint.org/docs/user-guide/configuring/configuration-files#how-do-overrides-work
];
