# 5,000,000: NEO CAPTA vertical ad

10 s, 1080x1920, 30 fps. `timeline.js` holds all timing and drives both picture and sound.

    pip install numpy scipy
    python3 sound.py audio.wav
    node render.js five-million.mp4 audio.wav      # needs playwright and ffmpeg
    node render.js --times 0,2,5,7.5,9.5 stills    # check stills

`assets/neo-capta-logo.jpg` is composited as is (uniform scale only). To use another export of the logo,
replace it and update the artwork bounds in `render()` in `ad.html`.
