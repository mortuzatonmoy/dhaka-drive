# ঢাকা ড্রাইভ · Dhaka Drive

[এখানে খেলো · Play now](https://mortuzatonmoy.github.io/dhaka-drive/) — opens directly in the playable city. No login or installation.

An original, stylized 3D browser game inspired by Dhaka. The 40 × 40 street grid contains 80 streets and 1,600 intersections. Streets are now 22 game metres wide, with **four marked lanes**, spaced 48 metres apart across a roughly 1.9 km city.

## Explore on foot or by car

- Drive an original orange **DHAKA GT** supercar with a low wedge body, dark glazing, wide wheels, rear diffuser and spoiler.
- Stop and press **E or F** to get out. Walk with WASD/arrows; A/D turn and W/S move forward/backward. Hold Space or Shift to run.
- Return to within 3.5 metres of the parked car and press E/F to get in. Exit checks both doors and refuses blocked positions or a moving car. The parked car stays where you left it and is marked red on the map.
- Mobile has an enter/exit button and simultaneous movement buttons; the brake button becomes the run button on foot.
- Explore parks with benches and trees, bounded ponds, open football fields, Bengali storefronts and pedestrian overbridges. Stairs and bridge decks support walking; cars pass underneath.
- Random nearby pedestrians, bicycles, pedal rickshaws, CNGs and other cars follow lanes and slow for the player and nearby traffic.
- Desktop population: 36 pedestrians, 18 rickshaws, 18 bicycles, 6 CNGs and 14 cars. Small/touch screens: 24, 12, 12, 4 and 8. At most 49 detailed blocks are streamed using pooled instanced meshes.
- Local/full-city map and five exploration markers, reachable on foot or by car.

## Collisions

A lightweight arcade physics model uses substeps for car motion, relative closing speed, vehicle mass and collision impulses. Buildings, bridge supports, pond boundaries and city edges stop the player. Moving traffic receives a shove and loses momentum through friction. A hard bicycle impact (closing speed at least 4 m/s) separates the wheels; the rider falls at 3 m/s or above. Wheels and riders follow gravity and settle at ground level. Pedestrians can fall on impact. Damage and fallen poses are non-graphic, simplified animations rather than a full rigid-body/ragdoll engine. Damaged actors are recycled after they are sufficiently far away.

Other drivers react in **Bengali text speech bubbles**, including mild profanity. The top-bar “কথা চালু / কথা বন্ধ” button toggles reactions. This version has no generated voice, engine sound or music.

## Controls

- WASD / arrows: drive or walk; A/D steer or turn.
- Space: driving handbrake; on foot, run. Shift also runs.
- E / F or the on-screen button: exit / enter the car.
- C: change camera. R: return to the starting street. Escape: pause.
- “গাড়ি ফেরাও” resets both the character and the car to the start.

## Run and verify

Node.js 20+; no package installation is needed.

```sh
node preview.mjs
node --test tests/*.test.mjs
```

Open http://127.0.0.1:4173. The self-contained static game is in `dist/`; the root entry serves the same game on GitHub Pages. Three.js r170 and its MIT licence are vendored. WebGL2 is required; there are no external assets or API calls.

22 automated checks cover driving and steering, boundaries, four-lane routes, walking/running, safe car entry/exit at every angle, obstacle collisions, impact momentum, bicycle damage and gravity, bridge stair/deck support, city variety, and bounded rendering pools with finite transforms.

This is a fictional city with original procedural assets. It does not reproduce GTA assets or an exact Dhaka map. No combat, multiplayer or persistent save is included.
