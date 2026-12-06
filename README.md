# RPL Playground

An interactive 3D learning environment that helps beginner programming students understand concepts by exploring, experimenting, and solving small challenges.

**Explore. Interact. Understand.**

RPL Playground is designed primarily for students who are starting with HTML, C++, and basic algorithms. Instead of presenting concepts only as text, the project aims to make them tangible through interactive 3D environments and guided activities.

## Project status

**Early planning and foundation stage.** The repository currently contains the initial product and technical documentation. The interactive application is not implemented yet.

## Product direction

The long-term experience is organized around learning zones:

- **Main Hub** — a 3D space for discovering learning areas.
- **Variable Lab** — explore variables, data types, and changing values through interactive objects.
- **Logic Lab** — understand conditions and branching.
- **Loop Factory** — observe iterations and repetition.
- **Challenge Arena** — apply concepts through guided problems.
- **Web Workshop** — experiment with HTML and CSS.

## MVP focus

The first release will be intentionally small: one polished learning journey in a 3D Main Hub and Variable Lab.

The MVP is expected to include:

1. A navigable 3D hub with clear learning entry points.
2. A Variable Lab with **Learn**, **Experiment**, and **Challenge** steps.
3. A guided variable simulation that explains name, data type, and value.
4. A small challenge with step-by-step feedback.
5. Local learning progress saved in the browser.
6. A responsive 2D fallback for devices that cannot use WebGL.

The other learning zones are planned for later releases, not required for the first MVP.

## Planned technology

- Next.js and React
- TypeScript
- Three.js with React Three Fiber
- Drei for reusable 3D helpers
- Tailwind CSS for the interface
- Zustand (or a similarly small state solution) for shared interactive state
- LocalStorage for MVP progress

Exact dependency versions will be selected during application scaffolding after checking compatibility.

## Documentation

- [Product Blueprint](docs/PRODUCT_BLUEPRINT.md)
- [Technical Architecture](docs/ARCHITECTURE.md)
- [Design System](docs/DESIGN_SYSTEM.md)
- [Roadmap](docs/ROADMAP.md)
- [Contributing Guide](CONTRIBUTING.md)

## Guiding principle

The 3D environment must teach something. Visual effects should reinforce the lesson rather than distract from it. Every interaction should help learners connect an action, a programming concept, and its result.

## License

See [LICENSE](LICENSE).
