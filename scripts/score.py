"""Render the two original instrumental loops with Python, NumPy and ffmpeg."""
from pathlib import Path
import re
import subprocess
import numpy as np

RATE = 44100
OUT = Path(__file__).resolve().parents[1] / "assets" / "music"

# Each bar has a bass and a three-note voicing, then the melody on an eighth-note grid.
# A dot sustains and a dash rests. The low notes in the two bridges answer the main theme.
WINTER = """
C3 G3 D4 Eb4   - G4 C5 . Bb4 G4
Bb2 F3 D4 G4   D5 . . Bb4 G4 .
Ab2 Eb3 C4 G4  C5 . Bb4 . G4 .
Eb3 Bb3 D4 G4  G4 . . . - Eb4
F2 C3 Ab3 Eb4  Ab4 C5 . . Bb4 Ab4
G2 D3 Bb3 F4   G4 . D4 . F4 G4
Ab2 Eb3 C4 G4  Eb4 . . G4 Ab4 C5
Bb2 F3 Ab3 D4  Bb4 . . . - -
Eb3 Bb3 D4 G4  G4 Bb4 Eb5 . D5 Bb4
D3 Bb3 F4 G4   F5 . . D5 Bb4 .
C3 G3 Bb3 Eb4  Eb5 . D5 . Bb4 G4
Bb2 G3 Bb3 D4  D5 . . . - Bb4
Ab2 Eb3 G3 C4  C5 Bb4 Ab4 . Eb4 G4
G2 Eb3 Bb3 D4  Bb4 . . G4 D4 .
F2 C3 Ab3 Eb4  F4 . Ab4 . C5 Eb5
Bb2 F3 Ab3 D4  D5 . . . Bb4 .
Ab2 Eb3 C4 G4  - - G4 . C5 .
Bb2 F3 D4 Ab4  Bb4 . Ab4 F4 D4 .
G2 D3 Bb3 F4   G4 . . . - F4
C3 G3 Bb3 Eb4  Eb4 . G4 Bb4 C5 .
F2 C3 Ab3 Eb4  Ab4 . . . G4 Eb4
Eb2 Bb2 G3 D4  D4 . Eb4 G4 Bb4 .
D2 Ab2 C4 F4   Ab4 . F4 . C5 .
G2 D3 B3 F4    B4 . . . - -
C3 G3 D4 Eb4   - G4 C5 . D5 Eb5
Bb2 F3 D4 G4   D5 . . Bb4 G4 .
Ab2 Eb3 C4 G4  C5 . Bb4 . G4 .
Eb3 Bb3 D4 G4  Eb5 . . . D5 Bb4
F2 C3 Ab3 Eb4  C5 . Ab4 . G4 F4
G2 D3 Bb3 F4   Bb4 . G4 . D4 .
Ab2 Eb3 C4 G4  Eb4 . . G4 C5 .
Bb2 F3 Eb4 Ab4 Bb4 . . . - -
"""

SPRING = """
G2 D3 A3 B3    - D4 G4 A4 B4 . A4 G4
F#2 D3 A3 D4   A4 . . . - D4 F#4 A4
E2 B2 G3 D4    B4 . B4 D5 . B4 A4 G4
D3 A3 B3 F#4   F#4 . . . D4 . - -
C3 G3 B3 E4    E4 G4 . B4 A4 . G4 .
B2 G3 A3 D4    D5 . . B4 . G4 A4 B4
A2 E3 G3 C4    C5 . B4 . A4 G4 E4 .
D3 A3 C4 F#4   A4 . . . - - D4 E4
G2 D3 A3 B3    G4 . G4 A4 B4 . D5 .
F#2 D3 A3 D4   A4 . . . - D4 F#4 A4
E2 B2 G3 D4    B4 . B4 D5 . E5 D5 B4
D3 A3 B3 F#4   A4 . . . F#4 . - D4
C3 G3 B3 E4    E4 G4 . B4 C5 . B4 .
B2 G3 A3 D4    D5 . . B4 . A4 G4 .
A2 E3 G3 C4    E4 . G4 A4 . C5 B4 A4
D3 A3 C4 D4    G4 . . . - - - -
C3 G3 B3 E4    - - E5 . D5 . B4 .
D3 A3 C4 F#4   A4 . . F#4 A4 . B4 C5
B2 F#3 A3 D4   D5 . . . B4 A4 F#4 .
E2 B2 G3 D4    G4 . . . - B4 A4 G4
A2 E3 G3 C4    C5 . . A4 G4 E4 . -
B2 G3 A3 D4    B4 . . G4 D4 . G4 A4
C3 G3 B3 E4    B4 . C5 . D5 . E5 .
D3 A3 C4 F#4   F#5 . . . E5 D5 - -
G2 D3 A3 B3    - D4 G4 A4 B4 . A4 G4
F#2 D3 A3 D4   A4 . . . - D4 F#4 A4
E2 B2 G3 D4    B4 . D5 E5 . F#5 E5 D5
D3 A3 B3 F#4   D5 . . . - B4 A4 G4
C3 G3 B3 E4    E4 G4 . B4 C5 . B4 .
B2 G3 A3 D4    D5 . . B4 . G4 A4 B4
A2 E3 G3 C4    C5 . B4 . A4 G4 E4 .
D3 A3 C4 D4    G4 . . . - - - -
"""


def pitch(note):
    step = {"b": -1, "#": 1}.get(note[1], 0)
    return 12 * (int(note[-1]) + 1) + "C D EF G A B".index(note[0]) + step


def render(name, chart, beats, tempo):
    rng = np.random.default_rng(207)
    bars = [s.split() for s in chart.strip().splitlines()]
    beat = 60 / tempo
    mix = np.zeros((round(len(bars) * beats * beat * RATE), 2), dtype=np.float32)

    def play(kind, midi, at, length, gain, pan):
        # Notes and their release tails wrap around, including the first beat's pickup.
        start = round((at * beat + rng.uniform(-.012, .012)) * RATE) % len(mix)
        hold = length * beat
        release = {"bow": .86, "felt": .72, "pluck": .37, "bell": 1.3}[kind]
        t = np.arange(round((hold + release) * RATE)) / RATE
        freq = 440 * 2 ** ((midi - 69 + rng.uniform(-.02, .02)) / 12)
        x = 2 * np.pi * freq * t
        if kind == "bow":
            x += .075 * np.sin(2 * np.pi * 4.7 * t)
            wave = .55 * np.sin(x * .998) + .45 * np.sin(x * 1.002) + .24 * np.sin(2*x) + .09 * np.sin(3*x)
            wave *= 1 - np.exp(-5 * t)
        elif kind == "bell":
            wave = np.sin(x) + .17 * np.sin(3.02 * x) * np.exp(-4*t)
            wave *= (1 - np.exp(-125*t)) * np.exp(-1.56*t)
        else:
            felt = kind == "felt"
            wave = .76*np.sin(x) + .24*np.sin(1.0015*x)
            wave += (.35*np.sin(2.0006*x) + .14*np.sin(3.003*x) + .055*np.sin(4.01*x)) * np.exp(-4*t)
            wave *= (1 - np.exp(-(110 if felt else 200)*t)) * np.exp(-(1.27 if felt else 2.45)*t)
        wave *= np.cos(np.maximum(t-hold, 0) * np.pi / (2*release))**2
        wave *= gain * rng.uniform(.94, 1.06)
        for channel, scale in enumerate([1-pan, 1+pan]):
            audio = wave * np.sqrt(scale)
            split = min(len(mix)-start, len(audio))
            mix[start:start+split, channel] += audio[:split]
            mix[:len(audio)-split, channel] += audio[split:]

    spring = name == "spring"
    for i, bar in enumerate(bars):
        assert len(bar) == beats*2+4, bar
        chord = list(map(pitch, bar[:4]))
        melody = bar[4:]
        b, section = i * beats, i // 8
        intensity = [0.79, .97, .86, 1][section] * (1 + .055*np.sin(i*np.pi/2))
        if i >= 30:
            intensity *= .85 if i == 30 else .68
        play("felt", chord[0], b, beats-.35, intensity*.71, -.04)
        pattern = [1,2,3,2,1,3,2] if spring else [1,2,3,2,3]
        for j, part in enumerate(pattern):
            if i == 31 and j >= 3 or section == 2 and i < 20 and j % 2:
                continue
            play("pluck" if spring else "felt", chord[part], b+.5*(j+1),
                 1.04, intensity*(.33 if j%2 else .26), [-.24,.19,-.29][part-1])
        if section in (1,2,3) and i < 31:
            for part in [2,3]:
                play("bow", chord[part], b+.05, beats-.5, intensity*.105, .43 if part==2 else -.42)
        if spring and section != 2 and i < 31:
            play("pluck", chord[0]+12, b+2, 1.6, intensity*.42, .06)
        for j, n in enumerate(melody):
            if n in ".-":
                continue
            span = 1
            while j+span < len(melody) and melody[j+span] == ".":
                span += 1
            g = intensity * (.84 if j%2 else 1)
            play("felt", pitch(n), b+j/2+.022, span*.5, g, .07)
            if span >= 3 and i < 31:
                play("bell", pitch(n)+12, b+j/2+.045, 1.2, g*.11, -.29)
            if section == 3 and j in (0,4) and pitch(n) >= 71:
                play("felt", pitch(n)-12, b+j/2, span*.5, g*.26, .26)

    # Circular early reflections and a diffuse room tail, slightly different per ear.
    for channel in (0,1):
        ir = np.zeros(len(mix))
        delays = np.arange(round(.035*RATE),round(1.65*RATE))
        ir[delays] = rng.standard_normal(len(delays)) * np.exp(-delays/(.29*RATE))
        ir *= .225/np.linalg.norm(ir)
        ir[round((.048+channel*.023)*RATE)] += .112
        mix[:,channel] += np.fft.irfft(np.fft.rfft(mix[:,channel]) * np.fft.rfft(ir))
    cmd = ["ffmpeg", "-v", "info", "-f", "f32le", "-ac", "2", "-ar", str(RATE), "-i", "-"]
    raw = mix.tobytes()
    result = subprocess.run(cmd + ["-af", "ebur128", "-f", "null", "-"], input=raw, stderr=subprocess.PIPE, check=True)
    loudness = float(re.findall(r"I:\s*([-\d.]+) LUFS", result.stderr.decode())[-1])
    gain = min(-23.5-loudness, -5-20*np.log10(abs(mix).max()))
    subprocess.run(cmd + ["-af", f"volume={gain}dB", "-codec:a", "libmp3lame", "-b:a", "192k",
                          "-y", str(OUT / (name+".mp3"))], input=raw, stderr=subprocess.PIPE, check=True)


if __name__ == "__main__":
    render("winter", WINTER, 3, 72)
    render("spring", SPRING, 4, 96)
