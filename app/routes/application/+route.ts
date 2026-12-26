import Route from "@ember/routing/route";
import { service } from "@ember/service";

import type FilesService from "#services/files.ts";
import type LibraryService from "#services/library.ts";
import type MidiService from "#services/midi.ts";
import type SynthService from "#services/synth.ts";

export default class ApplicationRoute extends Route {
  @service declare files: FilesService;
  @service declare library: LibraryService;
  @service declare midi: MidiService;
  @service declare synth: SynthService;

  async beforeModel() {
    // not awaited: the browser can show a permission prompt, and the app works without a controller
    void this.midi.connect();
    void this.synth.start();

    await this.files.load();
    await this.library.load();
  }
}
