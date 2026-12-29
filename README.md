# web-synth

A wavetable synthesizer for the browser that opens Serum 2 presets, and exports them again.

- 3 oscillators (wavetable, multisample, sample, granular, spectral), a sub and a noise source
- 2 voice filters with all of Serum 2's filter types by name, 4 envelopes, 10 LFOs, 8 macros and a
  modulation matrix with 64 rows. Hover a source, a bound knob or a row, and cables show what moves what
- LFOs that draw a curve or follow a path over a square, with points that can be modulated
- 16 effects in a main rack and two buses
- An arpeggiator and clips with 12 slots each, drawn patterns, swing, and a scale that notes snap to
- Scopes that show the wave after each oscillator, filter, effect and bus, and at the output
- MIDI input with bend, mod wheel, aftertouch and sustain pedal, and MPE
- `.SerumPreset` import and export
- Three things that Serum does not have: see [Extras](#extras)

It is not made by or connected to Xfer Records. The sound is our own code, so a preset sounds close
to Serum and not the same.

## Presets and sound files

A Serum 2 preset has only the names of its wavetables, noises and samples. To hear your presets with
the right sounds, open the preset list and open your `Xfer Records/Serum 2 Presets` folder.

A click on the name of the preset opens the list. In a window of 1280 pixels or wider, it is a tile
beside the synth that you can move, resize and keep open. In a narrower one, it is a dialog.
**Only default shapes** hides the presets that need more than the default wavetable, the sub and the
noise without a file.

The effects, the keyboard, the scopes, the presets, and the arpeggiator with the clips are tiles.
**Arp & clips** and **Scopes** in the top bar open and close theirs. A strip shows at the top of a tile
under the pointer: drag it to move the tile. Drag the gap between two tiles to resize them. The browser
remembers which tiles are open, where they are and their sizes.

There is no server. Everything runs in the browser and stays on your computer:

- In Chrome and Edge, the app reads presets and sounds from the folder on your disk when it needs
  them. It makes no copies, never writes into the folder by itself, and remembers where it is. On your
  next visit, the browser can ask you to allow it again.
- Firefox and Safari only let a page read a folder once, so there the app keeps your presets and the
  sounds that they use in the storage of the browser.
- **Save** keeps a preset in the storage of the browser. **Export** writes a `.SerumPreset` file where
  you want it.

The app changes the document of the preset in place. Everything it does not know stays in the
file, so a preset that you open and export without a change has the same contents.

### What does not work yet

- In clips: bends and fades of single notes, and strummed chords.
- Mapping the three directions of an MPE controller to macros.
- The random and scaling settings of the voice panel.
- New links from a bus to a point of an LFO can't be made here. The ones in a preset do play.

For each preset, the app lists the settings and modulations that it does not know.

Where Serum follows the song of a DAW, there is none here. The first note after a silence is beat 1.

### Extras

These are on the Extras page. While a preset uses one of the first two, the export to Serum is off, and
the app says which one it is. You can still save the preset, or share it.

- **Oscillators into oscillators**: any mix of the other oscillators, the sub and the noise moves the
  phase or the frequency of an oscillator, multiplies it, or syncs it. Two oscillators can also move
  each other. One of them then hears the other 32 samples late.
- **Morph**: one knob, the mod wheel or any other source turns the preset into another one. Two engines
  play, and while one fades into the other, the knobs of both move from the first preset to the second.
- **Share**: a link has the whole sound in it, behind the `#`, which browsers do not send to a server.
  Wavetables and samples from your folder are not in it, only their names.

### Scopes

**Scopes** in the top bar opens a tile that draws the sound. Pick any places in it: an oscillator, the
sub, the noise, a filter, an effect, a bus or the output. Each one shows what comes out of it, with its
level, for all notes together. The left channel is cyan, and the right one is pink where it is different.

- An oscillator shows its sound after its level, its pan and envelope 1. One with its level at 0 that
  only modulates another one is silent here.
- An effect that is off shows the sound that goes past it.
- While a preset morphs, the output has both presets, and all other places only the first.

### MPE

The app notices an MPE controller by itself, when it announces MPE or when two notes at a time come in
on channels of their own. The bend range comes from the preset, which is 48 semitones in most of them.
Set the controller to the same range.

## Development

You need Node.js 24 or newer, and pnpm.

```sh
pnpm install
pnpm dev      # http://localhost:5173
pnpm lint
pnpm test
pnpm build
```

## How it fits together

- `app/serum` reads and writes `.SerumPreset` files, and `compile.ts` turns one into a patch for the
  engine, with a report of what the engine cannot play.
- `app/synth` is the engine. It has no browser code, so it also runs in tests and in Node.
  `sequence.ts`, `arp.ts` and `clips.ts` turn keys into patterns and play clips. `params.ts` lists every setting with its range, its default and the curve of its knob.
- `app/synth/processor.ts` runs the engine in an `AudioWorklet`.
- `cross.ts` and `morph.ts` in `app/synth` are the engine of the Extras. In a preset, their settings
  start with `ws`, and `forSerum` in `app/serum/document.ts` takes them out of an export.
- `taps.ts` in `app/synth` copies the sound at the places that a scope shows, and `trace.ts` finds where to
  start drawing, so that the wave of a steady note stands still.
- `sound-thread.ts` in `app/files` runs a worker, which reads WAV files, computes the waves of the built-in
  presets and makes the wavetables, so that the page never waits for a sound. A built-in preset opens
  without its waves (`laterTable` in `app/serum/document.ts`), and gets them when it goes into a file.
- `app/files` reads WAV and SFZ files, and opens folders on the disk, and stores the rest in IndexedDB.
- `app/presets` has the built-in presets, with a file or two for each folder in the preset list. They are our
  own sounds, and use only what Serum has, so that they can be exported.
  The overtones of the sitar were measured in FluidR3 GM by Frank Wen, from
  [midi-js-soundfonts](https://github.com/gleitz/midi-js-soundfonts) (CC BY 3.0).
  The car engines and the "boing" of the springs were measured in "Oculus Audio
  Pack 01" by Oculus VR, LLC, from [Meta Open Sound](https://github.com/facebookincubator/Meta-open-sound)
  (CC BY 4.0).
  The ticks of the grandfather clock were measured in a recording by joedeshon (CC BY), from the ESC-10 part of
  [ESC-50](https://github.com/karolpiczak/ESC-50) by Karol J. Piczak (CC BY 3.0).
- `app/services` connects these to the app, and `app/routes/index` is the interface.
