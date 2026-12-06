# Roadmap

This roadmap is milestone-based rather than date-based. Each phase should produce something testable before the next phase expands the scope.

## Phase 0 — Repository foundation

- [x] Create the public repository.
- [x] Establish the initial product direction.
- [x] Document product scope and architecture.
- [x] Create the development branch.
- [x] Add the application scaffold.
- [x] Add baseline linting and tests.

**Exit condition:** the repository has agreed product documentation and a reproducible application setup.

## Phase 1 — Application shell

- Set up Next.js and TypeScript.
- Establish global styles and design tokens.
- Build responsive navigation and page shell.
- Add a loading state and a 2D fallback route.
- Add a basic test setup.

**Exit condition:** the application runs locally and its basic navigation works without the 3D scene.

## Phase 2 — 3D Main Hub

- Add the React Three Fiber canvas.
- Build a compact low-poly hub.
- Add a clearly marked Variable Lab hotspot.
- Support click and tap navigation.
- Add a basic WebGL capability check.
- Measure performance on modest hardware.

**Exit condition:** users can enter the hub, identify the learning area, and open it reliably.

## Phase 3 — Variable Lab learning slice

- Write beginner-friendly variable lesson content.
- Implement the variable simulator as pure TypeScript.
- Build the visual representation of variable name, type, and value.
- Connect simulator state to 3D objects.
- Add Learn, Experiment, and Challenge steps.
- Add clear feedback and reset behavior.

**Exit condition:** a beginner can complete one coherent lesson and explain what a variable stores.

## Phase 4 — Progress and quality

- Save completion state in versioned LocalStorage.
- Add a progress summary.
- Add reset-progress behavior.
- Test keyboard, touch, and responsive layouts.
- Verify the 2D fallback.
- Add unit and component tests.

**Exit condition:** progress persists locally and the core activity works across supported devices.

## Phase 5 — Public preview

- Conduct usability tests with beginner students.
- Record confusing instructions and interaction points.
- Fix learning and navigation issues.
- Check loading performance and accessibility.
- Publish a public preview.

**Exit condition:** the MVP meets the success criteria in the Product Blueprint.

## After MVP

Potential next learning zones:

1. Logic Lab — boolean expressions and if/else.
2. Loop Factory — for/while iteration.
3. Web Workshop — HTML/CSS experimentation.
4. Challenge Arena — predict output and find simple bugs.
5. Algorithm Zone — sequence, selection, repetition, and flowcharts.

Potential platform improvements:
- More learning content and guided paths.
- Optional accounts and cloud progress.
- Teacher-oriented activities.
- Additional languages and concepts.
- An AI learning assistant that gives hints and explanations.

These are future ideas and should not block the first public preview.
