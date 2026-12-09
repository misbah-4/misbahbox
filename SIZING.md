## Sizing
- Figma frame: 1512 desktop
- Density: compact, after caverzasio.ch (chosen 2026-12-09). Headings about 0.75x the Figma sizes, reading text about 0.8x.
- Scale: type tokens and `--spacing-page` in `src/index.css` (`@theme`), reached around 1440.
- Spacing: from 768px up, `--spacing` is 0.2rem (0.8x Tailwind's 4px step), so every spacing-scale class (`mt-44`, `max-w-161`) is denser. Phones keep 4px.
- Stay in px on purpose: page cap `max-w-[1512px]`, Selected Works card width (541px, keeps the peeking row), contents of `ScaledStage` compositions (home hero, Profile event cards).
- Phones (under 768px) keep their own sizes: 16 reading, 20 leads, 24 and 28 statements.
- Confirmed large: closing "Let's make it worth it" / email at 40px; Profile intro statement at 22.4px, part of the intro composition (designer, 2026-12-09).
- Atelier: left as is, a full-height gallery that scales with the window height (designer, 2026-12-09).
