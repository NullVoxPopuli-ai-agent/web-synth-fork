import Component from "@glimmer/component";
import { tracked } from "@glimmer/tracking";
import { service } from "@ember/service";

import LinkSvg from "@material-symbols/svg-600/outlined/link.svg";
import { Button } from "nvp.ui/button";
import { Dialog } from "nvp.ui/dialog";

import { Icon } from "#components/icon.gts";
import { toLink } from "#files/share.ts";
import { isDefaultTable } from "#serum/document.ts";

import type PatchService from "#services/patch.ts";

/** Some chat apps cut off what is longer */
const LONG = 2000;

/** Puts the whole sound in a link */
export class Share extends Component {
  @service declare patch: PatchService;

  @tracked link: string | undefined;
  @tracked isTooLong = false;
  @tracked isCopied = false;

  /** The sound files that the other person needs as well */
  get files() {
    return this.patch.compiled.files.filter(
      ({ path, samples, sfz }) => !samples && !sfz && !isDefaultTable(path),
    );
  }

  get length() {
    const { length } = this.link ?? "";

    return length > LONG ? length.toLocaleString("en-US") : undefined;
  }

  open = async (open: () => void) => {
    this.link = undefined;
    this.isTooLong = false;
    this.isCopied = false;
    open();

    const { origin, pathname, search } = window.location;
    const link = await toLink(this.patch.file, `${origin}${pathname}${search}`);

    if (this.isDestroying) return;
    this.link = link;
    this.isTooLong = link === undefined;
  };

  copy = async () => {
    if (!this.link) return;

    try {
      await navigator.clipboard.writeText(this.link);
      if (!this.isDestroying) this.isCopied = true;
    } catch {
      // the browser does not allow it, and the link can still be selected
    }
  };

  select = (event: Event) => {
    if (event.target instanceof HTMLInputElement) event.target.select();
  };

  <template>
    <Dialog as |d|>
      <Button data-test-share {{d.focusOnClose}} @onClick={{fn this.open d.open}}>
        <:start><Icon @svg={{LinkSvg}} /></:start>
        <:text>Share</:text>
      </Button>
      <d.Dialog class="share" @title="Share this sound">
        {{#if this.isTooLong}}
          <p>
            This sound has its own wavetable inside, which is too large for a link. Save it, or
            export it as a file.
          </p>
        {{else if this.link}}
          <p>The whole sound is in this link. Nothing is uploaded.</p>
          <div class="link">
            <input readonly aria-label="Link" value={{this.link}} {{on "focus" this.select}} />
            <Button @variant="primary" @onClick={{this.copy}}>
              {{if this.isCopied "Copied" "Copy"}}
            </Button>
          </div>
          {{#if this.length}}
            <p>It has {{this.length}} characters, and some chat apps cut off long links.</p>
          {{/if}}
          {{#if this.files.length}}
            <p>These sound files are not in the link. The other person needs them in their own Serum
              2 folder, and else hears a basic wavetable or nothing in their place:</p>
            <ul>
              {{#each this.files as |file|}}<li><code>{{file.path}}</code></li>{{/each}}
            </ul>
          {{/if}}
        {{/if}}
      </d.Dialog>
    </Dialog>

    <style scoped>
      .share {
        --dialog-width: 40rem;
      }

      p {
        margin: 0.4rem 0;
      }

      .link {
        display: flex;
        gap: 0.5rem;
      }

      input {
        flex: 1;
        min-width: 0;
        height: 2.2rem;
        padding: 0 0.6rem;
        font: inherit;
        color: inherit;
        background: #0a1020;
        border: 1px solid var(--app-line);
        border-radius: 0.3rem;
      }

      ul {
        padding-left: 1.2rem;
        margin: 0.4rem 0;
      }
    </style>
  </template>
}
