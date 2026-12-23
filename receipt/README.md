# Receipt: NEO CAPTA vertical ad

12 s, 1080x1920, 30 fps. Ray-traced in a WebGL2 shader with real lens blur, no libraries. `timeline.js` holds
timing and receipt layout. `logo-print.js` is the supplied logo turned into one-colour black print by `make_logo.py`.

    pip install numpy scipy pillow
    python3 sound.py audio.wav
    node render.js receipt.mp4 audio.wav           # needs playwright and ffmpeg; several minutes
    node render.js --times .14,2.5,8.2,11.8 stills # check stills
