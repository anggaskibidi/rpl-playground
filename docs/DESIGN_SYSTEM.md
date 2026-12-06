# Design System

## 1. Art direction

**Direction:** stylized low-poly 3D world combined with a clean developer interface.

The application should feel playful and exploratory without looking childish. The interface should remain calm and readable while the 3D environment provides the sense of discovery.

## 2. Experience principles

- The environment should communicate where the learner can go.
- Interactive objects need clear affordances and feedback.
- Learning instructions must remain visible and readable.
- The learner should never need to guess how to return or reset an activity.
- 3D should support the concept, not compete with it.
- The interface should work on small screens and with reduced motion.

## 3. Visual language

### 3D world
- Low-poly or simplified stylized geometry.
- Compact spaces with a clear focal point.
- Soft lighting and limited real-time shadows.
- Recognizable objects rather than abstract decoration.
- Subtle animation only when it communicates state or invites interaction.

### 2D interface
- Neutral dark surfaces as the initial direction, with a considered light theme later.
- Electric blue as the primary interaction color.
- Violet as a secondary accent.
- Green for successful actions.
- Amber for attention or guidance.
- Red reserved for errors that need correction.

Exact color values should be centralized as design tokens and checked for contrast before release.

## 4. Typography

- UI and lesson text: a readable sans-serif such as Geist or Inter.
- Code: a monospaced typeface such as JetBrains Mono.
- Use a clear hierarchy: page title, section title, body text, helper text.
- Avoid small text over detailed 3D backgrounds.

## 5. Layout model

### Desktop
- 3D viewport as the main visual area.
- Compact navigation for available zones.
- Learning panel alongside or over a controlled part of the scene.
- Keep lesson actions close to the content they affect.

### Mobile
- 3D viewport occupies a controlled portion of the screen.
- Learning panel becomes a bottom sheet or stacked section.
- Use tap targets suitable for touch.
- Avoid requiring hover, drag precision, or keyboard-only controls.

## 6. Interaction patterns

| Interaction | Expected behavior |
|---|---|
| Click or tap a hotspot | Open the relevant learning area |
| Select an object | Show a contextual learning panel |
| Change a value | Update the simulator and visual representation |
| Next step | Advance through the guided activity |
| Reset | Restore the activity's initial state |
| Complete challenge | Show result and an explanation |
| Open 2D mode | Provide equivalent access without the 3D scene |

## 7. Feedback states

- **Idle:** the object is available to explore.
- **Focused:** the object is selected or highlighted.
- **Active:** the learner is changing or inspecting it.
- **Success:** the requested learning action was completed.
- **Needs attention:** the learner can retry or review an explanation.

Use text and icons as well as color to communicate these states.

## 8. Accessibility

- Keyboard-accessible navigation and controls.
- Visible focus states.
- Adequate color contrast.
- Clear labels for icon-only controls.
- Reduced-motion support.
- No essential instruction communicated only through animation or color.
- 2D fallback for users or devices unable to use WebGL.

## 9. Audio and motion

Audio is not required for the MVP. If added later, it must be off by default or have clear controls.

Avoid camera shake, rapid flashing, forced camera movement, and unnecessary continuous animation. The learner should stay in control of the experience.
