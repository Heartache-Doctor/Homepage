# Jin Song’s personal website

## Identity and content

- Use **Jin Song** as the public display name, with this spelling and order, in mockups, page titles, headings, greetings and metadata. The C14 sample identity is obsolete.
- Keep all visitor-facing content in English, including controls, captions, accessibility labels and time- or weather-dependent messages. The browser locale should never change the site language.
- Jin is an AI student interested in human–AI interaction. Use confirmed information for academic content. Keep facts consistent with the root `CV.pdf`, without copying its entries. Show Jin any new or changed copy for approval before adding it. Keep the profile, research and CV directly accessible without interacting with the illustration.

## Collaboration

- Codex leads the UI, art direction, layout, illustration and interaction design. Claude Code leads implementation and integration. Follow Jin’s task-specific assignments and preserve the other contributor’s work.
- Before starting a new page design, use the `grilling` skill (Grill Me) to clarify open decisions and confirm the brief with Jin. Reuse approved decisions. When a visual choice needs comparison, show concrete examples.
- Read [README.md](README.md) for the file map, preview commands and multi-page planning notes. The current version is a single page. Confirm the page structure and how music should behave across navigation before implementing multiple pages.

## Approved C14 design

- Preserve the warm, quietly solitary mood of the illustrated train. Use amber window light, deep blue shadows, subtle grain and a flat print aesthetic. Keep the long-haired passenger with glasses and the hand illustration visually consistent.
- Give academic content a clear reading order and direct navigation. Let the visual mood stand on its own without turning it into a research narrative.
- Keep the portrait greeting optional. Every exchange starts with “Hey, I’m Jin Song.” A second click, tap or keyboard activation before the greeting fades shows the research introduction on the first exchange of the visit and a time- and weather-specific remark on later exchanges. Once the greeting starts fading, the next click starts a new greeting. Preserve the glance and nod. Keep essential information available outside the interaction.
- Use the visitor’s system time zone. Choose rain, snow, overcast or clear skies at random on load without requesting location. Preserve manual controls and reduced-motion support.
- Preserve the approved piano arrangements and matching beat maps. Play *It Must Be Love* from 06:00 to 18:00 and *Soirée* overnight. Start with the earbud in, attempt autoplay and use the first eligible gesture if sound is blocked. Keep playback, the earbud gesture and beat-synced movement coordinated. Pause scene and pause music remain independent.

## Project workflow

- Work from this project root. Keep source code, assets, prototypes, generated files and build outputs in the project.
- Edit `src/` and `assets/`. Run `npm start` for a local preview and `npm run build` to regenerate the portable root `index.html`. Direct edits to the generated page will be overwritten.
- During design iterations, test only what changed in that iteration. Use focused browser checks or a matching test filter. Report exactly what you checked.

