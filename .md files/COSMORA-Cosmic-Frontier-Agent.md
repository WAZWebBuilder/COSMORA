# COSMORA — Cosmic Frontier Upgrade Instructions
## Endless Space Flight, Celestial Exploration, Arcade Effects, and Persistent Player Records

**Project:** COSMORA  
**New mode:** COSMIC FRONTIER  
**AI assistant:** COSMO AI (OpenRouter)  
**Database:** Existing Supabase project  
**Goal:** Add a fictional space-arcade mode with a controllable exploration rocket, procedurally generated regions, many celestial bodies, abstract sci-fi energy interactions, dramatic non-graphic transformation effects, and persistent per-user gameplay statistics.

---

## 1. Role and objective

Act as a senior creative web/game developer, Three.js and React Three Fiber engineer, procedural-environment designer, Supabase engineer, accessibility specialist, and QA engineer.

Upgrade the existing COSMORA project. Do not rebuild it from scratch or remove existing features.

Create **COSMIC FRONTIER**, an optional game mode where a player pilots a fictional exploration rocket through an effectively endless space environment, discovers galaxies and celestial bodies, interacts with selected objects using an imaginary arcade energy pulse, and views saved personal progress.

This is a fictional, non-realistic arcade experience. Do not model real weapons, explosives, real-world targeting systems, attack methods, or realistic destructive physics. All interactions must use imaginary, harmless science-fiction effects and abstract game values. Do not present game points as real physical energy or real damage.

Primary requirements:
1. Responsive rocket flight through a large, streamed space environment.
2. Many visually distinct galaxy regions and celestial bodies.
3. Abstract arcade interactions with simple game-state rules.
4. Dramatic but non-graphic visual transformations after configurable game thresholds.
5. Persistent player records and statistics stored securely in Supabase.
6. Preserve COSMORA's existing realistic planet explorer, MY OBSERVATORY, and OpenRouter-powered COSMO AI.

## 2. Inspect before changing

Before implementation:
- Inspect repository, framework, package manager, routes, scripts, dependencies, and current design.
- Read the current `agent.md` and project documentation.
- Inspect `.agents/skills/` and use relevant skills if present: `3d-web-experience`, `threejs-r3f-expert`, `cinematic-animation`, `shader-effects`, `floating-interactive-ui`, and `3d-performance`.
- Inspect existing 3D scenes, detailed planet textures, materials, controls, asset loading, and credits.
- Inspect Supabase authentication, schema, migrations, RLS policies, and server/client setup.
- Inspect and preserve the existing OpenRouter implementation.
- Make a short implementation plan and identify any manual setup required.
- Preserve existing records and working functionality. Do not reset the database or overwrite user work blindly.

Do not claim a skill, integration, or test was used unless it actually was.

## 3. COSMIC FRONTIER experience

Add a new route or section, adapting to the existing framework:
- `/frontier` — main space-flight experience.
- `/frontier/records` — personal gameplay statistics and event history.
- `/frontier/guide` — controls and rules.

Keep the current homepage, Solar System Explorer, planet profiles, missions, MY OBSERVATORY, and COSMO AI intact.

Players can:
- Fly forward, backward, sideways, and vertically.
- Steer and rotate the rocket.
- Accelerate and slow down.
- Explore generated regions and revisit discovered regions.
- Discover planets, moons, dwarf planets, asteroids, meteoroids, comets, stars, nebulae, star clusters, and galaxy scenery.
- Select nearby objects to read information.
- Use a fictional Cosmic Pulse arcade interaction on eligible game objects.
- View an object's abstract game progress and their own statistics.
- Pause, reset, or return to the game's starting area.

The experience must feel spacious, responsive, and exploratory—not like a static 3D scene.

## 4. Rocket and flight controls

Design an original futuristic exploration rocket. It should look like a fictional game spacecraft, not a military vehicle or real-world weapon.

Visual details:
- Distinctive silhouette and readable front/rear orientation.
- Detailed hull materials, panel lines, windows, lights, and restrained emissive accents.
- Subtle engine glow and ambient particles.
- Smooth banking and rotation animations.
- Optional cosmetic skins.
- Clear feedback when moving, steering, or interacting.

Suggested desktop controls (choose one coherent scheme and document it):
- `W` / `S`: forward / reverse.
- `A` / `D`: left / right movement or steering.
- `Space` / `Shift`: vertical movement.
- Mouse: steer or rotate view, according to selected control scheme.
- A clearly labeled interaction key/button: emit the fictional Cosmic Pulse.
- `Esc`: pause/settings menu.

Mobile controls:
- Touch joystick or steering region.
- Separate, large movement and interaction controls.
- Adjustable camera sensitivity.
- Pause control always reachable.
- Prevent accidental page scrolling while actively controlling the game, without making the rest of the site inaccessible.

Flight feel:
- Smooth acceleration and deceleration.
- Gentle, adjustable inertia.
- Fictional game-unit speed indicator.
- Camera smoothing and tasteful follow behavior.
- Forgiving collision feedback.
- Reset/recenter option.

Do not add real-world spacecraft propulsion, weapon, or targeting specifications.

## 5. Effectively endless procedural space

Use seeded procedural generation and chunk/region streaming. Do not render an infinite number of objects at once.

Generation requirements:
- Divide space into regions/chunks around the player.
- Generate nearby regions as the rocket approaches.
- Unload or recycle distant regions.
- Use deterministic seeds so a region can be recreated when revisited.
- Keep generation efficient and avoid frame-rate spikes.
- Create a curated starting region.
- Add points of interest and occasional rare visual scenes.
- Prevent objects from spawning inside the starting area or overlapping excessively.
- Keep safe navigation space around spawn.
- Use distance-based LOD and instancing for repeated stars/decorative objects.
- Save region IDs/seeds for discoveries and revisiting.
- Handle asset-loading and generation errors gracefully.

Create visually distinct region themes, such as:
1. Azure Reach — blue nebula clouds and bright star clusters.
2. Crimson Drift — red and amber gas clouds.
3. Violet Expanse — purple nebulae and distant galaxy silhouettes.
4. Emerald Veil — teal dust and icy bodies.
5. Golden Core — warm gold and orange star fields.
6. Silent Expanse — sparse stars, dark dust lanes, isolated objects.
7. Crystal Nebula — fictional crystalline structures and glowing formations.
8. Ancient Spiral — large spiral-galaxy scenery and dense clusters.

These are artistic game regions, not claims about real astronomical locations. Each region should have a unique palette, nebula/dust appearance, star density, background galaxies, object distribution, name, and descriptive text.

## 6. Celestial body catalogue

Include a broad range of objects:
- Rocky planets, gas giants, ice giants, dwarf planets, and moons.
- Asteroids, meteoroids, and meteor-like visual events.
- Comets with animated tails.
- Stars with varied color and luminosity.
- Nebulae, star clusters, spiral and elliptical galaxy scenery.
- Rings, dust fields, and other environment elements.
- Clearly fictional discoveries such as crystal worlds, luminous formations, ancient space structures, and floating mineral fragments.

Label fictional objects clearly. Never present invented objects as real astronomical discoveries.

Reuse COSMORA's existing detailed planet assets wherever suitable. Do not replace them with generic smooth spheres. New objects should have appropriate planet-specific materials, texture detail, rings/clouds/atmospheres only where suitable, and high-detail close-up plus lightweight distant LOD versions. Record asset sources and credits.

## 7. Fictional arcade interaction system

Use a stylized **Cosmic Pulse** or **Energy Wave** effect. It is an imaginary arcade interaction, not a representation of a real weapon.

Do not implement real weapon designs/construction, explosive or projectile specifications, realistic targeting/guidance, real attack procedures, or realistic destructive physics. Do not use real-world weapon terminology in the UI.

Use game-oriented language such as:
- Cosmic Pulse
- Energy Wave
- Interaction Charge
- Celestial Integrity
- Transformation Threshold
- Discovery Event

Interaction behavior:
- Player selects a nearby eligible object.
- Show a selection outline and object label.
- The interaction control emits a stylized glowing energy pulse.
- Use simple arcade collision detection, not real-world physics.
- Contact updates the target's abstract integrity/progress points.
- Show feedback through glow, ripple, brief color change, or progress indicator.
- Use a configurable in-game cooldown and clearly display readiness.
- Use fixed, configurable game-point values; do not calculate them from real destructive physics.
- Do not imply values represent real physical energy or real damage.

Different target responses:
- Asteroids/meteoroids: small objects may split into a few glowing, low-detail fragments at their game threshold.
- Comets: tail shimmers, disperses into particles, then may reform as a visual event.
- Planets: show progressive abstract visual states, culminating in a dramatic, non-graphic cosmic transformation.
- Stars: show a bright, stylized energy bloom or luminous transformation sequence; do not simulate realistic stellar destruction.
- Nebulae: show a temporary light ripple or color transformation.
- Fictional crystal objects: dissolve into glowing geometric particles and award a discovery token.

Every event should have feedback and be saved to the player's game statistics. Do not save every visual frame or particle update.

## 8. Planet transformation demonstration

When a planet reaches its configured game threshold, play a short, polished, non-graphic cinematic transformation. This is purely a fictional game state, not a scientific depiction.

Suggested visual states:
- **Stable:** normal planet appearance.
- **Charged:** subtle surface glow or energy pattern.
- **Unstable:** increased glow, atmospheric shimmer, and visible game-state effects.
- **Transformation event:** short cinematic sequence.
- **Completed:** planet transitions into a controlled field of luminous particles/fragments; the scene settles into a calm aftermath state.

Cinematic requirements:
- Briefly guide the camera toward the selected object.
- Use controlled lighting and shader changes.
- Add a restrained expanding light ripple and stylized particles.
- Optional subtle camera shake with an intensity setting.
- Show an accessible title and event summary.
- Let the player skip or shorten the animation.
- Respect reduced-motion settings.
- Avoid rapid flashing, strobing, extreme brightness, and graphic imagery.
- Do not use realistic blast modelling, impact simulations, or destructive mechanics.

Threshold rules:
- Store thresholds centrally as abstract game points.
- Show progress before the threshold.
- Trigger a completion event exactly once per target instance.
- Prevent a single interaction from producing repeated completion events.
- Save only after validating game state.
- Allow regions/targets to reset or regenerate according to game rules.

**Important separation:** each player's arcade state is independent and resettable. Never alter the public COSMORA planet catalogue or the main educational Solar System Explorer. A player's game event must not permanently destroy shared content.

## 9. Supabase persistence and player statistics

Reuse the existing Supabase project and authenticated user system. Do not create a second database unless explicitly requested.

Create versioned SQL migrations. Reuse an existing equivalent table rather than creating duplicate tables.

Suggested tables (adapt naming and types to existing conventions):

### `frontier_player_stats`
One summary row per user:
- `user_id uuid primary key references auth.users(id) on delete cascade`
- `total_flight_sessions integer not null default 0`
- `total_interactions integer not null default 0`
- `total_game_damage_points bigint not null default 0`
- `objects_transformed integer not null default 0`
- `planets_transformed integer not null default 0`
- `stars_transformed integer not null default 0`
- `asteroids_split integer not null default 0`
- `regions_discovered integer not null default 0`
- `distance_travelled_game_units numeric not null default 0`
- `updated_at timestamptz not null default now()`

All metrics are fictional game statistics. In the UI, prefer labels such as “interaction points” or “celestial transformation events” rather than real-world damage language.

### `frontier_discoveries`
- `id uuid primary key`
- `user_id uuid not null references auth.users(id) on delete cascade`
- `region_seed text not null`
- `region_name text not null`
- `object_type text not null`
- `object_slug text not null`
- `discovered_at timestamptz not null default now()`
- `metadata jsonb not null default '{}'`

Add a uniqueness constraint to avoid duplicate discovery rows for the same player and generated object.

### `frontier_interaction_events`
- `id uuid primary key`
- `user_id uuid not null references auth.users(id) on delete cascade`
- `region_seed text not null`
- `object_type text not null`
- `object_slug text not null`
- `interaction_points integer not null`
- `event_type text not null`
- `created_at timestamptz not null default now()`

Record meaningful, validated events only.

### `frontier_target_states`
- `id uuid primary key`
- `user_id uuid not null references auth.users(id) on delete cascade`
- `region_seed text not null`
- `object_slug text not null`
- `integrity_points integer not null`
- `transformation_completed boolean not null default false`
- `updated_at timestamptz not null default now()`

Use a unique key on `(user_id, region_seed, object_slug)`.

### `frontier_flight_sessions`
- `id uuid primary key`
- `user_id uuid not null references auth.users(id) on delete cascade`
- `region_seed text not null`
- `started_at timestamptz not null default now()`
- `ended_at timestamptz null`
- `distance_travelled_game_units numeric not null default 0`
- `discoveries_count integer not null default 0`

Do not save high-frequency position telemetry. Save only session summaries and discoveries required by the product.

### Records dashboard
Add a **COSMIC FRONTIER RECORDS** panel showing:
- Total flight sessions.
- Total regions discovered.
- Total celestial objects explored.
- Total interaction events.
- Total accumulated game points.
- Number of planet transformation events.
- Number of star visual transformation events.
- Number of asteroid split events.
- Distance travelled in fictional game units.
- Recent discoveries and event history.

Clearly label all metrics as fictional game statistics.

### Data integrity
- Update summary stats from validated events, not arbitrary client-submitted totals.
- Use a server-side database function/RPC or trusted server endpoint for important counters and threshold transitions.
- Make updates idempotent so retries do not double-count.
- Use database transactions where possible to update target state, event history, and summary counters consistently.
- Validate object types, event types, and point ranges.
- Do not trust the browser to declare a transformation complete without checking saved target state.
- Avoid storing every particle/frame/movement update.

## 10. Supabase Row Level Security

Enable RLS on every user-owned COSMIC FRONTIER table.

- A signed-in user can read only their own rows.
- A signed-in user can create only rows associated with their authenticated user ID.
- Users can update/delete only their own permitted records.
- Anonymous users cannot access private player records.
- A client cannot change `user_id` to another user's ID.
- Use explicit role targets and review table grants.
- Keep service-role/secret keys server-only.

Do not rely only on hiding dashboard pages; enforce access in the database.

Test that:
- User A can read their own records.
- User B cannot read, update, or delete User A's records.
- Anonymous users cannot access private records.
- Invalid event values and out-of-range points are rejected.

Do not claim RLS is secure until actual tests pass.

## 11. Environment variables and secrets

Reuse the existing `.env.local`; do not overwrite it. Keep current OpenRouter and Supabase settings. Do not print secrets, ask the owner to paste them into chat, or add secrets to source files, screenshots, logs, or Git.

If new variables are needed, add placeholder names to `.env.example` only. Ensure `.env.local` is ignored by Git. Never expose OpenRouter API keys or Supabase service-role/secret keys through `NEXT_PUBLIC_` variables.

## 12. COSMO AI integration

Preserve the existing OpenRouter-powered COSMO AI. Optionally let it explain rocket controls, the current region, selected celestial object, game statistics, and discovered locations.

Only pass safe, non-sensitive game context. Do not give the model authority to modify player statistics or trigger game interactions. All game-state changes must be performed by validated application logic. Do not store AI chat history by default. Never expose OpenRouter credentials.

## 13. Game UI

Create a polished sci-fi exploration HUD. Include:
- Rocket status and speed in fictional game units.
- Current region/galaxy name.
- Nearby object label.
- Interaction readiness/cooldown indicator.
- Selected object's game progress bar.
- Discovery notification.
- Pause/settings control.
- COSMO AI launcher.
- Flight records button.

Keep the 3D environment as the visual focus. HUD controls must remain readable and responsive.

When a nearby object is selected, show its name, category, short description, real-inspired/fictional label, region, discovery state, game progress if applicable, and a Save to MY OBSERVATORY action where appropriate.

At a transformation threshold show a short event title such as “CELESTIAL TRANSFORMATION COMPLETE”, object name, region, game points earned, and “Continue Exploring” / “View Records” actions. Keep the event skippable and accessible.

## 14. Performance and technical requirements

- Use Three.js / React Three Fiber consistent with the existing stack.
- Use instanced meshes for repeated stars and decorative objects.
- Use seeded region generation.
- Stream nearby content and recycle/dispose distant assets.
- Use LOD for celestial bodies at different distances.
- Load high-resolution textures for close encounters and lower-resolution variants for distant objects.
- Avoid unnecessary React re-renders in animation loops.
- Use a controlled simulation update step where appropriate.
- Separate visual effects from game-state calculations.
- Avoid expensive post-processing on lower-end devices.
- Include low-effects mode and mobile fallback.
- Handle WebGL loss/unsupported devices gracefully.
- Never keep an unbounded number of objects in memory.

Measure performance in the browser. Do not claim scores unless actually measured.

## 15. Accessibility and motion comfort

- Provide keyboard and touch control alternatives.
- Show a visible control guide.
- Include pause and exit controls.
- Respect `prefers-reduced-motion`.
- Make major transformation effects skippable.
- Avoid rapid flashing/strobing and extreme screen shake.
- Provide volume and visual-effects settings if audio/effects are added.
- Do not trap users in the game canvas.
- Keep HUD text readable and high-contrast.
- Label statistics clearly as fictional game values.

## 16. Implementation phases

Implement one phase at a time; do not put the entire game in one giant component.

### Phase 1 — Audit and plan
Inspect project, skills, existing scenes, Supabase, and OpenRouter. Prepare a short plan and identify schema/assets needed.

### Phase 2 — Rocket and flight prototype
Create the rocket model; implement desktop/mobile controls, camera follow, acceleration, steering, pause, and reset. Test in an empty scene first.

### Phase 3 — Procedural space
Build seeded region/chunk generation, galaxy themes, object distribution, LOD, streaming, cleanup, and repeatability tests.

### Phase 4 — Celestial catalogue and discovery
Add varied real-inspired and fictional objects, reuse existing detailed planet assets, add selection panels, and record discoveries.

### Phase 5 — Fictional arcade interactions
Add Cosmic Pulse, simple arcade contact detection, integrity points, thresholds, target-specific non-graphic visual transformations, and replay controls.

### Phase 6 — Supabase persistence
Add migrations and RLS, per-user target state and event history, validated/idempotent stat updates, and records dashboard. Test cross-user isolation.

### Phase 7 — COSMO AI and MY OBSERVATORY
Preserve OpenRouter chatbot. Add safe game-context explanations if useful. Link discoveries to MY OBSERVATORY where appropriate.

### Phase 8 — Polish and QA
Test controls, region streaming, threshold events, persistence, RLS, mobile, performance, and fallback states.

## 17. Final testing checklist

### Rocket and controls
- [ ] Rocket is visible and clearly oriented.
- [ ] Desktop controls work and are documented.
- [ ] Mobile controls work.
- [ ] Camera follows smoothly.
- [ ] Pause, reset, and exit work.
- [ ] No major control conflicts or unwanted page scrolling.

### Endless environment
- [ ] New regions load as the player travels.
- [ ] Region generation is seeded and repeatable.
- [ ] Galaxy themes are visually distinct.
- [ ] Celestial objects have varied appearances.
- [ ] Existing realistic planet assets are reused correctly.
- [ ] Distant objects use appropriate LOD.
- [ ] Old chunks are cleaned up and memory remains controlled.

### Arcade interactions
- [ ] Cosmic Pulse is fictional and stylized.
- [ ] Only eligible nearby objects can be selected.
- [ ] Progress and cooldown feedback work.
- [ ] Each threshold event triggers once.
- [ ] Planet transformation is dramatic, non-graphic, and skippable.
- [ ] Stars, asteroids, comets, and nebulae have appropriate visual responses.
- [ ] Main Solar System Explorer is not altered by game events.
- [ ] Player can reset or replay a region.

### Database and records
- [ ] Sessions and discoveries persist.
- [ ] Target states and stats persist.
- [ ] Summary counters match validated event history.
- [ ] Retries do not double-count events.
- [ ] User A cannot read or change User B's data.
- [ ] Anonymous users cannot access private records.
- [ ] No unnecessary high-frequency telemetry is stored.

### Existing COSMORA features and quality
- [ ] Existing pages still work.
- [ ] MY OBSERVATORY still works.
- [ ] COSMO AI still uses OpenRouter.
- [ ] API keys remain server-only.
- [ ] No major console errors or unbounded memory growth.
- [ ] Mobile layout is usable.
- [ ] Reduced-motion preference is respected.
- [ ] Effects can be skipped or reduced.
- [ ] No fake buttons or placeholder actions remain.

## 18. Final working rules

1. Upgrade existing COSMORA; do not start over.
2. Preserve the planet explorer, MY OBSERVATORY, and OpenRouter assistant.
3. Make COSMIC FRONTIER an optional game mode, not a replacement for the educational explorer.
4. Keep all energy interactions fictional, abstract, and non-realistic.
5. Do not include real-world weapon specifications, designs, tactics, or destructive physics.
6. Do not describe game points as real physical damage or energy.
7. Do not present fictional celestial bodies as real discoveries.
8. Do not claim Supabase persistence or RLS works until tested.
9. Never expose secrets.
10. Do not store unnecessary personal data or every frame of gameplay.
11. Implement and verify one phase at a time.
12. At completion, report changed files, routes, migrations, controls, required setup, actual tests run, and known limitations.

## Definition of done

COSMIC FRONTIER is complete when the player can fly a fictional rocket through a streamed, procedurally generated space environment; discover varied celestial bodies and galaxy regions; use an abstract sci-fi energy interaction with non-graphic transformation effects; and view accurate, persistent, per-user gameplay statistics stored securely in Supabase.

All original COSMORA features—including detailed planet exploration, MY OBSERVATORY, and OpenRouter-powered COSMO AI—must continue to work.

**The final experience should feel like a beautiful, endless cosmic arcade exploration game built into COSMORA—not a generic shooter template.**
