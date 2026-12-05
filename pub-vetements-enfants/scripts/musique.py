"""Petite boucle musicale joyeuse (synthèse, libre de droits) pour la vidéo."""
import sys, wave
import numpy as np

out, dur = sys.argv[1], float(sys.argv[2])
SR, BPM = 44100, 116
beat = 60 / BPM
n = int(SR * dur)
mix = np.zeros(n)
rng = np.random.default_rng(7)

def add(sig, start):
    i = int(start * SR)
    if i >= n: return
    j = min(n, i + len(sig))
    mix[i:j] += sig[: j - i]

def pluck(f, d=0.45, v=0.18):
    t = np.arange(int(SR * d)) / SR
    env = np.exp(-t * 7) * np.minimum(1, t * 400)
    return v * env * (np.sin(2*np.pi*f*t) + 0.35*np.sin(4*np.pi*f*t) + 0.12*np.sin(6*np.pi*f*t))

def bass(f, d=0.5, v=0.32):
    t = np.arange(int(SR * d)) / SR
    return v * np.exp(-t * 4) * np.minimum(1, t * 200) * np.sin(2*np.pi*f*t)

def kick(v=0.55):
    t = np.arange(int(SR * .25)) / SR
    f = 50 + 90 * np.exp(-t * 30)
    return v * np.exp(-t * 14) * np.sin(2*np.pi*np.cumsum(f)/SR)

def noise(d, decay, v):
    t = np.arange(int(SR * d)) / SR
    s = rng.standard_normal(len(t))
    s = np.diff(s, prepend=0)  # passe-haut simple
    return v * np.exp(-t * decay) * s

def hz(m): return 440 * 2 ** ((m - 69) / 12)
# Do – Sol – La m – Fa
prog = [(60, [60, 64, 67, 72]), (55, [59, 62, 67, 71]), (57, [57, 60, 64, 69]), (53, [57, 60, 65, 69])]
melody = [76, 79, 81, 79, 76, 74, 72, 74, 76, 74, 72, 71, 72, 74, 76, 72]

bar, b = 0, 0.0
while b < dur:
    root, ch = prog[bar % 4]
    for k in range(4):
        tb = b + k * beat
        add(kick(), tb)
        if k in (1, 3): add(noise(.18, 22, .12), tb)
        add(noise(.05, 90, .05), tb + beat / 2)
        if k in (0, 2): add(bass(hz(root - 12)), tb)
        for e in range(2):
            add(pluck(hz(ch[(k * 2 + e) % 4]), v=0.08), tb + e * beat / 2)
    if bar >= 2:
        for k in range(4):
            m = melody[(bar % 4) * 4 + k]
            add(pluck(hz(m), d=.6, v=.11), b + k * beat)
    bar += 1
    b += 4 * beat

t = np.arange(n) / SR
mix *= np.minimum(1, t / .3) * np.minimum(1, (dur - t) / 1.5)
mix = np.tanh(mix * 1.2)
mix /= np.abs(mix).max() / 0.8
pcm = (mix * 32767).astype(np.int16)
with wave.open(out, 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
