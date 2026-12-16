---
name: mimpibasah-3d-shorts
description: >-
  Build stylized 3D toon-shaded vertical YouTube Shorts (9:16, 1080x1920) in
  Three.js matching the @MimpibasahWNI Indonesian counterfactual explainer art
  style, using the Reverse-Engineer Any Style (REAS) workflow, short-demo
  prototyping, and Playwright + Critique Agent visual QA. Use when creating,
  scripting, directing, rendering, or critiquing 3D toon-outlined Indonesian
  Shorts in this project.
---

# Mimpi Basah WNI 3D Shorts Generator

Produce 1:1 stylized 3D toon-shaded vertical YouTube Shorts (`9:16`, `1080x1920`) purely in **Three.js + WebGL** (no Blender, no GPU required, no paid AI video API needed).

## Companion Skills
Use alongside the workspace and globally installed skills:
- `humanizer` (workspace `.agents/skills/humanizer/`) — **mandatory script polish pass** (including `references/indonesian-shorts-voice.md`) to remove AI writing tells and make Indonesian spoken narration natural, punchy, and TTS-ready.
- `threejs-fundamentals`, `threejs-materials`, `threejs-lighting`, `threejs-geometry`, `threejs-animation`, `threejs-textures`, `threejs-postprocessing` — modern Three.js code patterns.
- `shot-director` — concrete camera moves, framing, and 9:16 safe-zone rules.
- `webapp-testing` — Playwright browser capture and visual self-verification.
- `watch` & `rea-video` — ingesting and reverse-engineering any new reference clips.

## End-to-End Production Workflow

1. **Read the Style Bible first:** Load [references/style-bible.md](./references/style-bible.md) before writing any scene, character rig, material, lighting, camera move, or subtitle overlay.
2. **Script, Humanize Pass & Beat Sheet (3–7s per beat):**
   - Draft the Indonesian narration (*"Bayangin..."* / *"Gimana kalau..."* / mystery-explainer hook): Relatable Hook -> Real-World Data/Contrast -> Counterfactual or Investigation -> Reality Reveal/Caveat -> Crisp Closing Beat.
   - **Mandatory Humanize Pass (`humanizer` skill — pre-recording only):** Run the draft through [humanizer](../humanizer/SKILL.md) and [indonesian-shorts-voice.md](../humanizer/references/indonesian-shorts-voice.md) **only while drafting the script before ElevenLabs voiceover recording** to strip AI-slop phrasing (*"Tahukah kamu..."*, *"bukan hanya X, melainkan Y"*, *"Mari kita selami..."*, *"Menariknya..."*, forced triads), tighten sentence rhythm (6–14 words, ~213–219 words total, clean raw prose without timestamps/camera notes), preserve all factual numbers/claims, and tune punctuation for natural TTS pauses. **Never** run `humanizer` on an already-recorded/locked voiceover script—once audio exists, `*Subtitles.js` must stay **100% verbatim** with the audio (default 1–2 words per chunk, max 3 words for short indivisible phrases).
   - Split the finalized script into visual beats of **3–7 seconds** each. Every beat gets one Indonesian diorama set piece, one primary camera move (via `shot-director`), and explicit character expression states.
3. **Build a Short Demo First (10–15 seconds):**
   - **Never render a full 2–3 minute video on the first pass.**
   - Build a 10–15s demo (2–3 beats + 1 horizontal whip-pan transition + burned-in 1–2 word subtitles) in `1080x1920` vertical aspect ratio.
4. **Verify Visually with Playwright (`webapp-testing`):**
   - Start the local Three.js preview server, capture keyframe screenshots at each beat and mid-transition, and inspect console logs for zero WebGL/shader errors.
   - Check every frame against [references/style-bible.md](./references/style-bible.md) and the Critique Agent checklist in [references/reas-workflow.md](./references/reas-workflow.md).
5. **Run the Critique Agent Loop (10 Strict Fail Gates):**
   - Explicitly audit every contact-sheet frame against all 10 fail gates in [references/reas-workflow.md](./references/reas-workflow.md): **no flat 2D slides on empty backgrounds**, **5+ sub-part compound 3D props with subtle procedural surface grain**, **3-layer Foreground/Midground/Background depth**, **Soft Matte PBR + `ACESFilmicToneMapping` + `RoomEnvironment` IBL + 3/4 camera with real cast/contact shadows**, **articulated character acting (no stiff A-pose)**, **human & creature anatomy logic (context-appropriate outfits, zero detached/floating fingers, zero legs poking through solid counters)**, **environment logic & zero texture overlap / z-fighting (logical prop placement, flush room corners, >= 0.014 decal offsets, non-overlapping prop footprints)**, **diegetic 3D signs with ZERO overlap into the `y = 64%–76%` subtitle lane**, **crisp black outlines**, and **watermark `TheGreat` clarity**.
   - Never approve or scale to full length until every visual defect is fixed and re-verified on a fresh contact sheet.
6. **Scale & Export to MP4:**
   - Once the 10–15s demo passes visual QA, generate the remaining beats, capture deterministic frames via headless browser, and mux frames + Indonesian voiceover (Edge-TTS / ElevenLabs / recorded) + SFX (*whoosh*, *pop*) + burned-in captions via FFmpeg.

## References
- [references/style-bible.md](./references/style-bible.md) — Exact 1:1 visual, character rig, 2D face decal, Indonesian diorama, lighting, camera, and subtitle specification for `@MimpibasahWNI`.
- [references/reas-workflow.md](./references/reas-workflow.md) — Reverse-Engineer Any Style (REAS) prompt templates, demo-first rules, Critique Agent checklist, and code-first vs. hybrid API decision guide.
