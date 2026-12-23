# Departures: NEO CAPTA vertical ad

12 s, 1080x1920, 30 fps. A split-flap board drawn as real 3D flaps in WebGL2, no libraries. Each frame averages 28
moments and lens positions, which gives true motion blur and focus. `timeline.js` holds every flip and drives both
picture and sound. Uses the renderer and logo in `../five-million/`.

    pip install numpy scipy
    python3 sound.py audio.wav
    node render.js departures.mp4 audio.wav         # needs playwright and ffmpeg; a few minutes
    node render.js --times 1.05,4.8,7.3,9.8 stills  # check stills
