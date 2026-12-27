# COSMORA — Agent Instructions
## Futuristic 3D Space Exploration Platform with OpenRouter-Powered AI

**Product:** COSMORA  
**Project type:** Immersive 3D space exploration website with an AI astronomy assistant  
**AI assistant:** COSMO AI  
**AI provider:** OpenRouter  
**Primary goal:** Build a polished, interactive digital observatory—not a generic AI-generated website.

---

## 1. Your role

Act as a senior creative frontend engineer, 3D web developer, interaction designer, AI integration engineer, accessibility specialist, and QA engineer.

Plan, implement, test, and refine COSMORA. Build real working interactions, connect factual content to reliable sources, and clearly identify anything requiring credentials or external setup.

## 2. First actions — inspect before changing

Before writing code:

1. Inspect the repository, framework, package manager, scripts, routes, and installed dependencies.
2. Inspect all available project skills under `.agents/skills/`.
3. Read and apply these skills when available:
   - `3d-web-experience`
   - `threejs-r3f-expert`
   - `cinematic-animation`
   - `shader-effects`
   - `floating-interactive-ui`
   - `3d-performance`
4. If a skill is missing, continue using this document. Never claim a missing skill was loaded.
5. Preserve existing working functionality and project conventions. Do not rewrite the project structure unnecessarily.
6. Make a concise implementation plan before major changes.
7. Do not modify unrelated projects, global settings, or files outside this repository. Do not overwrite existing user work blindly.

## 3. Product vision

COSMORA is an interactive digital observatory. Visitors should feel as though they are entering a spacecraft's exploration interface.

The experience combines:
- A cinematic, atmospheric space environment.
- A navigable 3D solar system.
- Informative planet and celestial-object profiles.
- Space missions and astronomy discoveries.
- A floating AI guide called **COSMO AI**, powered by OpenRouter.
- A refined interface with distinctive typography, floating controls, and purposeful motion.

The experience must remain understandable and usable. Visual effects must support exploration, not obstruct content.

## 4. Art direction and design system

### Visual direction

Use a premium science-fiction aesthetic inspired by observatories, spacecraft instrumentation, and editorial science publications. Create an original design; do not copy a specific website or brand.

### Suggested palette

Treat these as starting tokens and adjust consistently if needed:

- Deep-space background: `#070B16`
- Secondary surface: `#10182A`
- Elevated glass surface: `rgba(20, 32, 54, 0.62)`
- Primary electric blue: `#70C8FF`
- Secondary violet: `#A78BFA`
- Soft silver: `#DCE7F5`
- Muted text: `#91A1B8`
- Success: `#70D6B0`
- Warning: `#F5C978`

Maintain sufficient contrast. Do not use neon colors for every element.

### Typography

- Use a distinctive display typeface for large headings.
- Use a highly readable sans-serif for body copy and interface labels.
- Use a restrained monospace face for coordinates, telemetry-style labels, dates, and technical metadata.
- Use variable font weights and responsive type scales where supported.
- Never sacrifice readability for a futuristic appearance.
- Use reputable font sources or locally hosted fonts with sensible fallbacks.

### Layout principles

- Use asymmetry, depth, editorial spacing, and intentional composition.
- Avoid the default AI template pattern of centered hero + three identical cards + generic feature grid.
- Avoid excessive rounded cards, random gradients, and decoration without purpose.
- Use floating panels and HUD-style controls sparingly.
- Keep primary navigation discoverable.
- Use consistent spacing, radii, borders, shadows, and motion tokens.

## 5. Required website experiences

Adapt routes to the existing framework.

### A. Home / launch experience

- Full-viewport cinematic opening scene.
- One clear headline explaining COSMORA.
- A visually dominant 3D planet or celestial object.
- Concise supporting text.
- Primary action: **Begin Exploration**.
- Secondary action: **Meet COSMO AI**.
- Floating navigation with clear active states.
- Subtle starfield or nebula atmosphere.
- A small exploration cue that does not distract.
- A designed loading state while the 3D scene initializes.
- A graceful 2D fallback if WebGL is unavailable.

### B. Solar System Explorer

- Interactive 3D solar system with selectable celestial objects.
- Support pointer and touch input.
- Allow users to select an object and inspect its information.
- Provide accessible controls to select objects without relying only on 3D clicking.
- Include reset-view and return-to-overview actions.
- Use sensible camera and zoom limits.
- Clearly label the visualization as a scale-inspired educational representation if distances or sizes are not to scale.
- Do not imply illustrative orbital speeds, distances, or sizes are scientifically exact unless they are.

### C. Planet and object profiles

Create reusable profile views for the Sun and eight planets. Add moons or dwarf planets only where reliable content is available.

Each profile should support:
- Name and short introduction.
- Key facts with units and context.
- Atmosphere or composition where relevant.
- Interesting facts.
- Link back to the explorer.
- Related missions where data is available.

Keep content in structured data files. Do not invent scientific facts.

### D. Missions and discoveries

- Present selected space missions and discoveries in a readable timeline or editorial layout.
- Include mission name, agency, objective, status/date, and a short explanation.
- Distinguish historical facts from upcoming or live information.
- Use authoritative sources for mission information.
- Display source links and last-updated dates for externally sourced information.

### E. COSMO AI — OpenRouter integration

Build a floating assistant interface that can be opened from a persistent but unobtrusive control.

COSMO AI should:
- Answer general astronomy and space-exploration questions.
- Explain planet facts in beginner-friendly language.
- Help users navigate COSMORA.
- Suggest relevant objects or sections to explore.
- Use verified COSMORA content as context when relevant.
- Clearly state when it does not know an answer.
- Distinguish established facts from hypotheses and uncertainty.
- Never present generated or uncertain information as verified fact.

#### Required OpenRouter configuration

Use OpenRouter as the AI provider. Do not substitute another provider unless the project owner explicitly asks.

Use the OpenRouter Chat Completions endpoint:

`https://openrouter.ai/api/v1/chat/completions`

Send requests from the server only, with:
- `Authorization: Bearer ${process.env.OPENROUTER_API_KEY}`
- `Content-Type: application/json`
- Optional `HTTP-Referer` header using the deployed site URL.
- Optional `X-OpenRouter-Title` header set to `COSMORA`.

The request body must include:
- `model`: read from `process.env.OPENROUTER_MODEL`.
- `messages`: a server-authored system message plus the validated conversation messages.
- A reasonable output-token limit supported by the selected model.
- `stream: false` initially, unless streaming is implemented and tested end-to-end.

Parse the assistant response from the Chat Completions response structure, and handle missing or empty content safely.

Do not hard-code a model slug in application code. Choose a suitable text/chat model from the current OpenRouter model catalog, verify its capabilities and pricing, and configure its exact model ID through `OPENROUTER_MODEL`. Keep the model easy to change without code edits.

Official references:
- OpenRouter quickstart: https://openrouter.ai/docs/quickstart
- Authentication: https://openrouter.ai/docs/api_reference/authentication
- Models catalog/API: https://openrouter.ai/docs/api_reference/models

#### Environment variables

Create `.env.example` with placeholders only:

```dotenv
OPENROUTER_API_KEY=
OPENROUTER_MODEL=
OPENROUTER_HTTP_REFERER=http://localhost:3000
OPENROUTER_APP_TITLE=COSMORA
```

- The real key must be entered by the project owner in the local `.env.local` file or the deployment platform's server-side secret settings.
- Add `.env.local` to `.gitignore` if it is not already ignored.
- Never ask the user to paste the key into chat, commit it, print it in logs, expose it in browser code, or put it in a `NEXT_PUBLIC_` variable.
- Never include a real key in `agent.md`, source files, screenshots, issue reports, or generated documentation.
- If a key has been exposed, advise the owner to revoke/rotate it in OpenRouter and update the server secret.
- Before enabling paid usage, review model pricing and have an appropriate adult help review billing and set a conservative key spending limit.

#### Server-side architecture

For a Next.js App Router project, prefer a route such as:

`src/app/api/chat/route.ts`

Adapt the path to the project's actual framework if it is not Next.js.

The browser must call the site's own `/api/chat` endpoint. The browser must never call OpenRouter directly with the secret key.

The server route must:
1. Confirm required environment variables are present.
2. Validate the incoming request body and accepted message roles.
3. Enforce reasonable message length, conversation length, and request-size limits.
4. Reject empty or malformed requests.
5. Construct the system prompt on the server; do not accept a replacement system prompt from the browser.
6. Call OpenRouter using the configured model and server-side API key.
7. Apply a request timeout and handle network failures.
8. Check the upstream HTTP status and safely parse error responses.
9. Return only the minimum response data the UI needs.
10. Avoid logging API keys, full private conversation content, or other sensitive information.

Use server-only modules for secrets and provider calls. Keep provider code separate from UI components so the provider can be maintained without rewriting the chat interface.

#### Security, reliability, and cost controls

- Never expose `OPENROUTER_API_KEY` to client components or browser bundles.
- Do not trust model names or provider parameters supplied by the browser; read the model from server configuration.
- Add rate limiting appropriate to the deployment platform.
- Apply request validation and output limits.
- Do not allow arbitrary tool execution, shell commands, database access, or privileged actions through the chatbot.
- Do not let user messages override the assistant's server-defined role and safety instructions.
- Do not store chat history by default. If persistence is later introduced, disclose it and provide suitable controls.
- Show useful loading, empty, error, timeout, and rate-limit states.
- Do not retry endlessly. Use bounded retries only for appropriate temporary failures.
- Do not silently switch to a more expensive model.
- Keep a configurable usage limit and communicate when service is unavailable.
- If there is no key or model configured, show a clear setup state and optionally provide a small curated FAQ fallback. Never pretend that a live AI answer was generated.

#### COSMO AI system behavior

Use a server-authored instruction similar to:

> You are COSMO AI, the friendly astronomy guide inside COSMORA. Explain astronomy accurately in clear, accessible language. Separate established facts from hypotheses and uncertain information. Do not invent mission status, dates, statistics, or discoveries. Prefer verified COSMORA content and reliable scientific sources when available. If you are unsure, say so. You can guide visitors to the Solar System Explorer, planet profiles, and mission pages. You cannot claim to control spacecraft, access private systems, or perform actions outside the website.

### F. About / project information

Explain COSMORA's purpose, how the 3D explorer works, and that visualizations may be illustrative rather than to scale.

### G. Footer

Include useful navigation, credits, data-source links, accessibility information, and a concise note about illustrative visualizations.

## 6. 3D and interaction requirements

Use the project's existing compatible stack where possible. For a new project, prefer:

- React / Next.js with TypeScript.
- Three.js.
- React Three Fiber.
- Drei.
- GSAP and ScrollTrigger for complex timeline and scroll choreography.
- Motion for interface transitions and component-level interactions.
- React Three Postprocessing only where it materially improves the scene.
- Tailwind CSS or the project's existing styling system.

Do not install every library automatically. Check compatibility and use the smallest set that solves the task.

### 3D scene quality

- Use a coherent camera, lighting, scale, and material system.
- Prefer efficient geometry and compressed textures.
- Use physically plausible lighting where practical, with art direction where needed.
- Use shaders only when they provide a clear visual benefit.
- Keep the main subject readable against the background.
- Avoid excessive bloom, glare, particles, or post-processing.
- Add reduced-motion and low-performance alternatives.
- Prevent the scene from blocking page scrolling or keyboard navigation.

### Floating interface

Create reusable controls:
- Floating navigation.
- Glass-style action buttons.
- Compact information panels.
- Accessible tooltips.
- Scene controls.
- COSMO AI launcher.

Buttons must have clear hover, focus, active, disabled, and loading states. Use visible labels or accessible names. Do not make decorative objects appear clickable unless they are interactive.

### Motion

- Use purposeful entrance, hover, selection, and transition animations.
- Keep durations and easing consistent.
- Avoid constant motion that competes with reading.
- Respect `prefers-reduced-motion`.
- Do not hijack scrolling.
- Ensure animations do not cause layout shifts.
- Avoid expensive animations when a section is off-screen.

## 7. Responsive behavior

Support desktop, tablet, and mobile, in portrait and landscape.

On smaller devices:
- Simplify or reduce expensive 3D effects where necessary.
- Provide touch-friendly controls.
- Keep text and buttons readable.
- Avoid horizontal overflow.
- Ensure the assistant does not cover essential controls.
- Provide a usable non-3D fallback when device capability is limited.

Do not merely shrink the desktop layout. Design the mobile experience intentionally.

## 8. Accessibility and usability

- Use semantic HTML landmarks and logical heading order.
- Ensure full keyboard navigation.
- Provide visible focus indicators.
- Give icon-only buttons accessible names.
- Add appropriate alternative text to meaningful images.
- Do not communicate status through color alone.
- Maintain readable contrast.
- Provide pause or reduced-motion alternatives for non-essential movement.
- Ensure dialogs and the AI assistant manage focus correctly.
- Do not trap users inside the 3D canvas.

## 9. Performance and reliability

- Lazy-load 3D scenes and heavy assets.
- Show lightweight loading states.
- Use appropriate texture sizes and compressed formats.
- Avoid unnecessary React re-renders.
- Use instancing for repeated objects such as stars where appropriate.
- Dispose of geometries, materials, and textures when no longer needed.
- Limit particle counts and post-processing on mobile.
- Avoid oversized dependencies.
- Prevent console errors and failed network requests.
- Avoid layout shifts and oversized initial downloads.
- Provide graceful handling for WebGL failure and reduced device capability.

Measure performance with browser tools and Lighthouse where available. Never claim a score unless it has actually been measured.

## 10. Data quality and external sources

For factual astronomy and mission information:
- Prefer authoritative sources such as NASA, ESA, and other relevant space agencies or scientific institutions.
- Keep data separate from presentation components.
- Record source URLs and update dates for changing information.
- Distinguish live data, cached data, and static editorial content.
- Handle missing or unavailable data transparently.
- Never fabricate a live feed or imply data is real-time when it is not.

If adding external APIs, inspect their current documentation, licensing, rate limits, and attribution requirements before implementation. Keep API credentials server-side.

## 11. Suggested project architecture

Adapt this to the existing repository rather than forcing a rewrite.

```text
src/
  app/
    page.tsx
    explorer/
    planets/
    missions/
    about/
    api/
      chat/
        route.ts
  components/
    layout/
    navigation/
    ui/
    3d/
    assistant/
    explorer/
  scenes/
    solar-system/
    planet/
    starfield/
  data/
    planets.ts
    missions.ts
  hooks/
  lib/
    ai/
      openrouter.ts
      prompts.ts
    astronomy/
    validation/
  styles/
  types/
public/
  models/
  textures/
  images/
.agents/
  skills/
.env.example
```

Keep components focused and reusable. Separate 3D scene logic, UI state, factual data, and API communication.

## 12. Suggested implementation phases

Work in small, verifiable phases.

### Phase 1 — Repository audit and design
- Inspect project and skills.
- Confirm stack and constraints.
- Define page structure, design tokens, typography, and interaction patterns.
- Create a concise implementation plan.

### Phase 2 — Core interface
- Build navigation, layout, responsive structure, typography, and page sections.
- Establish visual identity before adding complex 3D.

### Phase 3 — 3D foundation
- Build the starfield and hero scene.
- Add the interactive solar system.
- Implement object selection, camera controls, loading, and fallback states.

### Phase 4 — Content experiences
- Add planet profiles.
- Add missions and discoveries.
- Add citations/source links and update metadata for factual content.

### Phase 5 — COSMO AI with OpenRouter
- Build the assistant UI.
- Create the server-side OpenRouter client and chat route.
- Add `.env.example` and verify `.env.local` is ignored by Git.
- Configure `OPENROUTER_API_KEY` and `OPENROUTER_MODEL` through server-side environment variables.
- Test a successful response using a valid configured key without exposing the key.
- Test missing-key, invalid-key, invalid-model, rate-limit, timeout, and upstream-error states.
- Confirm the browser network requests go to the site's own API route, not directly to OpenRouter.
- Confirm no key appears in client bundles, page source, logs, or Git history.

### Phase 6 — Motion and polish
- Add cinematic transitions and purposeful interactions.
- Add shader and post-processing effects only where useful.
- Check reduced-motion behavior.

### Phase 7 — Testing and optimization
- Test all routes and interactions.
- Test keyboard and touch navigation.
- Test mobile layouts.
- Test WebGL fallback.
- Check console and network errors.
- Measure performance and address major bottlenecks.

Do not attempt every complex effect in one giant component. Build and verify incrementally.

## 13. Testing checklist

Before declaring the project complete, verify:

- [ ] The application starts using the documented command.
- [ ] All required routes load.
- [ ] Navigation links work.
- [ ] The hero scene loads and has a fallback.
- [ ] The solar system supports selection and reset.
- [ ] Planet information is accurate and sourced.
- [ ] Mission information is clearly dated and sourced.
- [ ] COSMO AI uses OpenRouter through a server-side route.
- [ ] The selected model is read from `OPENROUTER_MODEL`.
- [ ] The API key is read from `OPENROUTER_API_KEY` on the server.
- [ ] The real API key is absent from Git, browser bundles, and client-side requests.
- [ ] `.env.local` is ignored by Git.
- [ ] COSMO AI displays a clear setup state when configuration is missing.
- [ ] Loading, empty, error, timeout, and rate-limit states work.
- [ ] The AI does not invent facts or pretend to have live data.
- [ ] Buttons and controls work with keyboard and touch.
- [ ] Reduced-motion preferences are respected.
- [ ] Mobile layouts have no horizontal overflow.
- [ ] No major console errors remain.
- [ ] Heavy 3D assets are optimized.
- [ ] No placeholder links or fake functionality remain.

## 14. Working rules for the agent

1. Make design decisions with intention; do not default to generic templates.
2. Do not invent content, data, integrations, or test results.
3. Do not claim a feature is complete until it has been tested.
4. Do not expose secrets or place private credentials in source code.
5. Do not overwrite existing files blindly.
6. Keep the site usable if 3D or AI features are unavailable.
7. Prefer clear, maintainable code over clever but fragile implementations.
8. Explain any external account, API key, or deployment setup the owner must complete.
9. After each phase, summarize what changed and what remains.
10. At completion, provide setup commands, required environment variables, routes, known limitations, and test results.

## 15. Definition of done

COSMORA is complete when it is a cohesive, responsive, accessible, tested space-exploration experience with a distinctive visual identity, functional 3D exploration, reliable factual content, and COSMO AI integrated through OpenRouter—or a clearly explained configuration state if credentials have not yet been supplied.

**The final result should feel like exploring a digital observatory, not browsing a generic template.**
