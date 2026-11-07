# Design brief

Chaitanya builds AI tooling and software that people can try. Duet leads the reading order because the documented handoff and Linux checks show a decision he made and an outcome a reader can inspect. All four projects use the same card size and case-study template. Cortex has a project source link and a technical description without individual PRs or PR counts.

Evidence includes the SummitSphere search UI, the upstream Cortex terminal, and README-derived workflows for Duet and Oracle Bot. Keep the original project URLs and homepage anchors. Keep the current Word résumé. Use JavaScript for live data and optional interaction, and keep the entire case study accessible in the initial HTML.

Reference decisions: [Brittany Chiang](https://brittanychiang.com/) keeps role and contact easy to find. [Rauno Freiberg](https://rauno.me/) makes project navigation compact. [Josh Comeau](https://www.joshwcomeau.com/) uses interactive examples alongside explanations. The portfolio uses a compact personal introduction, visible evidence, and short walkthroughs with the same reading order on phones.

| Concept | Originality and clarity | Presentation | Mobile and accessibility | Performance and feasibility |
| --- | --- | --- | --- | --- |
| Editorial | Warm serif journal with offset columns and clear reading order | Room for longer project captions | Single-column pages read easily, but readers scroll farther to compare projects | CSS and two images |
| Exhibit | Four equal specimens and a dark, high-contrast working surface | Real screens and labeled diagrams get the same frame | Single column on phones, with direct links and optional filters | Static HTML plus small client-side enhancements |
| Notebook | Index rail, graph paper and annotated records | Puts labels and process steps beside the evidence | Index becomes wrapped shortcuts, and the ruled backdrop adds visual density | Simple templates with no extra asset cost |

The exhibit won because all four projects can sit on equal footing, and visitors can choose by what they see. Duet goes first in reading order. Cues are driven by explicit controls instead of scrolling, so the interaction stays available on keyboards and touch screens without Scroll Craft or video. No image generation was needed for the evidence.

Missing evidence: a shareable Duet handoff capture or redacted run log, an end-to-end Oracle Bot Windows run, and SummitSphere booking verification or usage figures.

## Review files

| Concept | Desktop | Mobile | Prototype |
| --- | --- | --- | --- |
| Editorial | [1440 px](previews/editorial-1440.png) | [390 px](previews/editorial-390.png) | [HTML](concepts/editorial.html) |
| Exhibit | [1440 px](previews/exhibit-1440.png) | [390 px](previews/exhibit-390.png) | [HTML](concepts/exhibit.html) |
| Notebook | [1440 px](previews/notebook-1440.png) | [390 px](previews/notebook-390.png) | [HTML](concepts/notebook.html) |

Case study evidence: [Private Duet README](https://github.com/chaitanya-bhardwaj/codex-antigravity-orchestrator), [SummitSphere source](https://github.com/chaitanya-bhardwaj/SummitSphere), [Cortex source](https://github.com/chaitanya-bhardwaj/cortex), and [Oracle Bot release notes](https://github.com/chaitanya-bhardwaj/oracle-bot). The Cortex screenshot is an upstream project asset. The SummitSphere screenshot is from the public demo. Workflow diagrams are portfolio illustrations of the documented steps.
