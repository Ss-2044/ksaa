# City of days: NEO CAPTA vertical ad

12 s, 1080x1920, 30 fps. A December calendar whose 31 days become a night city (WebGL2, no libraries).

**`data.js` holds the daily views and is currently PLACEHOLDER data.** Put the real 31 numbers there, set
`PLACEHOLDER` to false and render again; heights, brightness and sound all follow. `timeline.js` holds the timing.

    pip install numpy scipy
    python3 sound.py audio.wav
    node render.js city.mp4 audio.wav              # needs playwright and ffmpeg
    node render.js --times 1,3.2,5.4,7.2,8.8,11.5 stills # check stills
