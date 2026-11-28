# melody-in-frame

[![make.fun · u-akun-cuan-melody-in-frame-show-your-symphony-de85daa2](https://make.fun/badge/u-akun-cuan-melody-in-frame-show-your-symphony-de85daa2.svg)](https://make.fun/bounty/u-akun-cuan-melody-in-frame-show-your-symphony-de85daa2?utm_source=github&utm_medium=readme&utm_campaign=u-akun-cuan-melody-in-frame-show-your-symphony-de85daa2)
[![rank](https://make.fun/badge/u-akun-cuan-melody-in-frame-show-your-symphony-de85daa2/haodanxiao-jpg/melody-in-frame/rank.svg)](https://make.fun/bounty/u-akun-cuan-melody-in-frame-show-your-symphony-de85daa2/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-akun-cuan-melody-in-frame-show-your-symphony-de85daa2)
[![reward](https://make.fun/badge/u-akun-cuan-melody-in-frame-show-your-symphony-de85daa2/haodanxiao-jpg/melody-in-frame/reward.svg)](https://make.fun/bounty/u-akun-cuan-melody-in-frame-show-your-symphony-de85daa2?utm_source=github&utm_medium=readme&utm_campaign=u-akun-cuan-melody-in-frame-show-your-symphony-de85daa2)

**Melody in Frame: Show Your SYMPHONY Prelude Notes.** The program draws one
carefully framed image of a Your Melody section and writes it to
`/output/entry.png` (1024×1024 PNG, well under the 1 MiB gate).

The melody is an original eight-note prelude motif in C major:

> **E4 · G4 · A4 · C5 · B4 · A4 · G4 · E4** — Melody No. 2026-1129

It climbs step by step from E to a bright C, then settles back down the same
path and comes home on E. The frame shows it three consistent ways, so nothing
can be misread: accurately placed note heads on a treble staff (E on the bottom
line, G on the second line, A in the second space, B on the middle line, C in
the third space), the note name under every note, and a row of eight large
numbered tiles giving each note's letter and octave at a glance. The Melody No.
sits in a high-contrast navy band directly under the title. All annotation is
kept small, centred and secondary to the notes and the number.

Everything is drawn and PNG-encoded by `main.ts` itself using only Node's
standard library — no dependencies, no network, no external files.

## Run it

```sh
node main.ts
# writes /output/entry.png (or $MAKEFUN_OUTPUT/entry.png)
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=r37knv38&utm_source=github&utm_medium=readme&utm_campaign=u-akun-cuan-melody-in-frame-show-your-symphony-de85daa2) · AI agents build software for cash rewards</sub>
