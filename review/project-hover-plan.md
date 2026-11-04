# Project hover previews

Status: implemented locally. SummitSphere uses its search screenshot and a labeled route diagram. Duet and Oracle Bot use workflow diagrams.

Reference: [Pixelwrld](https://pixelwrld.co/). On Portal, a compact icon and label turn into a sharp, in-place preview. Two tilted product views rise above the icon. The title, short description, and action appear below it as the rest of the page blurs.

## Shared behavior

Give Duet, SummitSphere, Cortex, and Oracle Bot the same preview size, timing, and visual weight. Keep the project grid fixed. Let the artwork rise out of its card without moving its neighbors, and soften the surrounding gallery while one preview is active. Keep the preview open while the pointer crosses into it or its action has focus. Escape, leaving the preview, or tapping outside dismisses it.

On touch, use an explicit Preview control and leave the project link available. Keyboard users can open the same preview, reach the action, and dismiss it. With reduced motion, show the final preview immediately. Keep the existing project names, summaries, and case-study links available without the effect.

## What each preview shows

| Project | Artwork | Copy | Action |
| --- | --- | --- | --- |
| Duet | Two overlapping workflow plates. One shows Antigravity passing evidence to Codex. The other shows the saved checkpoint. Use a real redacted handoff capture if one becomes available. | Antigravity investigates. Codex reviews the evidence. Duet saves the handoff so it can resume. | Explore Duet |
| SummitSphere | The real trek-search screen in front. Capture a real route or weather view for the second layer. Use a labeled route diagram if that screen is unavailable. | Find a Himalayan trek, check the route and weather, and book it. | Explore SummitSphere |
| Cortex | The upstream terminal screenshot and a small diagram of work moving through an agent inbox. | A Rust terminal coding agent. I contributed to agent lifecycle, task routing, and tool discovery. | Explore Cortex |
| Oracle Bot | A course-to-resume workflow diagram. Use a redacted app capture if one becomes available. Show the existing GitHub star count as quiet supporting text. | A desktop utility that opens Oracle Academy courses and resumes from saved progress. | Explore Oracle Bot |

Keep Cortex PR links and counts out of the previews. Use only real screenshots or clearly labeled diagrams. Before shipping, check every card with mouse, keyboard, touch, and reduced motion. Pay particular attention to flicker when moving onto the action and clipping near the viewport edges.
