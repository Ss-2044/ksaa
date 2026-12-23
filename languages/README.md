# Every language: NEO CAPTA vertical ad

10 s, 1080x1920, 30 fps. The four languages are the four faces of one rotating block (WebGL shader in `ad.html`).
`timeline.js` holds all timing. Logo and renderer are shared with `../five-million`.
`noto-sans-sc-900-subset.woff2` contains only the three characters used; re-subset it if the Chinese text changes.

    pip install numpy scipy
    python3 sound.py audio.wav
    node render.js languages.mp4 audio.wav         # needs playwright and ffmpeg
    node render.js --times 1,2.5,3.7,4.7,6.1 stills # check stills
