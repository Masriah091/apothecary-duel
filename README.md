# Apothecary Duel

A two-player fighting game for the [make.fun](https://makefun.gg)
`best-two-player-fighting-game-20261129-1200` bounty.

**Witch of the Herb Garden vs Mushroom Golem** — a duel in a herb garden at
dusk, over bubbling flasks and thorn vines. Best of 3 rounds, 60 seconds
per round, first to 2 round wins.

## Controls

| | P1 — Witch | P2 — Golem |
|---|---|---|
| Move | A / D | ← / → |
| Jump | W | ↑ |
| Block (bubbling shield) | S | ↓ |
| Jab | F | K |
| Sweep / stomp | S+F | ↓+K |
| Special: flask toss / spore burst | G | L |
| Vine grab: thorn / mycelium | S+G | ↓+L |

Click or press Enter to start, P to pause.

## Moves

- **Flask Toss** — an arcing flask that bursts into a coloured splash.
- **Thorn Vine / Mycelium Grab** — a vine that yanks the foe in close.
- **Spore Burst** — a drifting cloud that blooms on contact.
- Every strike has its own reach and recovery; blocking cuts damage to a
  chip and shows the bubbling shield. Hits freeze for 3–6 frames (hitstop).

## Play locally

```sh
node serve.ts        # http://localhost:8080
```

## Hand in

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

Plain 2D canvas, no libraries, no network, seeded RNG — two runs of
`main.ts` write byte-identical output.
