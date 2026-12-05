# Navbar Game-Menu Hover Design

## Intent

Make public navbar links feel like selectable game-menu items. Hover and keyboard focus show a rectangular coral outline with a restrained near-black offset shadow.

## Scope

- Update public navbar link styling in `components/layout/Navbar.tsx`.
- Reuse existing CSS pseudo-element pattern.
- Apply same interaction to desktop and mobile navigation links.
- Preserve link dimensions and prevent layout shift.
- Keep square corners and existing typography.

## Interaction

Idle links remain text-only. Hover or keyboard focus reveals a rectangle around the link. Outline animates from center outward. Shadow appears with the outline. Active press slightly offsets the link toward its shadow.

Reduced-motion users receive the rectangle without animation.

## Non-goals

- No new dependency.
- No navbar layout rewrite.
- No active-route state.
- No changes to Hire Me CTA.
- No change to mobile drawer behavior.

## Implementation call

Use Tailwind pseudo-element utilities already used by `navLinkClasses`, replacing underline behavior with an absolutely positioned `::after` rectangle. Add link padding sufficient for the outline, use `pointer-events-none`, and animate `clip-path` plus opacity. Keep focus-visible styling accessible and explicit.
