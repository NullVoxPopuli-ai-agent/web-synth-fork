import type { TOC } from "@ember/component/template-only";
import type { SvgComponent } from "@svg-jar/plugin/types/ember";

/** As big as the text, in the color of the text */
export const Icon: TOC<{
  Element: SVGSVGElement;
  Args: { svg: SvgComponent };
}> = <template>
  <@svg width="1em" height="1em" fill="currentColor" aria-hidden="true" ...attributes />
</template>;
