# Design review

Open the concept page with `?direction=editorial`, `?direction=exhibit`, or `?direction=notebook`. Each composition adapts to a phone.

| Direction | Originality and clarity | Project presentation | Mobile and accessibility | Performance and feasibility |
| --- | --- | --- | --- | --- |
| Editorial | Oversize serif and an article-led narrative. Strong opening but slow to reveal the project index. | Gives the Cortex screenshot space and foregrounds the written argument. | Simple linear flow, though the long headline takes most of the first screen. | One image and CSS. Low implementation cost. |
| Exhibit | One featured artifact beside the introduction, followed by a compact project index. | Makes the actual Cortex interface and the sequence of engineering choices visible early. | The layout stacks, the stages are buttons, and the text is available without JavaScript. | One above-fold image and a small script. Fits the existing host. |
| Field notebook | An index rail and numbered records frame the portfolio as an engineering log. | Strong fit for evidence and notes on Duet, but makes project discovery feel like documentation. | The desktop rail becomes an index above the work. Dense monospace is less comfortable at narrow widths. | Cheap to render and maintain, with care needed for long labels. |

I chose the exhibit because the screenshot earns its place on the first screen and the case study can tie each step to a real upstream change. Cobalt marks actions and active stages, ink frames real evidence, and a light canvas keeps the longer write-up easy to read. The editorial draft informed the headings. The notebook draft informed the evidence citations.

References: [Ronit](https://roniii.vercel.app/) separates demo and source links, [Brittany Chiang](https://brittanychiang.com/) puts project context next to the project link, and [Josh Comeau](https://www.joshwcomeau.com/) pairs interaction with written explanation. The exhibit applies those decisions to Cortex's runtime rather than borrowing a page layout.

Useful missing evidence includes a shareable capture of a Duet handoff, an end-to-end Oracle Bot run on Windows, and any verified SummitSphere usage or reliability figures. The Cortex screenshot comes from the [upstream repository](https://github.com/x1-xh/cortex/blob/main/assets/cortex-tui.png) and shows the terminal interface. The portfolio diagram explains selected merged changes.

## Concepts

| Direction | Desktop | Mobile |
| --- | --- | --- |
| Editorial engineering portfolio | [1440 px](previews/editorial-1440.png) | [390 px](previews/editorial-390.png) |
| Interactive project exhibit | [1440 px](previews/exhibit-1440.png) | [390 px](previews/exhibit-390.png) |
| Technical field notebook | [1440 px](previews/notebook-1440.png) | [390 px](previews/notebook-390.png) |
