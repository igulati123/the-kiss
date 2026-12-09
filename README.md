# The Kiss · Terminal Study

A 24-second browser animation reconstructs a terminal-art interpretation of Gustav Klimt’s *The Kiss*. A gold ground appears first, flowers fill the meadow, and the figures emerge through blocks, rings, and trailing vines. A terminal prompt, counters, and a timed code listing accompany the painting.

![Final painting with a patterned gold robe, a flowered dress and trailing vines](preview.webp)

## Run locally

From the project directory, start a static server with Python 3.

```sh
python -m http.server 8000
```

Open [localhost:8000](http://localhost:8000). All assets are local. Playback begins muted and loops after 23.93 seconds. Hover over the piece or tab into the controls to pause, replay, or enable the accompanying audio. With the artwork focused, Space toggles playback and R restarts it.

## How it works

Seven glyph-art layers sampled from the reference clip preserve its gold-on-black terminal look. Each layer has a fine timing grid that controls the order in which pixels appear. A three-pixel grid adds flecks of gold, thread shadows and flower highlights. The faces and hands use small, palette-quantized stitches sampled from the painting. Individually phased glints continue to move after the figures appear. The header and source-style listing are rendered as selectable HTML. CSS scales the original portrait composition to fit the viewport.

## Reference and credits

The subject is Gustav Klimt’s *The Kiss* (1907–1908). The coarse glyph artwork, reveal sequence and accompanying audio come from the supplied reference clip. The supplied painting reproduction guides the finer portrait stitches. This repository implements the browser reconstruction, timing, layout and playback controls. The original clip creator and audio credits were not supplied.

