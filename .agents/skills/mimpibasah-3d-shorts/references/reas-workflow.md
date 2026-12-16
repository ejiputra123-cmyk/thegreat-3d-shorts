# REAS Workflow & Visual QA Reference

Distilled from the Antigravity 3D Shorts methodology (Goretska AI).

---

## 1. Pipeline Selection Rule (Code-First vs. Hybrid API)
- **Use Pure Code-First Three.js (Free, Deterministic):** For stylized 3D toon (`@MimpibasahWNI`), 2D-on-3D stickman (Rick's Clips), Vox/Netflix motion-graphics docs, pixelated 3D explainers, Roblox stories, photoreal 3D explainers (Zack D. Films — using free HDRIs, PBR textures, and rigged `.glb` models rather than coding complex humans from scratch), and long-form 3D docs (Fern).
- **Use Hybrid API (Antigravity + Kie.ai / Seedance 2.5 + Image Models):** Only when the target aesthetic requires painterly/hand-crafted 2D cinematic motion (like Zelva Studio) that procedural 3D cannot convincingly match.

---

## 2. Reverse-Engineer Any Style (REAS) Prompt Template
When reverse-engineering a new reference channel (2–5 downloaded reference videos):

```text
I want to be able to recreate this style in just 3d code, take note of the reference and create a very detailed prompt, together with the reference. Take a look at all frames of the reference video, how they script their videos, the scenes and direction of scenes. I want the prompt to be detailed and to ensure it is a one of one replica of the reference style.
In an MD file.

Paste ref here
```

---

## 3. Prototyping & Token Discipline
- **Demo First (8–20 seconds):** Always validate a new style or episode template with a short demo before building a full video:
  - 8s for heavy photoreal 3D
  - 10–15s for stylized 3D / toon / stickman / Roblox / Vox
  - 20s for long-form documentary pacing
- **One Style per Session:** Focus on one style at a time to stay cleanly within free-tier usage limits.
- **Promote Proven Specs to Skills:** Once a Style Bible `.md` produces 1:1 results, keep it packaged as a Skill so mistakes are never repeated.

---

## 4. Critique Agent & Playwright QA Checklist (Strict Fail Gates)
After rendering any demo or scene batch, inspect screenshots via `webapp-testing` and run a Critique Agent pass. **A demo or final render FAILS and MUST be revised if ANY item below fails:**

1. **Zero Flat 2D Slide Syndrome:** Does EVERY shot look like a rich, populated **3D physical miniature diorama** with Foreground + Midground + Background depth? (FAIL immediately if any shot is a flat 2D card/chart floating on an empty solid-color background.)
2. **Compound Geometry & Surface Richness:** Are hero props, trees, rocks, furniture, and machines built from **5+ distinct 3D sub-parts** with subtle procedural surface textures (`CanvasTexture` wood/grass/paper/metal grain) rather than bare single-primitive shapes?
3. **3/4 Diorama Camera, Soft Matte PBR & Cinematic Lighting Contrast:** Are scenes framed at dimensional **3/4 perspective angles** using **Soft Matte PBR (`MeshStandardMaterial`) + `ACESFilmicToneMapping` (`exposure ~0.94`) + restrained `RoomEnvironment` IBL (`0.12–0.22`)**, with **rich color saturation & visible light-vs-shadow contrast** (low hemisphere fill `0.14–0.28`, crisp cast shadows `shadow.intensity >= 0.80`, feathered contact shadows, contrasting rim light, and real candela practical lights on torches/bulbs/sirens)? (FAIL if lighting looks flat/washed-out/overexposed or uses `NoToneMapping`.)
4. **Outline Integrity:** Are black toon outlines crisp, uniform, and visible on all characters and hero props (not broken or bloated)?
5. **Articulated Acting & Zero Clipping:** Are characters actively posed with bent elbows/props/3/4 turns (not stuck in a stiff front-facing A-pose), with zero limb/prop clipping or floating feet?
6. **Diegetic Signs & Zero Subtitle Collision:** Are in-world signs integrated physically into the 3D set (wood signs, chalkboards, brass plates, clipboards — not floating web badges) and positioned strictly inside `y = 12%–60%` so **ZERO text or focal elements ever overlap the `y = 64%–76%` subtitle lane**?
7. **Verbatim Audio/Subtitle Sync & 9:16 Safe Zones:** Are burned-in 1–2 word subtitles 100% verbatim with the ElevenLabs audio, high-contrast, centered, and completely clear of the bottom `22%` / right `15%` YouTube Shorts UI?
8. **Watermark Clarity & Placement:** Is the default watermark (`TheGreat`, unless overridden in the prompt) crisp, legible across light/dark scenes, unaffected by whip-pan blur, and positioned cleanly inside the top-left Shorts safe zone?
9. **Human & Creature Anatomy Logic:** Do characters wear context-appropriate outfits (no work shirts in bathtubs!), keep every limb/hand/finger connected in a coherent hierarchy (ZERO floating/detached fingers or hands), keep legs cleanly hidden behind solid counters (never poking out under solid cabinets), and keep animal paws/wings naturally grounded and attached?
10. **Environment Logic & Zero Texture Overlap / Z-Fighting:** Does every prop rest on a physically logical surface (no signposts planted in pool water, no characters standing on water, no wall fixtures intersecting each other), and are ALL walls, floor mats, contact shadows, decals, and cutaway meshes separated by strict clearances (`>= 0.014` normal offset + flush corners + non-overlapping XZ footprints) with ZERO texture z-fighting or mesh-through-mesh clipping?
