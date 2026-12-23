"""เสียงพากย์สองตัวละคร + ดนตรี + เสียงประกอบ -> audio/mix.wav และ timeline.js
script.txt: ฉาก|ผู้พูด (D ทุเรียน, H หอมแดง, B ทั้งคู่)|คำบรรยาย|คำอ่าน"""
import json, os, subprocess, numpy as np, soundfile as sf
os.chdir(os.path.dirname(os.path.abspath(__file__)))
SR, FPS = 48000, 30
rng = np.random.default_rng(7)
rows = [l.rstrip('\n').split('|') for l in open('script.txt', encoding='utf8') if l.strip()]
def voice_clip(i, pitch):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'audio/lines/{i:02d}.wav', '-af', f'aresample={SR},rubberband=tempo=1.08:pitch={pitch}:pitchq=quality', '-f', 'f32le', '-ac', '1', '-'], capture_output=True, check=True)
    w = np.frombuffer(r.stdout, np.float32).astype(float)
    k = np.where(abs(w) > .012)[0]; w = w[max(0, k[0] - 700):k[-1] + 1500].copy()
    f = 500; w[:f] *= np.linspace(0, 1, f); w[-f:] *= np.linspace(1, 0, f)
    return w * .11 / np.sqrt(np.mean(w[abs(w) > .02] ** 2))
t, lines, clips, prev = .7, [], [], None
for i, (sc, sp, x, _) in enumerate(rows):
    if prev: t += .95 if sc != prev[0] else (.3 if prev[2].endswith('!') else .13)
    if sp == 'B':
        a, b = voice_clip(i, 1.10), voice_clip(i, 1.48); n = min(len(a), len(b)); w = (a[:n] + b[:n]) * .68
    else: w = voice_clip(i, 1.10 if sp == 'D' else 1.48)
    lines.append(dict(sc=int(sc), sp=sp, x=x, s=round(t, 3), e=round(t + len(w) / SR, 3))); clips.append(w)
    t += len(w) / SR; prev = (sc, sp, x)
t += 2.4
nf = int(np.ceil(t * FPS)); dur = nf / FPS; N = nf * SR // FPS
voice = np.zeros(N)
for l, w in zip(lines, clips): a = int(l['s'] * SR); voice[a:a + len(w)] += w
h = SR // FPS
env = np.sqrt(np.mean(voice.reshape(nf, h) ** 2, 1)); env = np.clip(env / np.percentile(env[env > .01], 90), 0, 1)
tm = lambda d: np.arange(int(d * SR)) / SR
lp = lambda x, k: np.convolve(x, np.ones(k) / k, 'same')
fx = np.zeros(N)
def put(at, x, g=1.):
    a = int(at * SR)
    if 0 <= a < N: n = min(len(x), N - a); fx[a:a + n] += x[:n] * g
def page():  # เสียงพลิกหน้ากระดาษ
    u = tm(.6); x = rng.standard_normal(len(u)); return (x - lp(x, 9)) * (np.sin(np.pi * u / .6) ** 2 * .22 + np.exp(-((u - .43) / .03) ** 2) * .25)
def pop(f=520): u = tm(.14); return np.sin(2 * np.pi * (f * u + 900 * u ** 2)) * np.exp(-u * 32) * .28
def tap(): u = tm(.09); return np.sin(2 * np.pi * 820 * u) * np.exp(-u * 60) * .4
def ding(f=1046): u = tm(.9); return (np.sin(2 * np.pi * f * u) + .5 * np.sin(3 * np.pi * f * u) * (u > .09)) * np.exp(-u * 5) * .16
first = {}
for l in lines: first.setdefault(l['sc'], l['s'])
for sc, s in first.items():
    if sc > 1: put(s - .85, page())
put(.1, pop(420)); put(.3, pop(560))
for i, l in enumerate(lines):
    if l['s'] != first[l['sc']]: put(l['s'] - .03, pop(480 + 40 * (i % 5)), .8)
for i in (14, 20, 25): put(lines[i]['s'] + .75, tap()); put(lines[i]['s'] + 1.0, tap()); put(lines[i]['s'] + 1.1, ding(1175), .7)
for k in range(3): put(lines[10 + k]['s'] + .1, ding([880, 988, 1175][k]))
put(lines[-1]['s'], ding(1318)); put(lines[-1]['e'] + .1, ding(1568))
# ดนตรีแต่งใหม่: 116 BPM บันไดเสียงห้าเสียง (A C D E G) ทำนองคล้ายเครื่องเป่า
mus = np.zeros(N); beat = 60 / 116; hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def add(at, x):
    a = int(at * SR)
    if a < N: n = min(len(x), N - a); mus[a:a + n] += x[:n]
ch = [(45, 57, 60, 64), (48, 55, 60, 64), (43, 55, 59, 62), (45, 57, 60, 64)]
mel = [76, 0, 79, 81, 79, 76, 74, 72, 74, 0, 76, 79, 76, 74, 72, 69, 72, 74, 76, 0, 79, 76, 74, 76, 72, 0, 69, 72, 69, 0, 0, 0]
for b in range(int(dur / beat) + 1):
    c = ch[(b // 4) % 4]; at = b * beat
    u = tm(.25); add(at, np.sin(2 * np.pi * (55 * u - 2 * np.exp(-u * 30))) * np.exp(-u * 14) * .4)
    if b % 2:
        x = rng.standard_normal(int(.07 * SR)); add(at, (x - lp(x, 5)) * np.exp(-tm(.07) * 55) * .1)
    u = tm(beat * .9); add(at, np.sin(2 * np.pi * hz(c[0]) * u) * np.exp(-u * 4) * .22)
    for k in range(2):
        u = tm(.4); f = hz(c[1 + (b + k) % 3]); add(at + k * beat / 2, sum(np.sin(2 * np.pi * f * j * u) / j ** 1.6 for j in (1, 2, 3, 4)) * np.exp(-u * 10) * .11)
        m = mel[(b * 2 + k) % 32]
        if m and (b // 16) % 3 != 1:
            u = tm(beat * .55); e = np.minimum(u / .03, 1) * np.minimum((u[-1] - u) / .08, 1)
            add(at + k * beat / 2, np.sin(2 * np.pi * hz(m) * u + .12 * np.sin(2 * np.pi * 5.5 * u)) * e * .1)
duck = np.interp(np.arange(N), (np.arange(nf) + .5) * h, np.convolve(np.pad(env > .08, 6, 'edge').astype(float), np.ones(13) / 13, 'valid'))
mus *= .42 * (1 - .55 * duck); f = int(1.8 * SR); mus[-f:] *= np.linspace(1, 0, f)
mix = np.tanh(voice * 1.75 + fx * .6 + mus); mix *= .89 / abs(mix).max()
sf.write('audio/mix.wav', mix, SR, subtype='PCM_16')
open('timeline.js', 'w', encoding='utf8').write('window.TL=' + json.dumps(dict(fps=FPS, dur=dur, frames=nf, lines=lines, env=[round(float(x), 2) for x in env]), ensure_ascii=False) + ';\n')
rms = lambda x: np.sqrt(np.mean(x[duck > .9] ** 2))
print(round(dur, 1), nf, 'voice/music dB', round(20 * np.log10(rms(voice * 1.75) / rms(mus)), 1))
for i, l in enumerate(lines): print(i, l['sc'], l['sp'], l['s'], l['e'], l['x'])
