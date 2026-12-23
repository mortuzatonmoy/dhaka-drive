# ঢাকা ড্রাইভ · Dhaka Drive

A small original 3D browser driving game set in a fictional neighbourhood inspired by Old Dhaka. Five connected streets, procedural Bengali shopfronts, balconies, overhead wires, parked rickshaws, moving CNGs, a tea stall, and five exploration landmarks. All visual assets are generated in code. This is a stylized prototype, not a recreation of an actual Dhaka neighbourhood or GTA assets.

[এখানে খেলো · Play now](https://mortuzatonmoy.github.io/dhaka-drive/) — starts the playable driving scene immediately. No login, installation, or separate Start button required.

## Play locally

Node.js 20+ is sufficient; no package installation is required.

```sh
node preview.mjs
```

Open http://127.0.0.1:4173. The complete deployable game is in `dist/`; any static HTTP host can serve it. WebGL2 is required. Three.js r170 and its MIT license are vendored for self-contained hosting. No external asset, CDN, account, or API calls are made by the game.

## Controls

- WASD or arrow keys: accelerate, reverse, steer.
- Space: brake. R: reset to the starting road.
- C: switch chase / overhead / bonnet camera.
- M: optional synthesized engine audio. H: horn when sound is on.
- Escape: pause. Mobile touch buttons support simultaneous steering and acceleration.
- Drive into the five gold markers in any order; continue free driving after visiting all five.

## Verification

`node --test tests/physics.test.mjs` covers acceleration, reverse, braking, steering, collision recovery, speed-safe wall collision, boundaries, and the five-road layout.

No walking mode, combat, multiplayer, persistence, or detailed real-world simulation is included. Cars use a lightweight kinematic model, and the CNGs follow a fixed route.
