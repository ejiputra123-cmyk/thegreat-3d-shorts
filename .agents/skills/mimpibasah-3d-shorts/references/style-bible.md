# Style Bible: `@MimpibasahWNI` High-Detail Stylized 3D Toon Shorts

Target output: **Vertical 9:16 (`1080x1920`), 30fps**, rendered in **Three.js**.

---

## 1. Visual Art Style, Craft & Shading (Anti-Flat Rule)
- **Look:** Rich, lived-in **stylized 3D miniature dioramas** (low-to-mid-poly compound meshes) with **smooth matte/toon shading**, **subtle hand-painted procedural surface textures**, and **crisp, uniform black contour outlines** around characters, furniture, vehicles, architecture, and hero props.
- **STRICT ANTI-SLIDE RULE:** **NEVER render flat 2D PowerPoint/infographic slides over an empty solid-color background.** Even abstract scientific or mechanical concepts (light waves, prisms, intestines, pinball molecules, charts) MUST be staged inside a **tangible, physical 3D miniature diorama** (e.g., a wooden physics workbench with brass stands, chalkboard, lamp, and shelves; a real 3D arcade pinball cabinet; a detailed outdoor landscape with layered hills, grass tufts, and rocks).
- **Mandatory 3-Layer Depth Composition (Every Shot):**
  1. **Foreground:** Framing depth elements (desk edges, notebooks, mugs, grass tufts, pebbles, fences, floating dust motes, cables).
  2. **Midground (Hero Zone):** Multi-part characters and hero mechanisms/props grounded with real cast shadows.
  3. **Background:** Real architectural walls (wood planks, baseboards, windows, shelves, framed posters, brick/tile patterns) OR multi-layered outdoor horizons (distant hills, trees at multiple Z-depths, multi-puff 3D clouds, gradient sky dome).
- **Compound Multi-Part Geometry (No 1-Primitive Laziness):**
  - Never represent hero props with a single bare sphere/box/cylinder. Build every hero prop from **5–12+ distinct sub-parts**:
    - *Trees:* tapered trunk + branches + 4–6 overlapping foliage clusters + ground grass tufts.
    - *Rocks/cliffs:* clustered faceted/beveled boulders + smaller pebbles + moss patches.
    - *Desks/benches:* beveled tabletop + legs + drawers + metallic handles + clutter (lamp, cup, papers, tools).
    - *Clouds:* 5–7 overlapping soft spheres at varied scales and Z-depths.
    - *Machines/instruments:* casing + bevels + rivets/screws + dials/gauges + cables + brass/metal accents.
- **Materials & Subtle Procedural Textures (Blender-Grade Soft Matte PBR):**
  - Use **Soft Matte PBR (`MeshStandardMaterial`, `roughness: 0.80–0.88`, `metalness: 0.04`)** via `createToonMaterial()` in `src/toonMaterials.js` instead of flat 3-step `MeshToonMaterial`. For brass/gold/metal props use `createMetallicMaterial()` (`roughness: 0.28–0.34`, `metalness: 0.80`), and for honey/water/glass use `createGlossyLiquidMaterial()` (`MeshPhysicalMaterial` with `clearcoat: 1.0`).
  - Pair matte PBR materials with **subtle procedural `CanvasTexture` surface maps** on large surfaces (wood grain planks, plaster wall noise, grass blades, rock speckles, asphalt cracks, paper fibers, brushed metal) so sets feel tactile and rich rather than sterile flat plastic.
- **Outlines:** Apply uniform crisp black contour outlines via Three.js `OutlineEffect` (`three/examples/jsm/effects/OutlineEffect.js`, `defaultThickness: 0.0028–0.0032`) on top of Soft Matte PBR materials so characters and props keep the signature `@MimpibasahWNI` comic contour while gaining rich 3D lighting volume.
- **Cinematic Lighting, ACES Filmic Tone Mapping & Restrained RoomEnvironment IBL (Every Scene):**
  - Always initialize via `src/cinematicLighting.js`: **`THREE.ACESFilmicToneMapping`** (`toneMappingExposure: 0.92–0.96` so warm golds, shadows, and midtones stay rich and saturated—never overexposed/pastel), **`RoomEnvironment` IBL** (`PMREMGenerator`, restrained `scene.environmentIntensity: 0.12–0.22`), and **`THREE.PCFShadowMap`** (`2048x2048`, `shadow.radius = 3.5`).
  - **High-Contrast Key-to-Fill Ratio (NO Flat Washout!):** Keep `HemisphereLight` LOW (`0.14–0.28`) so the directional `KeyLight` (`0.95–1.65`, tight frustum `-4.6` to `4.6`, `shadow.intensity: 0.82–0.92`) and contrasting-temperature `RimLight` (`0.55–1.05`) carve rich 3D form and dramatic readable cast shadows.
  - **Calibrated Practical Lights (Physical Candela Units):** Whenever a visible light source exists in the set (torches, hanging warung bulbs, glowing honey jars, brain HQ sirens, windows), place real **`PointLight` / `SpotLight`** sources calibrated in candela (`intensity: 6–18` for compact diorama rooms, `decay: 2`) paired with soft additive glow halos (`createLightHaloSprite()`).
  - **Feathered Contact Shadows & Atmosphere:** Place soft radial-gradient contact shadows (`createSoftContactShadow()`) under feet and hero props so nothing floats, plus volumetric sunbeams, dust motes, sparks, steam, or gentle depth fog.

---

## 2. Character Rig & Acting Specification
Every human character shares a detailed procedural rig:
- **Torso:** Smooth 3D capsule/pill (`CapsuleGeometry`), no neck, styled with detailed `CanvasTexture` clothing (collar, buttons, pocket, belt, tie, vest, or jacket seams—never a plain flat color block).
- **Head:** Oversized 3D sphere (`SphereGeometry`) sitting directly atop the torso with sculpted multi-part hair/headgear (layered hair tufts, glasses with lenses/frames, hats, helmets, mustache/beard, etc.).
- **Articulated Limbs (No Stiff A-Pose!):**
  - Build arms and legs with **upper + lower segments and elbow/knee bend pivots** (thin 3D tubes + spherical knob hands + oval shoes with soles).
  - Characters MUST actively **pose, turn 3/4 toward props, point, hold props** (magnifying glass, clipboard, coffee mug, phone, pointer stick), raise arms in panic, or lean in curiosity—never leave a character standing in a static front-facing A-pose across shots.
- **Archetypes:** Distinguish roles with unmistakable costume & silhouette details (teal shirt protagonist, vintage brown suit + mustache inventor, white lab coat + glasses scientist, yellow hard hat + vest + clipboard engineer, etc.).

---

## 3. 2D Facial Decals (No Lip-Sync)
- **Technique:** Render crisp high-resolution (`512x512`) 2D cartoon faces onto an offscreen HTML5 Canvas (`CanvasTexture`, transparent background) mapped cleanly onto the front hemisphere of the 3D head.
- **No Lip-Sync:** Characters do **not** lip-sync to the narrator. Swap expressions sharply on narration beats and combine with 3D comic FX (sweat drops, `?` icons, glowing lightbulbs, shock lines, blush marks).
- **Expression Library:** `neutral`, `curious` (one raised brow), `happy` (`^_^`), `panicked` (wide eyes + tiny pupils + sweat drop + clenched-teeth grid), `aha` (sparkling wide eyes + grin), `skeptical/bored` (half-lidded eyes + slanted mouth), `anxious` (wavy mouth), `embarrassed` (pink `///` cheek blush), `proud` (smug smile + tilted chin).

---

## 4. Diegetic 3D Signs & Graphic Decals (No Floating Web Badges)
- **Diegetic First:** Integrate labels naturally into the 3D world whenever possible—painted on **3D wooden signposts, framed wall chalkboards, lab clipboards, brass machine plates, taped cardboard signs, sticky notes, or backlit physical gauge panels** rather than floating flat white rounded-rectangle web UI badges.
- **High-Res Crisp Decals:** Render text decals at high canvas resolution (`512px–1024px`) with clean typography, subtle paper/wood/metal texture behind the text, and zero UV flipping or stretching.

---

## 5. Camera Direction, Framing & Transitions (3/4 Diorama Depth)
- **Ban Flat `0°` Mugshot Angles:** Default to **3/4 perspective diorama camera angles (`15°–35°` yaw + subtle high/low pitch)** so the viewer clearly sees 3D volume, wall corners, table depth, and real parallax. Use frontal symmetry only when deliberately motivated (e.g., mechanical cross-section macro shot).
- **Shot Variety & Motion:** Mix establishing wide-3/4 shots, over-the-shoulder/desk shots, macro mechanical close-ups, and slow dolly/arc/pedestal moves (1 sealed main camera move per shot per `shot-director`).
- **Transitions:** Use **fast horizontal whip-pan transitions with directional motion blur** between major acts, or smooth cutaway fades / cross-dissolves when peeling back a wall or shifting time of day.
- **Frame 0 is the Thumbnail:** Open on a richly dressed, brightly lit 3D diorama frame—never black or empty.

---

## 6. Strict 9:16 Vertical Layout Grid & Subtitles (`1080x1920`)
Enforce strict non-overlapping vertical zones so text/props NEVER collide with subtitles or YouTube Shorts UI:
- **`y = 0% – 10%` (Header / Watermark Zone):** Clean sky/ceiling + persistent top-left watermark (`TheGreat`).
- **`y = 12% – 60%` (Primary Hero & Diegetic Sign Zone):** ALL character faces, hero mechanisms, diagrams, and in-world readable signs MUST sit cleanly inside this zone.
- **`y = 64% – 76%` (Dedicated Subtitle Lane):** Reserved exclusively for burned-in **1–2 word pop-up captions** (bold white sans-serif + thick `10px` black outline + soft shadow, centered horizontally). **ZERO in-world text labels, cards, or key visual details may sit inside `y = 63%–77%`!**
- **`y = 78% – 100%` (Foreground / Shorts UI Safe Zone):** Ground plane, desk front, or foreground framing clutter only (keeps the bottom `22%` and right `15%` clear of YouTube Shorts buttons/title).

---

## 7. Default Persistent Watermark (Configurable)
- **Default Text:** `TheGreat` *(can be changed anytime here or overridden/disabled per video in the prompt)*.
- **Placement (Shorts Safe Zone):** Top-left safe zone (`x = 54px`, `y = 110px` at `1080x1920`).
- **Styling:** Bold clean sans-serif (`Montserrat ExtraBold` / `Inter Bold`, `36px` at 1080p), white at `60%` opacity with a thin dark stroke (`2.5px`) and soft drop shadow so it remains legible over both bright daytime and dark nighttime scenes.
- **Layering:** Render on the top overlay layer from `t = 0` through the final frame so it stays crisp and unaffected by whip-pan motion blur.

---

## 8. Human & Creature Anatomy Logic (Zero Surreal Limbs or Costume Bugs)
- **Contextual Clothing & Activity Logic:** Characters MUST dress logically for the scene and activity (e.g., wrapped towel / bare shoulders + foam bubbles when inside a bathtub or swimming pool, lab coat in a lab, apron/casual tee at a warung—**NEVER** place a character wearing a full buttoned work shirt inside a bathtub or shower!).
- **Connected Kinematic Hierarchy (NO Floating/Detached Body Parts!):**
  - Every limb MUST stay strictly parented in an unbroken chain: `Torso -> Shoulder -> UpperArm -> Elbow -> Forearm -> Wrist -> Hand/Fingers` and `Pelvis -> Hip -> Thigh -> Knee -> Shin -> Ankle -> Shoe`.
  - **NEVER** render detached floating fingers, severed hovering hands, or floating shoes! In close-up hand/finger shots (e.g., gripping a wet stone or pressing a button), the fingers MUST connect naturally to a visible palm, wrist, and forearm extending cleanly from the frame edge.
- **Strict Seating, Standing & Counter Clearance:**
  - Always compute exact Y placement from geometry math (`shoeBottomY === floorTopY`, `hipsY === seatTopY`).
  - When a character stands behind a solid counter/desk, place `characterZ < counterBackZ - 0.18` and ensure the counter cabinet extends solidly to `y = 0` (or give an open table clear leg space with feet strictly *behind* the front apron)—**NEVER** allow legs or shoes to clip through or poke out below the front of a solid counter!
  - When holding objects in front of the chest, angle elbows outward (`armZ`, `elbowX`) so forearms never slice through the torso capsule.
- **Creature Anatomy Consistency:** Animals and microbes (wombats, bees, birds, mammals, bacteria) must have coherent silhouette proportions, logically attached wings/tails/ears, and paws/feet resting cleanly on top of surfaces (never sinking halfway into rocks or floating above branches).

---

## 9. Environment Logic & Anti-Texture-Overlap (Zero Z-Fighting / Clipping)
- **Physical World & Architectural Logic:**
  - Every prop MUST rest on a physically plausible support: wooden signposts planted in soil/grass/concrete deck (**NEVER** planted inside swimming pool water!), characters standing on solid dry tiles/deck (**NEVER** standing on top of water!), bathtub edges clean and coherent (never blocked by random kitchen counters), and wall fixtures (mirrors, lamps, shelves, signs) spaced with clear margins so they never intersect each other.
  - Interior rooms must make architectural sense: walls, baseboards, windows, floors, counters, and doors align to a consistent world coordinate grid.
- **Strict Anti-Z-Fighting & Coplanar Separation Rules (ZERO Texture Overlap!):**
  - **Flush Corner Joinery:** Room back walls and side walls MUST butt cleanly edge-to-edge without overlapping coplanar boxes at corners (avoiding dark striped corner flickering).
  - **Monotonic Floor Layering:** Never place two horizontal planes at `y = 0`. Enforce strict vertical stacking clearances:
    - Floor top surface: `y = 0.000`
    - Rug / Mat / Puddle / Tile inlay: `y = 0.008`
    - Feathered Contact Shadow (`createSoftContactShadow`): `y = 0.014`
    - Character Shoe Soles / Furniture Feet: `y = 0.016`
  - **Decal, Sign & Label Clearance:** Every flat 2D `CanvasTexture` decal, poster, chalkboard face, jar label, or screen mounted onto a 3D surface MUST sit at least **`+0.014` to `+0.020` units** outward along the parent surface normal, use `polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1`, and set `depthWrite: false` on transparent decals so textures NEVER flicker or tear through walls/boxes.
  - **Prop-to-Prop & Surface Clearance:** Compute `propBottomY = supportSurfaceTopY + 0.004` and enforce non-overlapping XZ footprints (`distance(A, B) >= radiusA + radiusB + 0.06`) so props (sponges, stamps, plates, jars, tubes, cutaway walls) never slice into or overlap each other's textures.
