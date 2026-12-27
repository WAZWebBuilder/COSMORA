# COSMORA — Upgrade Agent Instructions
## MY OBSERVATORY + Supabase + Realistic 3D Planets

**Product:** COSMORA  
**AI assistant:** COSMO AI (OpenRouter)  
**Database:** Supabase (PostgreSQL + Auth)  
**Main upgrade:** Add a personal, persistent observatory dashboard and transform the planets from plain smooth spheres into richly detailed astronomical worlds.

---

## 1. Role and goal

Act as a senior creative frontend engineer, Three.js / React Three Fiber developer, 3D environment artist, Supabase engineer, AI integration engineer, accessibility specialist, and QA engineer.

Upgrade the existing COSMORA project. Do not start over or replace working features unnecessarily.

The finished website should feel like an interactive digital observatory. Visitors can explore realistic planets, open planet profiles, ask COSMO AI questions, create an account, and save discoveries to their personal **MY OBSERVATORY** dashboard.

The most important outcomes are:

1. Detailed and recognizable planetary surfaces, atmospheres, clouds, and rings—not simple colored spheres.
2. A Supabase-backed personal dashboard where users save planets, bookmark missions, track discoveries, and write notes.
3. Preserve the existing COSMORA design and OpenRouter-powered COSMO AI.
4. Keep credentials secure and private user data isolated.

## 2. Inspect before changing anything

Before implementation:

1. Inspect the repository, framework, package manager, scripts, routes, dependencies, and current design.
2. Read the existing `agent.md` and project documentation.
3. Inspect `.agents/skills/`. Use these when available:
   - `3d-web-experience`
   - `threejs-r3f-expert`
   - `cinematic-animation`
   - `shader-effects`
   - `floating-interactive-ui`
   - `3d-performance`
4. Check whether Three.js, React Three Fiber, Drei, GSAP, Motion, Supabase, and OpenRouter are already configured.
5. Inspect current planet components, textures, materials, lighting, camera controls, and asset loading.
6. Identify what is functional and what is currently a placeholder.
7. Make a short implementation plan and list any required environment variables.
8. Preserve working pages, routes, content, and integrations.

Do not claim a skill was loaded if it does not exist. Do not overwrite existing work blindly. Do not alter unrelated projects or global settings.

## 3. Product experience

COSMORA has two connected experiences.

### Public exploration
- Cinematic home page.
- Immersive 3D solar system.
- Detailed planet and moon visualizations.
- Individual planet profiles.
- Space missions and discoveries.
- OpenRouter-powered COSMO AI.
- Save/bookmark actions that prompt sign-in when required.

### Signed-in personal experience
A dashboard called **MY OBSERVATORY** where each user can:
- Save favorite planets and moons.
- Bookmark space missions.
- View recently explored celestial objects.
- Track exploration progress.
- Create, edit, and delete personal observation notes.
- Earn achievement badges based on genuine activity.
- Return later and find saved data still available.

Support desktop, tablet, and mobile.

## 4. Visual direction

Create an original premium science-fiction identity inspired by observatories, spacecraft instruments, and editorial science publications.

Suggested palette:
- Deep-space background: `#070B16`
- Secondary surface: `#10182A`
- Elevated glass: `rgba(20, 32, 54, 0.62)`
- Electric blue: `#70C8FF`
- Violet: `#A78BFA`
- Soft silver: `#DCE7F5`
- Muted text: `#91A1B8`

Typography:
- Distinctive display typeface for major headings.
- Readable sans-serif for body copy and controls.
- Restrained monospace for coordinates and technical labels.
- Responsive type scale and sensible fallbacks.

Avoid generic AI website patterns, repetitive card rows, excessive rounded cards, and decorative elements without purpose. Keep navigation clear. Use glass panels and HUD-style controls sparingly.

---

# 5. Critical requirement: planets must look realistic

## Non-negotiable direction

Do **not** make planets as plain, smooth spheres with one solid color or a simple gradient.

A sphere is only the geometric base. Every planet needs appropriate geographic or atmospheric detail, convincing lighting, and a distinct visual identity.

Use a layered rendering approach:

1. Correctly mapped planetary color/albedo texture.
2. Surface detail: normal, bump, or height/displacement maps where suitable.
3. PBR material response: roughness and specular behavior appropriate to the body.
4. Atmospheric shell or haze where scientifically appropriate.
5. Separate cloud layer for Earth.
6. Realistic illumination, day/night terminator, limb shading, and cast shadows.
7. Additional geometry for rings, moons, and other visible structures where needed.

Use high-quality texture maps with correct equirectangular / latitude-longitude mapping. Check texture orientation, seams, poles, color space, UV mapping, and resolution. A beautiful image incorrectly wrapped around a globe is not acceptable.

### Texture map types

Use only the maps appropriate to each body:
- **Albedo/color:** geographic colors and visible features.
- **Normal:** fine surface relief and detail.
- **Height/displacement:** larger relief, only when meaningful and not exaggerated.
- **Roughness:** variation in surface reflection.
- **Specular:** controlled reflections for water, ice, or atmospheric effects.
- **Cloud:** independent cloud texture layer where appropriate.
- **Night lights:** optional Earth night-side detail, used subtly and coordinated with the day/night lighting.

Do not replace real geographic features with random procedural noise. Procedural shaders may supplement real maps for fine detail, but must not replace major landforms, craters, cloud bands, or ring structure.

### Asset sourcing and credits

Prioritize NASA, JPL, USGS, ESA, and other reputable scientific or space-agency resources.

Starting points:
- NASA 3D Resources: https://science.nasa.gov/3d-resources/
- NASA Solar System: https://science.nasa.gov/solar-system/
- NASA Photojournal: https://science.nasa.gov/photojournal/
- NASA Scientific Visualization Studio: https://svs.gsfc.nasa.gov/
- React Three Fiber texture guide: https://r3f.docs.pmnd.rs/tutorials/loading-textures

For every sourced asset:
- Record source URL, creator/agency, and credit line.
- Check the asset's usage terms and third-party rights.
- Keep an asset-credit file in the repository and show credits where required.
- Do not assume every image on a government website is free of all restrictions.
- Do not hotlink critical production textures. Store appropriately licensed, optimized copies in the project.

### Planet-by-planet art direction

**Mercury**
- Gray, heavily cratered rocky surface.
- Dense small craters and several large impact basins.
- Subtle regolith color and roughness variation.
- Strong day/night contrast.
- No fake blue atmosphere or ocean reflections.

**Venus**
- Thick pale-yellow/cream cloud envelope.
- Layered atmospheric haze; subtle cloud motion if practical.
- Do not show a clear surface through the normal exterior cloud view.
- Optional labeled scientific surface mode using radar-derived mapping.
- Avoid a featureless yellow ball.

**Earth**
- Detailed continents and ocean color map.
- Blue atmospheric limb and subtle horizon scattering.
- Separate slowly moving transparent cloud layer.
- Controlled ocean specular response.
- Optional night-light texture visible only on the dark side.
- Clouds rotate independently from the surface at a subtle rate.

**Mars**
- Rust-red, orange, tan, and darker geological regions.
- Visible craters and large surface formations.
- Polar ice caps where appropriate.
- Restrained height/normal relief.
- Emphasize Olympus Mons and Valles Marineris when supported by the selected map.
- Thin subtle atmospheric rim; do not make Mars look like Earth.

**Jupiter**
- Layered cream, tan, rust, and brown atmospheric bands.
- Turbulent cloud belts and swirls.
- Recognizable Great Red Spot or another documented storm where supported by source imagery.
- Subtle atmospheric limb shading.
- Do not add a rocky surface or mountain bump map: Jupiter is a gas giant.

**Saturn**
- Detailed cream, muted gold, and tan atmospheric bands.
- Separate ring geometry, not painted rings on the sphere.
- Rings with texture, transparency, and visible gaps (including Cassini Division when supported).
- Correct ring tilt and perspective.
- Realistic ring shadows on Saturn; if practical, represent planet shadowing on the rings.
- Never use a flat opaque disk.

**Uranus**
- Pale cyan/blue-green atmosphere.
- Subtle cloud bands and atmospheric gradients.
- Soft haze layer.
- Pronounced axial tilt in the system view.
- Avoid exaggerated surface craters: Uranus is an ice giant.

**Neptune**
- Deep blue to cyan atmosphere.
- Subtle banding and atmospheric structure.
- Storm details only when supported by imagery or labeled as illustrative.
- Faint atmospheric rim and realistic light falloff.
- Do not make it a featureless blue ball.

**The Sun**
- Emissive solar surface with layered granulation-like detail.
- Subtle limb treatment and controlled corona/glow.
- Optional solar prominences if implemented convincingly.
- Avoid overwhelming bloom.
- The Sun should be the main illumination source for the solar system where practical.

### Moons and other bodies

Where included, use differentiated materials and real or well-sourced imagery:
- Earth's Moon: gray regolith, craters, maria, roughness detail.
- Io: sulfur-rich yellow/orange surface and volcanic deposits.
- Europa: icy surface with visible fractures/lineae.
- Ganymede and Callisto: icy and cratered surfaces with distinct appearance.
- Titan: atmospheric haze and muted orange appearance; do not show a clear Earth-like surface from outside its haze.

Add other moons only when reliable source textures are available.

### Planet model quality checks

- Use enough sphere segments to avoid visible polygon edges at the closest planned camera distance.
- Use texture resolutions appropriate to viewing distance.
- Check for seams, polar stretching, incorrect orientation, and visible UV artifacts.
- Use correct normals and planet-specific material settings.
- Use separate atmosphere shells/shaders where appropriate.
- Avoid exaggerated bump or displacement that makes planets look like rough balls.
- Do not apply one material configuration to every planet.
- Add axial tilt and rotation direction where supported.
- Distinguish scientific visualization from art-directed enhancement.

---

# 6. Solar System Explorer

Build an immersive interactive 3D solar system.

Requirements:
- Select the Sun, planets, and supported moons.
- Open a polished information panel when an object is selected.
- Smoothly move the camera toward the selected object.
- Provide reset-view and overview controls.
- Support mouse, keyboard, and touch.
- Provide accessible HTML object-selection controls outside the canvas.
- Add subtle orbital paths and appropriate axial tilts.
- Include stars, depth, and restrained space elements.
- Make the Sun the lighting source where feasible.
- Keep the system understandable.

If sizes or orbital distances are compressed, disclose that the visualization is not to scale. Do not present artistic orbital motion as a live ephemeris.

Use React Three Fiber and Drei when consistent with the existing stack. Use GSAP for complex cinematic choreography and Motion for interface transitions. Do not install every library without checking compatibility and actual need.

---

# 7. MY OBSERVATORY dashboard

Create an authenticated dashboard named **MY OBSERVATORY**.

### Dashboard content
- Welcome message and display name.
- Favorite planets and moons.
- Saved celestial objects.
- Bookmarked missions.
- Recently explored objects.
- Personal observation journal.
- Exploration progress.
- Achievement badges.

### Actions
- Save to My Observatory.
- Remove from Favorites.
- Bookmark Mission.
- Mark as Explored.
- Add Observation Note.
- Edit Note.
- Delete Note.

Changes must persist after refresh and after signing out and signing back in.

Update the UI after successful database operations. If using optimistic UI, roll back the visual change when a request fails.

### Authentication
Use Supabase Auth:
- Sign up.
- Sign in.
- Sign out.
- Persist sessions securely.
- Protect the personal dashboard.
- Show useful validation and error states.

Public planet content should remain explorable without an account. When a signed-out visitor tries to save something, show a clear sign-in prompt and preserve the intended action for after sign-in.

---

# 8. Supabase schema and persistence

Use Supabase PostgreSQL as the source of truth for personal user data. Reuse an existing Supabase project if already configured.

For Next.js, follow the current Supabase SSR approach and verify package/API conventions against current official docs.

Official references:
- Supabase + Next.js: https://supabase.com/docs/guides/getting-started/quickstarts/nextjs
- Supabase Auth: https://supabase.com/docs/guides/auth
- Supabase RLS: https://supabase.com/docs/guides/database/postgres/row-level-security

Create versioned SQL migrations in the repository. Do not rely only on manual dashboard clicks.

### Required tables

**`profiles`**
- `id uuid primary key references auth.users(id) on delete cascade`
- `username text`
- `avatar_url text null` (optional)
- `created_at timestamptz`
- `updated_at timestamptz`

Store only necessary profile information. Do not duplicate private authentication details.

**`saved_objects`**
- `id uuid primary key`
- `user_id uuid not null references auth.users(id) on delete cascade`
- `object_type text not null`
- `object_slug text not null`
- `created_at timestamptz`
- Unique constraint on `(user_id, object_type, object_slug)`.

**`saved_missions`**
- `id uuid primary key`
- `user_id uuid not null references auth.users(id) on delete cascade`
- `mission_slug text not null`
- `created_at timestamptz`
- Unique constraint on `(user_id, mission_slug)`.

**`exploration_history`**
- `id uuid primary key`
- `user_id uuid not null references auth.users(id) on delete cascade`
- `object_type text not null`
- `object_slug text not null`
- `first_explored_at timestamptz`
- `last_explored_at timestamptz`
- `visit_count integer not null default 1`
- Unique constraint on `(user_id, object_type, object_slug)`.

When revisiting an object, update `last_explored_at` and increment `visit_count` rather than inserting duplicates.

**`observation_notes`**
- `id uuid primary key`
- `user_id uuid not null references auth.users(id) on delete cascade`
- `object_type text not null`
- `object_slug text not null`
- `title text not null`
- `body text not null`
- `created_at timestamptz`
- `updated_at timestamptz`

Validate note lengths. Render user text safely; never inject raw user HTML.

**`user_achievements`** (optional persistent table)
- `id uuid primary key`
- `user_id uuid not null references auth.users(id) on delete cascade`
- `achievement_slug text not null`
- `earned_at timestamptz`
- Unique constraint on `(user_id, achievement_slug)`.

Achievement eligibility must be calculated from actual server/database activity. Never trust a client request that simply claims a badge has been earned.

### Database design rules
- Keep the planet and mission catalog in structured application data or a separate public content source.
- Store stable slugs such as `earth`, `mars`, or a mission identifier.
- Do not duplicate full planet descriptions in each saved row.
- Add indexes for common `user_id` queries.
- Use foreign keys and appropriate delete behavior.
- Add timestamps consistently.
- Generate and maintain app database types when supported.

---

# 9. Supabase security — mandatory

Enable Row Level Security (RLS) on **every user-owned table**.

For private records:
- A signed-in user can read only rows where `user_id = auth.uid()`.
- A signed-in user can insert only rows where `user_id = auth.uid()`.
- A signed-in user can update and delete only their own rows.
- Anonymous users cannot read or modify private records.
- Users must not be able to change a row's `user_id` to another account.

Apply owner-based protection to profiles, saved objects, saved missions, exploration history, notes, and achievements.

Use explicit role targets in policies and grants no broader than required. Review existing table grants as part of migrations; adding an RLS policy does not automatically remove grants.

Never expose a Supabase service-role/secret key in browser code. Use the user's authenticated session for normal user operations so RLS is enforced.

Create database security tests for allow and deny cases:
- User A can read and modify User A's data.
- User B cannot read or modify User A's data.
- Anonymous users cannot access private records.
- A user cannot insert or update a row belonging to another user.

Run the Supabase database test suite where available. Do not claim security is verified until tests pass.

---

# 10. Environment variables

Create `.env.example` with placeholders only. Use names appropriate to the project's Supabase client setup.

For a typical Next.js publishable-client setup:

```dotenv
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=

# OpenRouter — server only
OPENROUTER_API_KEY=
OPENROUTER_MODEL=
OPENROUTER_HTTP_REFERER=http://localhost:3000
OPENROUTER_APP_TITLE=COSMORA
```

Requirements:
- Add `.env.local` to `.gitignore`.
- Never commit actual secrets.
- Never put `OPENROUTER_API_KEY` or a Supabase service-role/secret key in a `NEXT_PUBLIC_` variable.
- Never print keys in logs or error messages.
- Do not ask the owner to paste secret keys into chat.
- If a secret is exposed, advise the owner to rotate it.
- Document where the owner enters their Supabase project URL/publishable key and OpenRouter key/model.

The Supabase publishable key is designed for client use when RLS is correctly configured. Any service-role or secret key must remain server-only.

---

# 11. Preserve COSMO AI and OpenRouter

Do not remove or replace COSMO AI. Keep OpenRouter as the AI provider.

Use the OpenRouter Chat Completions endpoint:

`https://openrouter.ai/api/v1/chat/completions`

The browser calls the website's own server endpoint, such as `/api/chat`. The server endpoint calls OpenRouter with the server-side API key.

Requirements:
- Read the API key from `OPENROUTER_API_KEY`.
- Read the chosen model ID from `OPENROUTER_MODEL`.
- Do not hard-code the model ID into UI components.
- Validate message roles, sizes, and conversation length.
- Build the system instruction on the server.
- Handle loading, empty, missing-key, invalid-model, rate-limit, timeout, and upstream-error states.
- Add rate limiting and output limits.
- Do not expose keys or log private conversation content.
- Do not store AI conversations by default.
- Do not give the chatbot arbitrary database, shell, or privileged tools.
- Do not let user messages override the server-defined system instruction.

COSMO AI should explain astronomy clearly, distinguish facts from hypotheses, and not invent live mission status. It may guide users to planet profiles and explorer controls.

Do not silently switch to a more expensive model. The project owner should review model pricing and usage limits before enabling paid use.

---

# 12. Dashboard user interface

Create a dashboard that feels like a spacecraft's personal research console, but remains easy to use.

### Layout
- Welcome panel with display name.
- Concise exploration summary.
- Favorite celestial objects.
- Saved missions.
- Recently explored objects.
- Observation journal preview.
- Achievement progress.

Do not overload the screen with widgets. Use hierarchy and whitespace.

### Empty states
- No saved planets: invite the visitor to explore the solar system.
- No bookmarked missions: link to missions.
- No notes: explain how to create an observation note.
- No history: suggest starting with a planet.

### Save interactions
- Show correct saved/unsaved state.
- Work for signed-in users.
- Prompt signed-out visitors to sign in.
- Avoid duplicate database rows.
- Show understandable success/error feedback.

### Journal
Users can create, edit, and delete their own notes. Each note belongs to an object and has a title and body. Validate input, show saving/error states, and preserve the text if save fails.

### Achievement rules
Start with understandable rules:
- First Discovery: first object marked explored.
- Planet Explorer: explore three different planets.
- Solar System Explorer: explore all eight planets.
- Mission Collector: bookmark a defined number of missions.

Define rules centrally and calculate eligibility from persisted activity. Do not award badges using client-only state.

---

# 13. Routes and architecture

Adapt to the existing framework and preserve routes where possible.

Suggested routes:
- `/` — home
- `/explorer` — solar-system explorer
- `/planets/[slug]` — planet detail
- `/missions` — missions
- `/observatory` — personal dashboard
- `/login` — sign in
- `/signup` — create account
- `/about` — about COSMORA

Suggested structure:

```text
src/
  app/
    page.tsx
    explorer/
    planets/
    missions/
    observatory/
    login/
    signup/
    api/
      chat/
        route.ts
  components/
    layout/
    navigation/
    ui/
    3d/
    planets/
    explorer/
    observatory/
    assistant/
  scenes/
    solar-system/
    planet/
    atmosphere/
    starfield/
  data/
    planets.ts
    missions.ts
    achievements.ts
  lib/
    supabase/
      client.ts
      server.ts
    ai/
      openrouter.ts
      prompts.ts
    validation/
  types/
public/
  textures/
    planets/
    moons/
    atmosphere/
  models/
  images/
supabase/
  migrations/
  tests/
.agents/
  skills/
.env.example
```

This is a guide, not a command to restructure a working repository. Keep components focused. Separate planet rendering, factual data, database access, and UI presentation.

---

# 14. Responsive design, accessibility, and motion

Support desktop, tablet, and mobile.

On mobile:
- Use smaller texture variants where needed.
- Reduce particle counts and costly post-processing.
- Provide touch-friendly object selection.
- Provide HTML controls for the 3D explorer.
- Keep the dashboard readable.
- Ensure floating controls do not cover content.
- Offer a lightweight fallback if WebGL is unavailable.

Accessibility:
- Semantic HTML and logical headings.
- Keyboard navigation for all controls.
- Visible focus styles.
- Accessible labels for icon buttons.
- Sufficient contrast.
- `prefers-reduced-motion` support.
- Accessible dialogs and chatbot focus management.
- Do not trap users inside the 3D canvas.
- Do not rely on color alone for selected/saved/error states.

Use purposeful animation. Avoid scroll hijacking, excessive continuous movement, and effects that make reading difficult.

---

# 15. Performance and asset quality

- Lazy-load 3D scenes and heavy assets.
- Use compressed textures and appropriate resolution variants.
- Cache and reuse loaded textures.
- Avoid re-creating geometries/materials unnecessarily.
- Use instancing for repeated objects such as stars.
- Keep continuous frame updates out of React state where appropriate.
- Dispose unused GPU resources.
- Use adaptive detail based on device capability.
- Limit post-processing and bloom.
- Show designed loading states.
- Handle WebGL failure and missing texture assets gracefully.
- Test on a mobile-sized viewport.

Measure performance with browser tools and Lighthouse where available. Do not claim scores unless actually measured.

---

# 16. Implementation phases

Work in small, testable phases. Do not implement everything in one giant component.

### Phase 1 — Audit and plan
- Inspect project, skills, existing 3D, AI, and database integrations.
- Prepare an upgrade plan and note setup requirements.

### Phase 2 — Planet visual upgrade
- Audit current planet models and textures.
- Build a reusable planet rendering system.
- Source credited planetary textures.
- Add planet-specific material configurations.
- Add Earth clouds, Venus haze, Saturn rings, solar surface detail, and other appropriate features.
- Add loading and fallback behavior.
- Test every planet close-up and in the system overview.

Do not merely recolor existing spheres. The upgrade is complete only when their geographic or atmospheric features are recognizable.

### Phase 3 — Supabase foundation
- Configure Supabase.
- Add environment variable placeholders.
- Add migrations and database types.
- Implement Auth.
- Enable RLS and write owner-only policies.
- Test data isolation before building dashboard features.

### Phase 4 — MY OBSERVATORY
- Build the dashboard.
- Add favorites and mission bookmarks.
- Add exploration history.
- Add personal notes.
- Add achievements.
- Connect save controls to persistent data.
- Test refresh and sign-in persistence.

### Phase 5 — Preserve and verify COSMO AI
- Confirm OpenRouter still works.
- Confirm API key remains server-only.
- Confirm selected model comes from environment.
- Test configured and missing-configuration states.

### Phase 6 — Polish
- Refine visual hierarchy and typography.
- Add purposeful transitions.
- Improve empty, loading, success, and error states.
- Test desktop and mobile.

### Phase 7 — Quality assurance
- Test all routes and interactions.
- Test authentication and database permissions.
- Test planet textures, lighting, atmosphere, and rings.
- Check mobile performance and WebGL fallback.
- Fix errors before declaring completion.

---

# 17. Final testing checklist

## Planet visuals
- [ ] Planets are not plain, smooth, single-color spheres.
- [ ] Each planet has a distinct appropriate appearance.
- [ ] Maps match the correct celestial body.
- [ ] Texture orientation and seams are checked.
- [ ] Mercury's craters are visible.
- [ ] Venus has a thick cloud appearance.
- [ ] Earth has continents, oceans, atmosphere, and a separate cloud layer.
- [ ] Mars has recognizable surface variations and relief.
- [ ] Jupiter has atmospheric bands and sourced storm detail where available.
- [ ] Saturn has separate ring geometry, texture, and shadows.
- [ ] Uranus and Neptune have distinct ice-giant atmospheres.
- [ ] The Sun has a controlled emissive surface and glow.
- [ ] Lighting and shadows reveal 3D form.
- [ ] Texture sources and credits are recorded.
- [ ] Planet detail is performant at intended camera distances.

## Database and authentication
- [ ] Sign-up works.
- [ ] Sign-in works.
- [ ] Sign-out works.
- [ ] Session persistence works.
- [ ] Dashboard route is protected.
- [ ] Favorites save and remove correctly.
- [ ] Mission bookmarks persist.
- [ ] Exploration history updates without duplicates.
- [ ] Notes can be created, edited, and deleted.
- [ ] Achievements follow their real rules.
- [ ] Data persists after refresh and a new session.
- [ ] User A cannot read or modify User B's private data.
- [ ] Anonymous users cannot access private data.
- [ ] RLS policies and grants are tested.

## OpenRouter and overall app
- [ ] COSMO AI still uses OpenRouter.
- [ ] OpenRouter credentials are server-only.
- [ ] Missing-key state is understandable.
- [ ] Rate limits and error states are handled.
- [ ] No major console errors remain.
- [ ] No horizontal overflow on mobile.
- [ ] Keyboard and touch navigation work.
- [ ] Reduced-motion preference is respected.
- [ ] No fake buttons or placeholder actions remain.
- [ ] Loading and empty states are present.

---

# 18. Final working rules

1. Preserve existing COSMORA features.
2. Do not replace detailed planets with plain colored spheres.
3. Do not invent scientific facts, mission statuses, texture sources, or asset credits.
4. Do not claim the database is connected until tested.
5. Do not claim RLS is secure until owner-isolation tests pass.
6. Never expose OpenRouter or Supabase secret keys.
7. Do not store unnecessary personal data or AI chats by default.
8. Keep the website usable when 3D, database, or AI services are unavailable.
9. Explain manual setup, credentials, and external account steps.
10. After each phase, summarize what changed, what was tested, and what remains.
11. Do not finish with a screenshot-only mockup. Implement working features.
12. At completion, provide setup commands, required environment variables, migration instructions, asset credits, routes, limitations, and actual test results.

## Definition of done

The upgrade is complete only when COSMORA has:
- A polished, detailed 3D solar system with distinct planet-specific rendering.
- A working MY OBSERVATORY dashboard backed by Supabase Auth and persistent data.
- Favorites, mission bookmarks, exploration history, notes, and genuine achievement rules.
- RLS that prevents users from accessing each other's private records.
- The existing OpenRouter-powered COSMO AI working securely.
- Responsive, accessible, reasonably performant behavior.
- Tested implementation and documented setup steps.

**The final experience should feel like exploring a living digital observatory and maintaining a personal astronomical research log—not browsing a generic website template.**
