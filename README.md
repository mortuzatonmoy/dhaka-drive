# ঢাকা ড্রাইভ · Dhaka Drive

[এখানে খেলো · Play now](https://mortuzatonmoy.github.io/dhaka-drive/) — starts driving immediately; no login, installation, or Start button.

A stylized original 3D driving game inspired by Old Dhaka, with a **40 × 40 street grid**: 40 north–south streets, 40 east–west streets, and 1,600 intersections. Streets are 32 game metres apart, spanning roughly 1.26 km on each axis.

## City and traffic

- Bengali storefronts, balconies, water tanks, trees, sidewalks, and overhead wires.
- Randomly placed, animated pedestrians, pedal rickshaws with riders and passengers, bicycles with riders, and CNGs.
- People walk along sidewalks; traffic follows road lanes and slows for the player and nearby traffic.
- Nearby neighbourhoods stream in as you drive. At most 49 blocks are detailed at once, using pooled instanced meshes.
- The full city map and a local traffic map can be toggled with the map button.
- Five exploration markers can be visited in any order; free driving continues afterward.
- The nearby population is regenerated as you explore: desktop uses 36 pedestrians, 18 rickshaws, 18 bicycles, and 6 CNGs; smaller/touch screens use 24, 12, 12, and 4 respectively. This is a local simulation, not thousands of persistently simulated people.

## Driving

Responsive arcade steering makes low-speed corners tighter. Steering becomes gentler as speed increases, recentres smoothly, and the handbrake further tightens a moving turn. A following camera, mild body lean, and a small speed-dependent field-of-view change reinforce the driving feel. These are original simplified mechanics, with no GTA assets.

- WASD or arrow keys: accelerate, reverse, steer.
- Space: handbrake / tighter moving turn.
- R: reset to the starting street.
- C: chase / overhead / bonnet camera.
- M: optional engine audio; H: horn when sound is on.
- Escape: pause. Mobile buttons support simultaneous steering and acceleration.

## Run locally

Node.js 20+; no package installation is required.

```sh
node preview.mjs
```

Open http://127.0.0.1:4173. The standalone game is in `dist/`; the repository root also has a directly playable entry for GitHub Pages. WebGL2 is required. Three.js r170 and its MIT licence are vendored. The game makes no external asset, account, or API calls.

## Verification

```sh
node --test tests/*.test.mjs
```

Checks cover driving, responsive turns, handbraking, collision recovery, all four world boundaries, travel beyond the old map, 40 × 40 road layout, bounded streaming, random actor routes, and finite scene transforms when moving between distant neighbourhoods.

This is a fictional neighbourhood, not an accurate Dhaka map. No walking player mode, combat, multiplayer, or persistent progress is included.
