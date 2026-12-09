# The Kiss · Terminal Study

A 24-second browser animation reconstructs a terminal-art interpretation of Gustav Klimt’s *The Kiss*. A gold ground appears first, flowers fill the meadow, and the figures emerge through blocks, rings, and trailing vines. A terminal prompt, counters, and a timed code listing accompany the painting.

![Final painting with a patterned gold robe, a flowered dress and trailing vines](preview.png)

## Run locally

From the project directory, start a static server with Python 3.

```sh
python -m http.server 8000
```

Open [localhost:8000](http://localhost:8000). All assets are local. Playback begins muted and loops after 23.93 seconds. Hover over the piece or tab into the controls to pause, replay, or enable the accompanying audio. With the artwork focused, Space toggles playback and R restarts it.

## How it works

The JavaScript Canvas renderer composites seven reference-derived artwork layers. Each layer has a grayscale timing map that specifies when different regions appear. The renderer combines those timings with a deterministic spatial offset to reveal fine detail gradually. The header and source-style listing are rendered as selectable HTML. CSS scales the original portrait composition to fit the viewport.

## Reference and credits

The subject is Gustav Klimt’s *The Kiss* (1907–1908). The terminal composition, sampled artwork and accompanying audio come from the supplied reference clip. This repository implements the browser reconstruction, timing, layout and playback controls. The original clip creator and audio credits were not supplied.
