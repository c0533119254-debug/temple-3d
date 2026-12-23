# Asset licenses — Beit HaMikdash 3D (גרסה 105)

All third-party 3D assets bundled with this build are recorded here. Clothing
(ketonet, avnet sash, migbaat wrap), carried props, and the procedural
animation clips (Idle, Walk, WalkCarry, Reach, Carry, HandsUp, Bow) in the
tours were added in this project and are not part of the upstream packs.

## Character and rig — `src/chars/kohen.glb`

- **Model:** Quaternius, “Superhero Male” full-body base from the
  **Universal Base Characters** kit (August 2025), Regular-compatible
  humanoid proportions with a Humanoid / Unreal-style rig (pelvis, spine_01…,
  upperarm_l/r, finger bones). Average ~13k triangles. Game-ready topology.
- **Upstream pack:** [Universal Base Characters](https://quaternius.com/packs/universalbasecharacters.html)
  (free Standard zip via [itch.io](https://quaternius.itch.io/universal-base-characters)).
- **File used here:** a glTF 2.0 packing of `Superhero_Male_FullBody.gltf` +
  `.bin` from `Base Characters/Godot - UE/` in that Standard zip. Texture
  image entries were already removed in the CC0 vendor copy we used
  (the figure is tinted in the app: skin on face, hands and feet; linen on
  the garment).
- **Vendor copy / evidence:** the Standard-zip license file is kept beside
  the model as `src/chars/License_UBC_Standard.txt` (CC0 1.0, pack date
  2025-08-18). Courtesy also to the strch.ing CC0 vendor unpacking of the
  same mesh.
- **Modifications in this project:** packed as a single GLB; a vertex-color
  mask is painted at load time (R = exposed skin on head/hands/feet, G =
  covered body) so a long white ketonet can be shown without modern printed
  clothes. A long robe, a sash wound around the waist with hanging ends
  (avnet, not a ring), a wound head wrap (migbaat / mitznefet), the tzitz
  where relevant, and carried props are local geometry.
- **License:** [CC0 1.0 Universal](https://creativecommons.org/publicdomain/zero/1.0/).
  No attribution is legally required. Courtesy credit: **Quaternius**
  (https://quaternius.com).
- **Note:** Quaternius later published a “Quaternius Asset License (QAL)
  v1.0” (2026-08-28) for some *future* releases. That license is not
  retroactive to this August 2025 Standard pack, whose pack page and the
  bundled `License_Standard.txt` mark it as CC0. CC0 cannot be withdrawn.

## Animations

The clips Idle, Walk, WalkCarry, Reach, Carry, HandsUp and Bow are
procedural (written for this project on the Universal Base Characters
rig). They are not taken from the Universal Animation Library. HandsUp
follows Mishnah Tamid 7:2 and Sotah 7:6 (“נשאו כפיהם”, hands raised);
the later synagogue custom of splitting the fingers into a shin is not
posed here, because it is not stated in those mishnayot.

## Not bundled (evaluated, left out)

- The earlier **Ultimate Animated Character Pack** human (`kohen_v104.glb`,
  CC0 Quaternius / UMRAM-Bilkent glTF) is kept only as a local rollback
  and is not shipped in the 105 zip. It was too blocky in close tour
  shots, and its “Working” clip read as a crouch.
- **Kenney “Blocky Characters” 2.0** (CC0): still too blocky for close-ups.
- **Papyszoo `animated_human.glb`**: static mesh, no skin or clips.

## People kit (146.0): MakeHuman base mesh

- **What:** the body of every person in the crowds (city, Temple Mount, courts) since 146.0.
  The MakeHuman base mesh, its macro shape targets (male / female / child),
  the default skeleton weights, and the eye helpers. Built offline by
  `tools/people/build_people.py` (arms lowered from the A-pose, decimated to
  two levels of detail, clothes as shells taken from the body itself) and
  stored as data inside `src/main/20-living-city.js` (`PKIT`).
- **Source:** https://github.com/makehumancommunity/makehuman (`makehuman/data/3dobjs/base.obj`,
  `targets/macrodetails/*`, `rigs/default_weights.mhw`).
- **License:** the MakeHuman assets are released under
  [CC0 1.0 Universal](https://creativecommons.org/publicdomain/zero/1.0/)
  (see the repository's LICENSE.md, section C, and the headers of each file).
  Courtesy credit: the MakeHuman team / Data Collection AB.

## Tour kohanim (174.0): Microsoft Rocketbox — `chars/kohen_rb.wasm` (a GLB file), `chars/kohen_anims.json`

- **What:** body, face, robe and textures of the tour kohanim since 174.0, four faces,
  and two motion-capture clips (walk, standing idle).
- **Source:** https://github.com/microsoft/Microsoft-Rocketbox
  (`Assets/Avatars/Adults/Male_Adult_15` body and face; faces of `Male_Adult_02`, `_03`, `_05`;
  `Assets/Animations/.../m_walk_neutral_01`, `m_idle_neutral_01`).
- **License:** MIT (Copyright (c) 2020 Microsoft), see the repository's `LICENSE.md`.
  Redistribution in this site is allowed under MIT; this notice keeps the copyright line.
- **Modifications in this project** (`tools/people/rb/`): re-posed to a T-pose and bound to the
  skeleton of `chars/kohen.glb` so the 170.x Mishnah clips play on it; cap, buttons, pocket and
  sandals removed; robe lengthened to above the heel (Rambam, Klei HaMikdash 8:17);
  avnet three fingers wide wound layer on layer (8:19) at the heart (10:2); mitznefet
  wound "like a hat" (10:2). Textures resized to WebP, mesh quantized.
- **174.1:** beards painted on the faces of `Male_Adult_02` and `_03` from the beard of `Male_Adult_05`
  (same library); robe skirt re-weighted so a kneeling kohen does not spread it.

## Tamid lamb (174.1): Microsoft Rocketbox — `chars/lamb_rb.wasm` (a GLB file)

- **Source:** https://github.com/microsoft/Microsoft-Rocketbox `Assets/Animals/Sheep_White_01`.
- **License:** MIT (Copyright (c) 2020 Microsoft), same as above.
- **Modifications** (`tools/people/rb/sheep.mjs`, pose in `lamb_pose.json`): baked to two static poses,
  standing and bound (legs gathered together under the belly); texture resized to WebP and lightened.

## People of the city and Temple Mount (174.2): Microsoft Rocketbox — `chars/people/*.wasm`

- **What:** ten people shown only near the camera (GLB files with a .wasm name so the Claude
  artifact serves them): `w02`, `w15` (`Female_Adult_02`, `_15`), `m02`, `m08`, `m14`
  (`Male_Adult_02`, `_08`, `_14`), `h03`, `h06` (`Business_Male_03`, `_06`), `cm1`, `cf1`
  (`Male_Child_01`, `Female_Child_01`), `levi` (`Male_Adult_15`, white robe without the
  priestly belt). Walk and idle clips are the same motion capture as the kohanim.
- **Source / License:** https://github.com/microsoft/Microsoft-Rocketbox, MIT, as above.
- **Modifications** (`tools/people/rb/civize.mjs`, `civ_build.py`, `beard.py`): bound to the
  `chars/kohen.glb` skeleton; women's skirts lengthened to mid-calf; beards painted on
  `Business_Male_03`/`_06` from a beard of the same library; tie of `_03` recolored white;
  textures resized to WebP, mesh quantized. Kippa, hat and tichel are drawn in code.
