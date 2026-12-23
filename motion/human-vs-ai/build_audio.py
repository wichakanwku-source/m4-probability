"""รวมเสียงพากย์ทีละประโยค + ดนตรี + เสียงประกอบ -> audio/mix.wav และ timeline.js
ใช้: python build_audio.py   (ต้องมี numpy, soundfile)"""
import json, os, numpy as np, soundfile as sf
os.chdir(os.path.dirname(os.path.abspath(__file__)))
SR, FPS = 48000, 30
rng = np.random.default_rng(4)
text = open('script.txt', encoding='utf8').read().strip().split('\n')
gap = [.35, .12, .45, .15, .75, .12, .3, .6, .75, .1, .6, .15, .4, 1.7]  # ช่วงเว้นหลังแต่ละประโยค (วินาที)
t, lines, clips = .25, [], []
for i, x in enumerate(text):
    w, sr = sf.read(f'audio/lines/{i:02d}.wav')
    n = int(len(w) * SR / sr)
    w = np.interp(np.arange(n) * sr / SR, np.arange(len(w)), w)
    f = int(.012 * SR); w[:f] *= np.linspace(0, 1, f); w[-f:] *= np.linspace(1, 0, f)
    w *= .11 / np.sqrt(np.mean(w[abs(w) > .02] ** 2))
    lines.append(dict(s=round(t, 3), e=round(t + n / SR, 3), x=x)); clips.append(w)
    t += n / SR + gap[i]
dur = np.ceil(t * FPS) / FPS
N = int(round(dur * SR)); voice = np.zeros(N)
for l, w in zip(lines, clips):
    a = int(l['s'] * SR); voice[a:a + len(w)] += w
nf = int(round(dur * FPS))
env = np.array([np.sqrt(np.mean(voice[int(k * SR / FPS):int((k + 1) * SR / FPS)] ** 2)) for k in range(nf)])
env = np.clip(env / np.percentile(env[env > .01], 90), 0, 1)

def tm(d): return np.arange(int(d * SR)) / SR
def noise(d): return rng.standard_normal(int(d * SR))
def lp(x, k): return np.convolve(x, np.ones(k) / k, 'same')
def whoosh(d=.45):
    x = noise(d); u = tm(d) / d
    return (lp(x, 14) * (1 - u) + lp(x, 5) * u) * np.sin(np.pi * u) ** 2 * .5
def pop(f=520): u = tm(.14); return np.sin(2 * np.pi * (f * u + 900 * u ** 2)) * np.exp(-u * 32) * .32
def click(): u = tm(.03); return (noise(.03) * .5 + np.sin(2 * np.pi * 1900 * u)) * np.exp(-u * 190) * .13
def buzz(): u = tm(.38); return lp(np.sign(np.sin(2 * np.pi * 125 * u)) + np.sign(np.sin(2 * np.pi * 132 * u)), 9) * np.exp(-u * 6) * .13
def ding(f=1046): u = tm(.8); return (np.sin(2 * np.pi * f * u) + .5 * np.sin(2 * np.pi * f * 1.5 * u) * (u > .09)) * np.exp(-u * 6) * .2
def thud(): u = tm(.3); return np.sin(2 * np.pi * (60 * u - 12 * np.exp(-u * 25))) * np.exp(-u * 11) * .6
fx = np.zeros(N)
def put(at, x, g=1.):
    a = int(at * SR)
    if 0 <= a < N: n = min(len(x), N - a); fx[a:a + n] += x[:n] * g
L = lines; D = lambda i, k: L[i]['s'] + (L[i]['e'] - L[i]['s']) * k
cuts = [L[i]['s'] - .3 for i in (1, 3, 5, 7, 8, 9, 11, 13)]
for c in cuts: put(c - .05, whoosh())
put(.02, thud()); put(D(0, .62), pop())
put(L[1]['s'] + .5, thud(), .8); put(L[2]['s'], pop(440)); put(L[2]['s'] + .15, pop(660)); put(D(2, .8), ding(880), .6)
for i in (3,): put(L[i]['s'], pop())
for k in np.arange(L[4]['s'], D(4, .38), .075): put(k, click())
put(D(4, .42), buzz()); put(L[4]['e'] + .1, ding())
for k in np.arange(D(5, .1), L[5]['e'] - .1, .06): put(k, click())
put(L[5]['e'], pop(700)); 
for k in np.arange(L[6]['s'], D(6, .6), .035): put(k, click(), .8)
put(D(7, .45), whoosh(.6)); put(D(7, .72), ding()); put(D(8, .45), buzz()); put(D(8, .62), thud())
put(D(9, .5), thud(), .8); put(L[10]['s'] + .25, ding(1175)); put(L[11]['s'], pop()); put(L[12]['s'], pop(660))
put(D(13, .55), click(), 3); put(D(13, .58), ding(1318))
# ดนตรี: 108 BPM, Am7-Fmaj7-C-G แต่งและสังเคราะห์ในไฟล์นี้
mus = np.zeros(N); beat = 60 / 108
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
ch = [(45, 57, 60, 64, 67), (41, 57, 60, 64, 65), (48, 55, 60, 64, 67), (43, 55, 59, 62, 67)]
def add(at, x):
    a = int(at * SR)
    if a < N: n = min(len(x), N - a); mus[a:a + n] += x[:n]
for b in range(int(dur / beat) + 1):
    c = ch[(b // 4) % 4]; at = b * beat
    u = tm(.28); add(at, np.sin(2 * np.pi * (48 * u - 3 * np.exp(-u * 30))) * np.exp(-u * 13) * .5)
    if b % 2: add(at, noise(.12) * np.exp(-tm(.12) * 34) * .11)
    add(at + beat / 2, (lambda n: n - lp(n, 4))(noise(.05)) * np.exp(-tm(.05) * 80) * .12)
    u = tm(beat * .8); add(at, np.tanh(2 * np.sin(2 * np.pi * hz(c[0]) * u)) * np.exp(-u * 4) * .15)
    for k in range(2):
        u = tm(.32); f = hz(c[1 + (b * 2 + k) % 4] + 12); add(at + k * beat / 2, (np.sin(2 * np.pi * f * u) + .25 * np.sin(4 * np.pi * f * u)) * np.exp(-u * 11) * .13)
duck = np.interp(np.arange(N), (np.arange(nf) + .5) * SR / FPS, np.convolve(np.pad(env > .08, 6, 'edge').astype(float), np.ones(13) / 13, 'valid'))
mus *= .42 * (1 - .55 * duck); f = int(1.2 * SR); mus[-f:] *= np.linspace(1, 0, f)
mix = np.tanh((voice * 1.75 + fx * .55 + mus) * 1.0)
mix *= .89 / abs(mix).max()
sf.write('audio/voice.wav', voice, SR, subtype='PCM_16'); sf.write('audio/mix.wav', mix, SR, subtype='PCM_16')
open('timeline.js', 'w', encoding='utf8').write('window.TL=' + json.dumps(dict(fps=FPS, dur=dur, frames=nf, lines=lines, env=[round(float(x), 2) for x in env]), ensure_ascii=False) + ';\n')
r = lambda x: np.sqrt(np.mean(x[duck > .9] ** 2))
print(dur, nf, 'voice/music dB', 20 * np.log10(r(voice * 1.75) / r(mus)))
for l in lines: print(l['s'], l['e'], l['x'])
