import { defineConfig } from "vite";
import { ember } from "@nullvoxpopuli/ember-vite";
import svgJar from "@svg-jar/plugin/vite";
import { scopedCSS } from "ember-scoped-css/vite";

export default defineConfig({
  plugins: [ember(), svgJar({ target: "ember" }), scopedCSS()],
});
