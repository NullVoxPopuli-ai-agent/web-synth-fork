# web-synth

A wavetable synthesizer for the browser that opens Serum 2 presets, and exports them again.

- 3 oscillators (wavetable, multisample, sample, granular, spectral), a sub and a noise source
- 2 voice filters with all of Serum 2's filter types by name, 4 envelopes, 10 LFOs, 8 macros and a
  modulation matrix with 64 rows
- 16 effects in a main rack and two buses
- MIDI input with bend, mod wheel, aftertouch and sustain pedal
- `.SerumPreset` import and export

It is not made by or connected to Xfer Records. The sound is our own code, so a preset sounds close
to Serum and not the same.

## Presets and sound files

A Serum 2 preset has only the names of its wavetables, noises and samples. To hear your presets with
the right sounds, open the preset list and pick your `Xfer Records/Serum 2 Presets` folder. The app
keeps the files that your presets use in the browser. Nothing is uploaded to a server.

The app changes the document of the preset in place. Everything it does not know stays in the
file, so a preset that you import and export without a change has the same contents.

### What does not work yet

- Serum's arpeggiator patterns, clips and pitch quantizer do not play. They stay in the preset. The
  arpeggiator on the Global page is our own, and an export to Serum leaves it out.
- LFOs with a drawn path play as a normal curve.
- Modulations of LFO points and a few sources that we could not identify do not play. The app lists
  them for each preset.
- MPE.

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
  `params.ts` lists every setting with its range, its default and the curve of its knob.
- `app/synth/processor.ts` runs the engine in an `AudioWorklet`.
- `app/files` reads WAV and SFZ files, and stores uploads in IndexedDB.
- `app/services` connects these to the app, and `app/routes/index` is the interface.
