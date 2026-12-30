import sherpa_onnx as s, soundfile as sf, numpy as np, sys, os
D="sherpa-onnx-supertonic-3-tts-int8-2026-05-11/"
def supertonic():
    return s.OfflineTts(s.OfflineTtsConfig(model=s.OfflineTtsModelConfig(supertonic=s.OfflineTtsSupertonicModelConfig(duration_predictor=D+"duration_predictor.int8.onnx",text_encoder=D+"text_encoder.int8.onnx",vector_estimator=D+"vector_estimator.int8.onnx",vocoder=D+"vocoder.int8.onnx",tts_json=D+"tts.json",unicode_indexer=D+"unicode_indexer.bin",voice_style=D+"voice.bin"),num_threads=4)))
def piper():
    K="vits-piper-ar_JO-kareem-medium/"
    return s.OfflineTts(s.OfflineTtsConfig(model=s.OfflineTtsModelConfig(vits=s.OfflineTtsVitsModelConfig(model=K+"ar_JO-kareem-medium.onnx",tokens=K+"tokens.txt",data_dir=K+"espeak-ng-data",noise_scale=.6,noise_scale_w=.7),num_threads=4)))
def say(t,text,sid=0,speed=1.,steps=16):
    g=s.GenerationConfig(); g.sid=sid; g.speed=speed; g.num_steps=steps; g.extra["lang"]="ar"
    a=t.generate(text,g); return np.array(a.samples),a.sample_rate
T=["مِنْ هُنَا بَدَأَتْ حِكَايَةُ وَطَنٍ.","ثَلَاثَةُ قُرُونٍ مِنَ الثَّبَاتِ وَالْعَزِيمَةِ.","مَسِيرَةٌ قَامَتْ عَلَى التَّوْحِيدِ، وَتَرَسَّخَتْ بِالْعَدْلِ، وَامْتَدَّ أَثَرُهَا عَبْرَ الْأَجْيَالِ.","ثَلَاثُمِائَةِ عَامٍ.","إِرْثٌ مِنَ التَّوْحِيدِ وَالْعَدْلِ، وَمَجْدٌ تَتَوَارَثُهُ الْأَجْيَالُ."]
