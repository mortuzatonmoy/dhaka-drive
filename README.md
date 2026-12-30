# ঢাকা ড্রাইভ · Dhaka Drive

[এখানে খেলো · Play now](https://mortuzatonmoy.github.io/dhaka-drive/) — opens directly in the playable city. No login or installation.

An original, stylized 3D browser game inspired by Dhaka. The 40 × 40 street grid contains 80 streets and 1,600 intersections. Streets are 22 game metres wide, with **six marked lanes** (three each way), a paved footpath on both sides and zebra crossings at every junction. The next street comes after anything from two to six houses, so blocks differ in size and shape across a roughly 2.5 km city. The layout is random but fixed, the same on every visit.

## Open-world play

- **Beyond the city:** a steel bridge crosses the river to a village of rice fields, dirt roads and tin houses, and on to green hills with a winding road and crests to jump from. East of the city is an airport with a drivable runway and a jet that takes off and lands. Launches and porters work the jetties. Police follow everywhere.
- **Railway:** trains run through the middle of the city. Gates drop at every street and traffic waits; standing on the line ends badly.
- **Landmarks:** a floodlit stadium, an old fort, a university, a zoo, a neon mall, a cinema, a railway station, a hospital and a police station, plus an industrial quarter.
- **Go inside:** almost every house, shop and landmark has a door (E). Eat, sleep, read, see a film, or hide until stars fade.
- **Streets:** islands at some junctions, dug-up lanes, petrol pumps (nitro and a quick repair), car parks with cars to take, and lanes too narrow for cars, where patrol cars cannot follow.
- **Superbike:** a racing motorcycle with a top speed of 190 km/h; nitro and upgrades make it quicker off the mark, not faster.
- **Crashes:** hard hits throw people off their feet and turn vehicles over, yours included. Weight and speed decide the result: bicycles fly, buses barely move, off-centre hits spin a vehicle round, and shoved cars run into the next one. Heavy vehicles need more road to stop and can hit you on foot. Passers-by gather to look.
- **Neighbourhoods:** Old Dhaka's painted houses and tangled wires, glass towers with gates and hedges, markets with striped awnings and heaped stalls, tin-roofed settlements, and factories and container yards, and the ordinary middle city.
- **Street life:** dogs trot along and follow you on foot, cows graze or hold up a lane, crows scatter, and jhalmuri sellers serve a ৳20 snack. Dogs and crows dodge. A cow that is run into is shoved or bowled over, gets up and trots off; a seller's tray goes flying. No animal is killed.
- **Any vehicle, any time:** V (or the phone) lists every vehicle, free, on the nearest road. Not available while wanted or in a race. Paint and upgrades belong to vehicles you own.
- **Borrow or take:** next to someone else's vehicle, E borrows it for a small fare with no police; T takes it by force.
- **Photo mode (O):** freezes the game. Drag to turn, scroll or pinch to zoom, WASD and Q / E to move, then save a JPEG without the HUD.
- **Drive anything:** walk up to a car, CNG, rickshaw, bicycle, motorcycle, leguna, ambulance, bus or an empty police car. Each has its own speed, weight, handling and damage.
- **Wanted level:** hitting people, crashing, punching and stealing raise up to five stars. Police cars chase along the streets and officers continue on foot. They search where they last saw you, so break away and stay hidden to lose stars. Arrest means a fine. From three stars they park roadblocks ahead of you (one side is always open); at five, faster RAB cars join.
- **Style pays:** hold the handbrake in a corner to drift, squeeze past traffic for near misses, and chain them into a combo that pays out when it ends. A crash loses the chain. Both refill your nitro (Shift).
- **Races:** three named rivals in the same class as your vehicle, with a countdown and live positions. Jobs pay by place; story races need the top two. Rickshaw races lend you a rickshaw.
- **Upgrades:** engine, brakes and tyres, body and nitro tank, three levels each, for every vehicle you own.
- **Thirty hidden keepsakes** on footbridges, in parks, on fields and pavements; five fuchka stalls that fill your nitro; and three daily challenges.
- **Money and health:** hospital, tea stalls and Mamun's garage (repair, paint, buy vehicles). A repaint out of police sight clears your stars.
- **Phone (P):** a fourteen-mission story in two chapters from Mamun, Ruby, Ustad Kalam, Dr Nasrin and Shamim, plus endless passenger, parcel, leguna, ambulance and race jobs. Leguna, ambulance and rickshaw jobs lend you the vehicle.
- **Time trials and survival:** three circuits with gold, silver and bronze times, and a police hunt that gains a star every forty seconds. Personal records are kept in the browser. “চ্যালেঞ্জ দাও” makes a link carrying your time for a friend to beat; there is no server, so the times in links are not verified.
- **Traffic manners:** people keep to the footpath and cross on the zebra when the light allows; fast vehicles slow down behind slower ones or change lane when it is clear.
- **The rich quarter (অভিজাত নিবাস):** ten great houses of two or three storeys on the east side, in three styles, with front gardens, fountains, parked cars and swimming pools. Every front door is open and every room can be walked into (`plots.js`, `estate.js`, `villa.js`).
- **Lighter on phones:** `device.js` recognises a phone even on the desktop site, asks for plainer graphics when the best are refused and carries on when the browser takes them away and gives them back. Great houses and stations have simpler shapes there and leave memory when far away.
- **Weak computers:** the name of the graphics card and the speed seen last time decide whether a computer starts with simpler shapes; all modules are fetched at once and materials are prepared before the first picture.
- **Stations:** stairs up to the metro hall and platform, a railway station with platforms, benches, signs and a footbridge (`platforms.js`, `stations.js`).
- **Metro and river:** an elevated line runs along street 23 with moving trains and five stations. Ride between them for ৳40. Boats row on the ponds and the river beyond the western edge.
- **Festivals:** Pohela Boishakh (13–15 April) hangs bunting and paints alpana on junctions; Eid brings lights and crescents. They follow the date, or can be chosen in settings. Eid dates are calculated and may differ from the moon sighting by a day.
- **Living city:** day and night, rain and flooded streets, traffic signals, buses, rush-hour jams, fleeing crowds and fist fights (non-graphic).
- **Sound:** the engine and car horn are original recordings generated with Sound, bundled as mono WAV files. Crashes, tyres, nitro, siren, rain, thunder, phone, coins and bells are made in code (`sfx.js`). H or the mobile horn button sounds the horn; Q toggles audio. Sound starts after the first keyboard/touch interaction and stops during pause. There is no music.
- **Map:** round, with the player in the middle. It turns with the vehicle so that ahead is always up; “উ” on the rim marks north. A yellow line shows the shortest way along the streets to the current mission or through the remaining checkpoints. M switches to a still view of the whole city.
- **Saving:** money, health, vehicles, story and discoveries are kept in this browser. “সব মুছে নতুন খেলা” in the pause menu erases them.

- **Big map:** M (or a tap on the round map) opens the whole world. Drag, zoom, and tap anywhere for a yellow route, inside or outside the city.
- **Flying:** a helicopter and a small plane, roof landings, and a parachute that opens by itself if you forget.
- **Rides:** board the train at the station and the river launch at the terminal or the beach pier; walk about inside or on the roof.
- **Beach and village:** a beach (`shore.js`) with rippled sand, waves that run up it, breakers, parasols and moon boats; everyone there is a grown-up in swimwear, and two or three come over to say hello, and cycle-vans, tractors, cyclists and walkers on the village roads.
- **Damage and traffic:** doors, bumpers and bonnets come off, tyres burst. Traffic turns at junctions, changes lanes, honks and pulls over for sirens.
- **Weapons:** a pistol and a shotgun from the start; stick, hockey stick, slingshot and an automatic rifle on the phone. Blows knock people down; bullets kill. Money lies beside the dead (walk over it), and the police come. Children can never be hit. Six more missions use the new places.

## Controls

M big map · 1–7 weapon · T roof or inside while riding · In the air: Space up, Shift down, E jump, then Space for the parachute

WASD / arrows move · E or F get in / out (at any speed: jump out and the car rolls on), use a place · G garage while driving · Space handbrake / drift, or jump / climb on foot · Shift (or N) nitro or run · H horn · X or click punch (three in a row make a combo) · Z kick · hold B or the right mouse button to guard, or to aim when a gun is in hand, X while guarding to shove · P phone · G talk to someone · V any vehicle · T take by force · O photo · Q sound on/off · C camera · M map · R back to the nearest road · Esc pause. Touch screens have their own layout that keeps the road clear: map in the corner (tap for the whole city), steering on the left (a thumb can slide between the two arrows), pedals on the right, nitro level on its button, and actions only when there is something to do. Camera, sound, photo and return-to-road are in the pause menu. Turning the phone sideways gives the widest view.

**Mouse look:** move the mouse, with nothing held down, to look all the way round, driving, walking or indoors. In a moving vehicle the view swings back behind it after a moment. On foot, W walks where the camera looks. The pointer is held by the game from the first key or click; Esc releases it and pauses.

**Gamepad:** left stick steers · RT / LT drive and reverse · A handbrake or run · B / RB nitro · X horn or punch · on foot RT kicks and LT guards · Y get in / out · LB camera · Back phone · Start pause · D-pad up any vehicle, left garage or metro, right map · in menus, D-pad up / down moves, A selects and B closes.

**Settings** (pause menu): graphics quality, festival dressing and a frame counter. On automatic quality the game lowers shadows and resolution when it runs under 32 frames a second.

## Code map

`crash.js` (weights, spin, sliding), `human.js` (people), `blood.js`, `flight.js` (aircraft, falling, parachute), `rides.js` (train and launch decks), `weapons.js`, `outlife.js` (village and beach people), `bigmap.js`, `damage.js`.

`rules.js` (vehicles, wanted level, signals, clock, save data), `missions.js` (story, jobs, step engine) `physics.js`, `stunts.js` (nitro, drift, combo), `extras.js` (upgrades, keepsakes, daily challenge), `modes.js` (trials, survival, records, settings), `metro.js` (line and timetable), `districts.js` (neighbourhoods and their buildings), `landmarks.js`, `outlands.js` (land, heights and bounds outside the city), `railway.js`, `interiors.js`, `route.js` (map line, photo camera) and `gamepad.js` are free of rendering code. `police.js`, `city-world.js`, `sky.js`, `audio.js`, `sfx.js`, `rivals.js`, `scenery.js` (trains, boats, festivals), `streetlife.js` (animals, sellers), `outland-scene.js` (land outside the city, trains, rooms, parked cars) and `models.js` build the world; `game.js` connects everything. When changing any file in `dist/`, change the `?v=` tag everywhere too so browsers do not mix old and new files. Open with `?debug` to expose the live game as `dhaka` in the console.

## The city

**Pavement life** (`crowd.js`): tea stalls, fruit and vegetable sellers, shoppers, bus queues, chatting neighbours, football, picnics, joggers, anglers, and people who wait for a gap and cross the road. What is going on depends on the neighbourhood, the hour and the rain. Children always get clear and cannot be hit. `details.js` adds washing, roof plants, AC boxes and tangled wires.

**Police:** a single slip is forgiven; a second soon after brings one star. Patrols need time to arrive and give up sooner; roadblocks start at four stars.

- Explore parks with benches and trees, bounded ponds, open football fields, Bengali storefronts and pedestrian overbridges. Stairs and bridge decks support walking; cars pass underneath.
- Desktop population: 36 pedestrians, 18 rickshaws, 18 bicycles, 6 CNGs, 14 cars, 5 buses, 7 motorcycles, 3 legunas and an ambulance. Small/touch screens: 24, 12, 12, 4, 8, 3, 4, 2 and 1. Nearby animals and sellers come from small pools. At most 49 detailed blocks are streamed using pooled instanced meshes.

## A living city

- **Faces of women** (`face.js`): modelled feature by feature, with real eyes, lids, lashes and hair in locks.
- **Falls** (`fall.js`): people go down the way the blow drove them, crumple when shot, land in many poses and get up again.
- **Damage** (`damage.js`): bodies dent where they are hit and lose paint there; a dead engine burns, then the tank goes up and can set off cars near by.
- **Gunplay** (`marks.js`): kick, brass, dust and holes in walls; shooting from the driving seat (left mouse or X; a red button on phones).
- **Smoke and fire** (`fumes.js`), **corner shade** (`occlude.js`, computers only, switched off by itself when the picture slows down).
- **Materials** (`pbr.js`): physically based throughout. The live sky, with the city edge below it, lights and reflects in everything; rooms have their own. Bumps and roughness for brick, plaster, tar, tin, leather, cloth and floors, clear-coated paint, chrome and window glass. Phones that slow down drop back to the lighter look.
- **Look:** far skyline, painted brick, plaster and tar, moving sun, clouds and stars, neon signs, puddles and reflections (`surface.js`, `skyline.js`, `sky.js`).
- **Places:** our own takes on the parliament area, Shapla square, TSC, Hatirjheel, Karwan Bazar, Sadarghat, a mosque and a school.
- **Sound:** traffic hum, voices, birds, crickets, water, hawkers and rickshaw bells by district and hour, all made in code.
- **On foot:** walk to the door, open it and get in; pull a driver out; jump, climb, vault; swim in ponds, the river and the sea (`moves.js`).
- **Daily life:** school and office hours, prayer times, quiet nights, people using shops, buses and rickshaws, drivers who get out to argue.
- **Horses, beach bike, selfies:** saddled horses that walk, trot and gallop and four-wheeled bikes wait on the sand (`mounts.js`); on foot, `I` or the phone's camera takes a picture of yourself in five poses (`selfie.js`).
- **Earlier versions:** five past states of the game live in `old/1`–`old/5` and open from the phone; each keeps its own save and borrows three.js and the sounds from `dist/`.
- **Inside:** street-side houses have open doors, 22 kinds of room including a two-storey house with a staircase you can walk up, an upstairs flat and a way to the roof (`interiors.js`).

## Light, seasons and small things

- **Seasons** (`season.js`, `drift.js`): by the date or chosen in the settings. Winter mist and shawls, spring petals, kadam and rain in the monsoon.
- **Light and water** (`sky.js`, `surface.js`): golden evenings, soft shade under buildings, moving water that mirrors the sky.
- **Streets and ground** (`streetscape.js`): covers, drains, bills, planted dividers, windows on plain walls, grass, wild flowers, lilies and reeds.
- **Faces** (`batch.js`, `human.js`): people blink, move their lips and show their mood; walking turns into running smoothly.
- **Rooms** (`furnish.js`, `decor.js`, `finish.js`): 21 kinds, each with its own floor, walls, light and furniture: stocked shelves, kitchens, wards, a gaming den, a bookshop's worth of books. About a hundred modelled pieces; the city is not drawn while you are indoors.
- **Camera and sound**: the view hangs back with speed, heels in bends and shakes from blows. Buses, three-wheelers and motorcycles each sound different, and footsteps depend on the ground.

## The player

- **Body and gait** (`hero.js`): leather jacket and dark glasses, a waist that bends and feet that roll. Walk and run come from joint curves of real gaits, and the stride is measured so that the standing foot does not slide. Sprint 8.4 m/s.
- **Guns** (`weapons.js`): magazines, reloading, pellets, a view over the shoulder. Without a mouse a red ring marks who would be hit.

## Trees, village, driving feel and fights

- **Trees** (`trees.js`): krishnachura, coconut palm, banyan with hanging roots, mango and banana, stirring in the wind.
- **Buildings** (`facade.js`): balcony grilles, washing on lines, pots, and arches, columns, balustrades and crests in the old town.
- **Village** (`village.js`): mud houses under thatch, standing rice and mustard, hens, ducks and a market marked on the big map.
- **Driving feel** (`feel.js`): bodies dip and lean on springs, wet roads slide and need longer to stop, buses are slow to answer.
- **Fighting** (`brawl.js`): combos, kicks, guards and shoves; people stagger, hit back after drawing their arm, and passers-by part the two.
- **Far away** (`low.js`, `blocks.js`): distant people, vehicles and trees use simple shapes, and only blocks ahead are drawn.

## People, vehicles and things

- **People** (`human.js`, `batch.js`): rounded bodies in shirts, lungis, panjabis, sarees, kameez, hijabs and burqas; many heads of hair, stout and slim builds, children; a walk whose feet stay where they are put down. Only what is in view is drawn.
- **Vehicles** (`shapes.js`, `vehicles.js`): curved bodies, clear glass that mirrors the sky, seats and steering wheels, painted rickshaws and buses.
- **Breakables** (`breakables.js`): lamp posts bend or fall and go dark, stalls spill, bins, drums, pots and chairs fly, glass shatters, walls crack.
- **Talk** (`talk.js`, G on foot): greet, ask the way, bargain, give tea money or pick a quarrel. Everyone has a temper and remembers you.
- **Night** (`shutters.js`): shops roll their shutters down one by one, a watchman walks with torch and whistle, dogs run in a pack; homes in the lanes can be entered.

## Run and verify

Node.js 20+; no package installation is needed.

```sh
node preview.mjs
node --test tests/*.test.mjs
```

Open http://127.0.0.1:4173. The self-contained static game is in `dist/`; the root entry serves the same game on GitHub Pages. Three.js r170 and its MIT licence are vendored. WebGL2 is required; there are no external assets or API calls.

241 automated checks cover driving, walking, collisions, city streaming, vehicles, wanted level, signals, save data, every story mission, police pursuit and arrest, time trials, records, the metro, festivals, gamepad input, the uneven street grid, routes, neighbourhoods, animals, the land outside the city, railway gates, rooms, narrow lanes, crash physics, street fights, pavement life and long-running traffic.

This is a fictional city with original procedural assets, characters and music. It does not reproduce GTA assets or an exact Dhaka map. Blood is slight and stylised, and can be switched off in settings. People get up again. There is no multiplayer.

Audio assets: `dist/audio/engine.wav` (7.9 s) and `dist/audio/horn.wav` (1.5 s), 32 kHz mono PCM. Generated source recordings were edited only for level, sample rate, fades and an engine loop crossfade. Original WAVs and continuation data are kept outside the public repository.
