# The film

`story.mp4` = `base.mp4` (the original film) + the chapters in `chapters.js`, spliced in where the original goes black, before the night flight. Never edit or re-encode `base.mp4`.

    node film/build.js --sheet    contact sheet of the newest chapter: film/.work/sheet.jpg
    node film/build.js            full film; also raises ?v= in index.html

Needs `playwright` for Node, `ffmpeg`, and Python with numpy and scipy.

## A chapter

One entry in CHAPTERS per batch of new sightings: `{time:'2026-12-26T04:10', scenes:[...]}`, where time is that of its newest stop. 2 to 4 scenes, 8 to 14 seconds in all. Every scene has `type`, `dur` (seconds), and optionally `caption` (at most 36 characters), `bubble:{text}` (at most 20 characters; optional `x,y,tip:[x,y],at,until,gold:true`) and `sfx` with `sfxAt` (boing, honk, sad, chew, snore, chime, pop, hit, whoosh). The drawing area is 900 x 900; the caption covers y 780 to 862.

Reindeer: 0 Rudolph, 1 Dasher, 2 Dancer, 3 Prancer, 4 Vixen, 5 Comet, 6 Cupid, 7 Donner, 8 Blitzen.

- `map` flight between two places: `from:{name,lon,lat}, to:{name,lon,lat}`. 4 to 5 s.
- `portrait` one reindeer up close: `who`, `bg` (snow, night, rays-red, rays-pink, rays-green, rays-gold, rays-plum), `ground` (snow, city, desert; for snow and night), `eyes` (open, wide, shut, side, sad), `mouth` (smile, open, o, flat, grin, chew), `action` (shake, bounce, sway, nod, sob), `tears`, `crumbs`, `zzz`, `prop` (SVG drawn around 0,0 at chest height, about 300 x 200).
- `place` a stop: `sky` (day, night), `ground` (snow, city, desert), `art` (SVG landmark standing on 0,0, up to 700 wide and 420 tall, y negative is up), `sign` with `signX`, `deer:[...]`, `walk`, `hop`, `gift`, `wiggle`, `flyby`, `front` (SVG in front).
- `flight` the whole team in the air: `sky` (night, day), `ground`, `flip` (fly left).
- `word` a comic-book word: `text`, `bg`. 1.2 to 1.6 s.
- `street` rooftops, for "out for delivery": `who`, `deer:[two more]`.
- `doorstep` the finale, only when stage is "door", always the last scene: `title`, `sub`, `peek:[left,right]`. 8 to 9 s.

Landmarks are flat shapes with one darker side and no outlines, in the film's colors: #c9202f #8f1228 #c2563f #0f3d36 #1c5a4f #ffcf6b #ff9aa2 #fff5ec #3a0d17.

## The second half

Everything after Nashville is one chapter, one continuous story in which the gift is handed from scene to scene. Its scenes are in `acts.js`, each with its own captions, bubbles and timing: `stop`, `hush`, `coaster`, `beep`, `count`, `poster`, `stamps`, `miss`, `drop`, `hearth`, `bye` (always last). `cues:[[seconds,sound]]` in `chapters.js` sets the sounds; `hush:1.8` mutes the tune for that long. `--sheet --n 56` gives a denser contact sheet.
