import json,base64,urllib.request,wave,sys,time,concurrent.futures as c
F=json.load(open('falas.json'));M='gemini-3.1-flash-tts-preview'
def post(m,b):
    r=urllib.request.Request(f'https://generativelanguage.googleapis.com/v1beta/models/{m}:generateContent',json.dumps(b).encode(),{'Content-Type':'application/json'})
    for k in range(3):
        try:return json.load(urllib.request.urlopen(r,timeout=50))
        except urllib.error.HTTPError as e:
            t=e.read()[:250]
            if k==2 or e.code==400: raise RuntimeError(f'{e.code} {t}')
            time.sleep(5)
def g(i):
    d=post(M,{'contents':[{'parts':[{'text':F[i]}]}],'generationConfig':{'responseModalities':['AUDIO'],'speechConfig':{'voiceConfig':{'prebuiltVoiceConfig':{'voiceName':'Sulafat'}}}}})
    p=d['candidates'][0]['content']['parts'][0]['inlineData'];b=base64.b64decode(p['data'])
    if b[:4]==b'RIFF': open(f'f{i}.wav','wb').write(b)
    else:
        w=wave.open(f'f{i}.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(24000);w.writeframes(b);w.close()
    return i,p['mimeType']
ids=[int(a) for a in sys.argv[1:]] or range(len(F))
with c.ThreadPoolExecutor(5) as e:
    for r in e.map(g,ids): print(r)
