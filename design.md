# WCB - Design Direction & UI/UX Guidelines

## 1. Project vision

Design and build the complete user interface for **WCB (Word Chain Battle)**, a real-time competitive word game played by 2 to 5 players.

The objective is to create a distinctive, polished and memorable gaming experience.

The interface should feel like a carefully designed digital board game, not a generic gaming dashboard, an admin panel or a futuristic sci-fi interface.

The visual identity should communicate:
- Simplicity
- Confidence
- Playfulness
- Competition
- Elegance
- Fluidity

The game itself must remain the center of attention.

## 2. Creative direction

### Overall aesthetic

Use the provided visual reference as an initial source of inspiration, not as a template to reproduce.

Explore a direction based on **Warm Minimalism, Modern Editorial Design and Contemporary Board Games**.

The interface does not necessarily need to use dark mode. Explore light, warm and intermediate tones.

Potential visual foundations:
- Warm cream backgrounds.
- Soft beige and muted earthy surfaces.
- Subtle peach or terracotta undertones.
- Carefully selected amber or orange accents.
- Deep charcoal for primary typography.
- Muted secondary text.

These are suggestions, not a mandatory color palette. You have creative freedom to develop a more sophisticated palette if it improves the result.

### What to avoid

Do not fall into common AI-generated dashboard aesthetics.

Strictly avoid:
- Electric blue as the default accent color.
- Neon effects.
- Excessive glow and luminous borders.
- Unnecessary gradients.
- Excessive glassmorphism.
- Too many floating cards.
- Excessive rounded containers.
- Random decorative shapes.
- Unnecessary shadows.
- Excessive visual separators.
- Generic gaming dashboard layouts.

Do not add visual effects simply because they are available.

Every element must have a clear purpose.

## 3. Layout philosophy

The gameplay must dominate the screen.

The interface should have a clear visual hierarchy, with the following priorities:

1. Current turn and expected letter.
2. Countdown timer.
3. Word input.
4. Current word and word chain.
5. Player information.
6. Match history and secondary information.

Do not give every element the same visual importance.

Use whitespace deliberately. Avoid filling every available space.

The layout should feel natural, balanced and effortless to understand.

### Main game screen

The game screen should contain:

**Header**
- WCB identity.
- Match status.
- Minimal secondary actions.
- No oversized navigation bar.

**Player area**
- Display all participants.
- Clearly identify the active player.
- Show eliminated players differently.
- Display relevant player status without unnecessary information.
- The current player should be visually recognizable without relying exclusively on color.

**Gameplay area**
- Prominently display the current word.
- Make the required starting letter immediately recognizable.
- Display the countdown timer.
- Provide a clear, accessible word input.
- Include a submission action.
- Display active game effects when relevant.

**Match history**
- Show recently played words.
- Associate each word with its player.
- Keep the history visually secondary.
- Avoid turning it into a large dashboard panel.

Adapt the layout to the available screen size. Do not simply shrink the desktop layout on mobile.

## 4. Typography

Typography is a major part of the visual identity.

Explore modern, distinctive and highly readable typefaces.

Use typography to establish hierarchy instead of relying on boxes, borders and colors.

Consider:
- Expressive typography for important gameplay elements.
- Clear and compact typography for secondary information.
- Consistent font weights.
- Carefully controlled letter spacing.
- Appropriate line heights.

Avoid excessive font sizes and unnecessary typographic variation.

## 5. Colors and surfaces

Develop a coherent design system.

Define:
- Primary background.
- Secondary background.
- Primary surface.
- Secondary surface.
- Primary text.
- Secondary text.
- Accent color.
- Success state.
- Warning state.
- Error state.
- Eliminated player state.

Colors must work together naturally.

Use the accent color selectively. It should have meaning and should not be applied indiscriminately.

Do not use pure white as the default background or pure black as the default text color unless there is a strong design reason.

## 6. Icons and visual assets

**Use Papicons for icons.**

Do not use Lucide React or lucide-react.

You are free to explore other visual libraries for components, illustrations, animations and other interface elements, provided they are compatible with the project's stack and do not compromise consistency.

Icons should:
- Have consistent visual weight.
- Be used only when useful.
- Remain recognizable.
- Follow the same visual language.

Do not replace every text label with an icon.

Avoid emoji in the application's interface and source code.

## 7. Animations and interactions

The interface must feel alive without becoming distracting.

Prioritize:
- Smooth transitions between turns.
- Clear feedback when a word is accepted.
- Immediate visual feedback when a player is eliminated.
- Subtle timer transitions.
- Smooth updates to the player list.
- Natural appearance and disappearance of game effects.
- Responsive input interactions.

Animations must be short, purposeful and performant.

Avoid excessive bouncing, glowing, shaking and continuous decorative animations.

Respect reduced-motion preferences.

## 8. Gameplay states

The interface must account for the different states of a real match.

Design the visual behavior for:

- Waiting for players.
- Match starting.
- Active player's turn.
- Waiting for the next player.
- Valid word submitted.
- Invalid word submitted.
- Repeated word.
- Countdown approaching zero.
- Player protected by a shield.
- Timer freeze.
- Reversed turn order.
- Cursed letter.
- Minimum word length requirement.
- Fog effect.
- Amputation effect.
- Player eliminated.
- Player disconnected.
- Player reconnecting.
- Match finished.
- Victory and final ranking.

Do not design only the ideal gameplay state.

Every state must have clear visual feedback without overwhelming the player.

## 9. Responsive design

WCB must work exceptionally well on desktop and mobile browsers.

Desktop:
- Make good use of horizontal space.
- Keep the gameplay area visually dominant.
- Avoid excessive empty panels.
- Ensure the interface remains balanced on wide displays.

Mobile:
- Prioritize the current word, timer and input.
- Keep essential player information accessible.
- Avoid horizontal scrolling.
- Make interactions comfortable for touch.
- Reorganize elements rather than merely reducing their dimensions.

The experience must remain consistent across screen sizes.

## 10. Technical and implementation freedom

You have creative freedom to choose the appropriate UI libraries, animation libraries, component libraries and supporting tools.

You are not restricted to a specific component library.

However:
- Respect the existing project architecture.
- Prefer reusable and maintainable components.
- Avoid unnecessary dependencies.
- Keep animations performant.
- Maintain accessibility.
- Keep the interface responsive.
- Do not introduce libraries without a clear benefit.

Use the existing project stack and conventions wherever possible.

## 11. Code conventions

These rules are mandatory:

- No emoji in source code.
- No em dash characters in source code, comments or documentation.
- Do not use Lucide React or lucide-react.
- Use Papicons for icons.
- Keep component names, variables and functions meaningful.
- Avoid unnecessary abstractions.
- Maintain consistent formatting.
- Keep styles organized and reusable.
- Avoid duplicated styling definitions.
- Do not introduce arbitrary colors throughout individual components.
- Centralize design tokens and shared visual rules.

## 12. Creative freedom

Do not interpret this document as a rigid wireframe.

You are encouraged to explore original ideas, experiment with layouts, introduce thoughtful interactions and propose better visual solutions.

You may redesign the arrangement of elements if it improves usability and visual quality.

You may choose a different color palette if it creates a stronger identity.

You may use any suitable library, provided the result remains coherent and technically sound.

The provided reference is only an initial direction. Do not reproduce its weaknesses or copy its layout blindly.

Think like a product designer, not someone assembling a collection of UI components.

## 13. Quality expectations

Before considering the interface complete, verify that:

- The gameplay is immediately understandable.
- The current turn is unmistakable.
- The timer is easy to read.
- The word input is comfortable to use.
- The interface has a recognizable visual identity.
- No unnecessary visual elements compete for attention.
- The desktop and mobile layouts feel intentionally designed.
- Animations improve the experience rather than interrupt it.
- All gameplay states are represented.
- The final result does not look like a generic AI-generated dashboard.

**Final principle:**

Create an interface that is simple enough to feel effortless, distinctive enough to be remembered, and polished enough to feel like a finished product.

Do not confuse minimalism with emptiness or creativity with decoration. Every design decision must earn its place.