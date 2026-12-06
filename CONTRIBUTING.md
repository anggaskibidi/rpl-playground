# Contributing

Thanks for your interest in RPL Playground.

RPL Playground is an early-stage project. Contributions should improve the learning experience, technical quality, accessibility, or documentation.

## Before contributing

- Read the [Product Blueprint](docs/PRODUCT_BLUEPRINT.md).
- Check the [Architecture](docs/ARCHITECTURE.md) and [Design System](docs/DESIGN_SYSTEM.md).
- Open an issue before starting a large feature so its scope can be discussed.

## Branch workflow

- `main` is the stable branch.
- `dev` is the integration branch.
- Create feature branches from `dev`, for example `feat/variable-lab` or `fix/mobile-panel`.
- Open pull requests against `dev`.
- Keep pull requests focused and explain how the change was tested.

## Contribution guidelines

- Keep educational explanations beginner-friendly.
- Separate learning logic from visual rendering.
- Prefer small, reusable components.
- Keep 3D assets and effects lightweight.
- Provide keyboard and touch support for interactive controls.
- Do not add arbitrary code execution to the application.
- Avoid adding dependencies without a clear need.
- Update documentation when product behavior or architecture changes.

## Commit messages

Use clear, descriptive commit messages. A lightweight conventional style is encouraged:

- `feat: add variable visualizer`
- `fix: handle missing local progress`
- `docs: update learning flow`
- `test: cover variable assignment`
- `refactor: separate simulator logic`

## Pull request checklist

- [ ] The change matches the product scope.
- [ ] The behavior is explained clearly.
- [ ] Relevant tests pass.
- [ ] Keyboard and touch interactions are considered.
- [ ] Responsive behavior is checked.
- [ ] Documentation is updated when needed.
- [ ] No secrets, credentials, or personal data are included.

Be respectful in reviews and focus feedback on the work.
