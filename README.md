# UPDRAFT! — The Dawn Regatta

A roguelike deckbuilder for the browser where altitude is the weapon.
Everyone floats at altitude 1–5, drawn where they truly are: DROP cards
only play from above the target and deal +6 damage per level you are over
them, while a 3-turn wind forecast (now, next, then) lets you plan your
climb before the thermal arrives. Cross 27 floors in 3 acts — battles,
elites, shops, rests, events, and a boss at each act's crown.

84 cards · 32 relics · 30 foes · 9 bosses · 3 acts · 27 floors ·
15 events · 8 winds.

![UPDRAFT! cover](screenshots/1-cover-drop-24.jpg)

## How to play

- Press **Enter** or click **START THE REGATTA** to start (a seed can be
  typed on the title screen for a repeatable run).
- **Keys 1–7** pick a card, **click a foe** to target it, **Enter** plays
  the card, **Space** ends the turn.
- **M** map, **D** deck, **H** help, **Esc** cancels/closes.
- Enemy intents are exact. A foe above you hits +2 harder per level —
  drag them down or climb away. Two levels above a foe, a DROP card
  deals +12 extra damage.

| Map (27 floors) | Sky market | Storm Crown boss |
| --- | --- | --- |
| ![Map](screenshots/2-map-27-floors.jpg) | ![Shop](screenshots/3-sky-market.jpg) | ![Boss](screenshots/4-storm-crown-boss.jpg) |

## Run locally

No build step, no dependencies, and no network access are needed; the
game is static files in `game/`.

```sh
python3 -m http.server 8080 --directory game
```

Then open <http://localhost:8080>. Sound starts after your first click.

## Contest result

Built for the make.fun bounty **"Make the best roguelike deckbuilder
game"** (`best-roguelike-deckbuilder-game-20261212-1600`). This is the
version that was judged. It finished on **13 December 2026** in
**4,158th place of 12,709 entries**, with a judge win rate of
**64.31%** and **$0** in prizes (paid places were the top 50). It did
not win; this repository is an honest archive of the finished entry.

## License

MIT — see [LICENSE](LICENSE). The game code and artwork in this
repository are covered by that license; no third-party libraries are
bundled.
