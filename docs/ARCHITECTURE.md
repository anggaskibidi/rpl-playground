# Technical Architecture

## 1. Architecture goals

The application should be easy to develop as a small project, keep learning logic testable, and avoid making the 3D renderer responsible for educational rules.

Core principles:

- Separate learning logic from rendering.
- Keep the 3D scene modular and lazy-loaded.
- Use typed data for lessons and activities.
- Make the core lesson usable without 3D.
- Avoid backend services until product requirements justify them.
- Prioritize performance on modest devices.

## 2. Proposed stack

| Layer | Technology | Responsibility |
|---|---|---|
| Application | Next.js + React | Routing, pages, application shell |
| Language | TypeScript | Typed components and learning logic |
| 3D renderer | Three.js + React Three Fiber | 3D scenes and objects |
| 3D helpers | Drei | Camera, controls, and reusable scene helpers |
| UI styling | Tailwind CSS | 2D interface and responsive layout |
| Shared state | Zustand or React state | Current activity and scene state |
| Persistence | LocalStorage | MVP learning progress |
| Tests | Vitest + React Testing Library | Pure logic and UI behavior |

Dependency versions must be selected together during scaffolding. Keep React, Next.js, and React Three Fiber versions compatible; do not install experimental releases for the MVP.

## 3. High-level system

```text
Browser
  |
  +-- Next.js Application
  |     |
  |     +-- App Shell and Navigation
  |     +-- Learning Content
  |     +-- Activity UI
  |     +-- Progress UI
  |
  +-- Learning Domain
  |     |
  |     +-- Variable Simulation
  |     +-- Challenge Validation
  |     +-- Lesson Data
  |
  +-- 3D Presentation (client only)
  |     |
  |     +-- Main Hub Scene
  |     +-- Variable Lab Scene
  |     +-- Interactive 3D Objects
  |
  +-- Local Persistence
        |
        +-- Versioned Progress Record
```

The learning domain is the source of truth. The 3D scene displays its state and dispatches user actions; it must not independently calculate lesson outcomes.

## 4. Rendering boundaries

Three.js requires browser capabilities such as WebGL. Keep scene components on the client side and load them dynamically where needed.

Recommended approach:
- Render the normal page shell and 2D content independently.
- Load the 3D scene only in a client component.
- Use dynamic import with server-side rendering disabled for the scene entry point when required by the framework.
- Detect WebGL availability and provide a clear 2D fallback.
- Avoid accessing browser globals during server rendering.

## 5. Suggested source structure

This is a target structure for the first implementation. It can be adjusted as the application grows.

```text
src/
├── app/
│   ├── layout.tsx
│   ├── page.tsx
│   ├── learn/
│   ├── playground/
│   └── progress/
├── components/
│   ├── layout/
│   ├── ui/
│   ├── learning/
│   └── scene/
├── features/
│   ├── main-hub/
│   │   ├── components/
│   │   └── scene/
│   ├── variable-lab/
│   │   ├── components/
│   │   ├── scene/
│   │   └── variable-simulator.ts
│   ├── challenges/
│   └── progress/
├── content/
│   ├── lessons/
│   └── challenges/
├── lib/
│   ├── storage/
│   ├── validation/
│   └── webgl/
├── hooks/
└── types/
```

## 6. State management

Keep state minimal and separate by responsibility.

### Learning state
- Current lesson or activity.
- Current step: learn, experiment, or challenge.
- Current simulator values.
- Challenge result and feedback.

### Scene state
- Selected hotspot or zone.
- Camera target and view mode.
- Whether an interaction panel is open.

### Progress state
- Completed activities.
- Last visited activity.
- Last update timestamp.

The 3D scene should receive typed state and callbacks. Avoid duplicating the same learning values in both the scene and the lesson UI.

## 7. Learning logic

Implement simulators as pure TypeScript functions where possible. For example, variable assignment should update a typed simulation model and return an event that the interface can explain.

Do not execute learner-provided C++ code in the MVP. The Variable Lab is a controlled simulator for a small supported set of concepts, not a general compiler.

Challenge answers should be validated against explicit data and rules. Do not use eval or Function to evaluate arbitrary text.

## 8. Persistence

Use a versioned LocalStorage key, for example:

`rpl-playground:progress:v1`

Store only non-sensitive learning progress. Validate stored data before using it and handle malformed or unavailable storage gracefully.

Provide:
- Save progress after meaningful completion events.
- Load progress on app startup.
- Reset progress with a clear confirmation.
- A version field to support future migrations.

No account or server database is required for the MVP.

## 9. 3D performance strategy

- Use low-poly and reusable geometry.
- Keep the initial scene small.
- Limit real-time lights and shadows.
- Avoid expensive post-processing.
- Use compressed, appropriately sized textures.
- Load zone assets only when needed.
- Provide quality levels or a reduced-effects mode.
- Test on integrated graphics and mobile browsers.
- Respect reduced-motion settings.
- Keep an equivalent 2D route available.

## 10. Security and privacy

- Do not execute arbitrary code with eval or Function.
- Do not run arbitrary C++ source in the browser or on an untrusted server.
- If HTML preview is introduced, isolate it in a sandboxed iframe and avoid granting unnecessary permissions.
- Do not store personal or sensitive information in LocalStorage.
- Do not send lesson inputs or progress to external services in the MVP.
- Treat all user-provided text as untrusted input.

## 11. Testing strategy

- Unit test variable simulation and challenge validation.
- Test progress serialization, parsing, and reset behavior.
- Test keyboard and touch operation for core UI.
- Test the 2D fallback without WebGL.
- Smoke-test the 3D scene on representative desktop and mobile devices.
- Check scene performance before adding visual effects.
