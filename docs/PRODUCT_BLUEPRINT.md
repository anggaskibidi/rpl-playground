# Product Blueprint

## 1. Product overview

**Name:** RPL Playground  
**Product type:** Public, browser-based interactive learning environment  
**Tagline:** Explore. Interact. Understand.  
**Primary audience:** Beginner vocational students learning software development, especially students starting with HTML, C++, and basic algorithms.

RPL Playground turns beginner programming concepts into guided interactive experiences. Learners explore a small 3D environment, interact with meaningful objects, read short explanations, experiment with values or conditions, and complete challenges.

It is an educational application with game-like interaction. It is not intended to become a large open-world game.

## 2. The problem

Beginners often encounter programming concepts as definitions and code examples before they understand what happens when a program runs. Concepts such as variables, conditions, and loops can feel abstract.

RPL Playground aims to make those concepts observable. Learners should be able to connect:

1. The concept being taught.
2. The action they perform.
3. The change they can observe.
4. The reason behind that change.

## 3. Product vision

Create an approachable 3D learning space where students can understand programming by doing, not by memorizing syntax alone.

### Learning loop

Every learning activity should use three connected stages:

- **Learn:** introduce one concept with a concise explanation and a concrete example.
- **Experiment:** let the learner change a value, condition, or action and observe the result.
- **Challenge:** ask the learner to apply the concept and explain the outcome.

The 3D world is the learning interface, not decoration. An object should represent a real concept or help communicate the result of an action.

## 4. Product goals

- Make introductory programming concepts easier to understand.
- Give learners a safe place to experiment without installing a compiler or IDE.
- Provide immediate, understandable feedback.
- Work on ordinary laptops and mobile devices as well as capable computers.
- Keep the first release small enough to build, test, and improve.

## 5. Non-goals for the MVP

The first release will not include:

- A large open world or unrestricted character movement.
- Multiplayer, accounts, classrooms, or leaderboards.
- An AI tutor.
- A general-purpose C++ compiler or arbitrary code execution.
- Every planned learning zone.
- Complex physics, advanced character animation, or heavy post-processing.

These ideas can be reconsidered after the core learning experience has been tested with students.

## 6. MVP scope

The MVP is one complete vertical slice: **3D Main Hub → Variable Lab → Learn → Experiment → Challenge → Progress saved**.

### MVP features

#### 6.1 3D Main Hub
- A compact, stylized 3D environment.
- One clearly marked entrance to the Variable Lab.
- Click/tap interactions rather than mandatory keyboard movement.
- A visible way to open a simpler 2D navigation view.

#### 6.2 Variable Lab
- Introduce what a variable is.
- Explain variable name, data type, and value.
- Show a visual representation of a variable and its current value.
- Let learners change a supported value through safe controls.
- Show the corresponding beginner-friendly C++ example.
- Explain what changed and why.

#### 6.3 Learn / Experiment / Challenge
- Learn: short explanation, learning objective, and example.
- Experiment: editable controls with immediate visual feedback.
- Challenge: a small task with answer validation and an explanation.
- Allow the learner to retry without penalty.

#### 6.4 Learning progress
- Save completion state locally in the browser.
- Remember the last visited activity.
- Provide a reset-progress action.
- Do not require an account.

#### 6.5 Accessibility and fallback
- Provide equivalent 2D access to the MVP activity.
- Support keyboard navigation for interface controls.
- Respect reduced-motion preferences.
- Keep text and controls readable at mobile sizes.

## 7. Long-term learning zones

These are product directions, not MVP commitments.

| Zone | Learning concepts | Possible interactions |
|---|---|---|
| Web Workshop | HTML and CSS | Build a simple page and inspect the result |
| Variable Lab | Variables and data types | Change values and observe state |
| Logic Lab | Boolean logic and if/else | Choose a path based on a condition |
| Loop Factory | for and while loops | Watch each iteration update a counter |
| Challenge Arena | Logic and code reading | Predict output and find simple bugs |
| Algorithm Zone | Sequence, selection, repetition | Arrange steps and trace an algorithm |

## 8. Target users

### Primary
Students who are new to programming and are learning introductory HTML, C++, and algorithms.

### Secondary
Teachers, self-learners, and other curious beginners who want an interactive explanation of programming fundamentals.

### User assumptions
- They may have limited programming experience.
- They may use a shared or modest-specification device.
- They need clear instructions and visible feedback.
- They should not need to create an account to begin learning.

## 9. UX principles

1. One learning objective per activity.
2. Explain unfamiliar terms before relying on them.
3. Keep instructions short and concrete.
4. Make every experiment reversible.
5. Show why an answer is correct, not only whether it is correct.
6. Never make 3D navigation the only way to access learning content.
7. Prefer responsive performance over visual complexity.

## 10. MVP success criteria

The MVP is ready for a public preview when:

- A first-time learner can enter the hub and find the Variable Lab without external help.
- The learner can complete Learn, Experiment, and Challenge.
- Visualized values match the simulator's underlying learning state.
- Feedback explains the result in beginner-friendly Indonesian.
- Progress survives a page refresh on the same browser.
- The activity is usable on a typical laptop and a mobile browser.
- A 2D fallback is available when WebGL is unavailable or unsuitable.
- Core learning logic has automated tests.

## 11. Product decisions

| Decision | Initial choice |
|---|---|
| Access | Public, no account required |
| Experience | Interactive 3D learning environment |
| Learning mode | Visual exploration + practical interaction |
| Initial content | Variables and basic C++ |
| 3D navigation | Compact hub, click/tap hotspots |
| Progress | LocalStorage |
| Backend | Not required for MVP |
| AI | Out of scope for MVP |
| Deployment | Static-friendly web hosting, subject to final build configuration |
