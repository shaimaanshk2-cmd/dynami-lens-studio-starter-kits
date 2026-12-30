# DYNAMI Lens Studio Starter Kits

A collection of five independent beginner-oriented Snapchat Lens Studio import kits. These are source scripts, visual assets and setup guides, not complete Lens Studio project files.

| Kit | What it demonstrates | Start here |
| --- | --- | --- |
| 2027 Spoilers | Tap-driven monthly prediction roulette | [Setup](2027-spoilers/START_HERE.txt) |
| Tiny Trouble | Head-tracked character and gesture-driven mini-game | [Setup](tiny-trouble/START_HERE.md) |
| Midnight Files | Fictional mystery quiz with optional Snapchat friend casting | [Setup](midnight-files/START_HERE.md) |
| Dust & Draw | Western timing arcade game with cinematic intro and speedrun scoring | [Setup](dust-and-draw/START_HERE.txt) |
| Soft Glow | Four gentle color presets and a tap-to-switch script | [Setup](soft-glow/START_HERE.txt) |

## Getting started

Install Lens Studio from Snap, open a blank project and follow the relevant kit's guide. Import only the files indicated by the guide. Assign components manually in the Inspector, then test on an actual phone before publishing. Snap services and components are not included.

## Release status

This is a public-release **draft** awaiting owner approval of licensing and asset rights. No repository has been published yet. The original audio files are excluded pending redistribution-rights confirmation; leave optional audio inputs unassigned or supply audio you have permission to redistribute. Older guides may mention the excluded audio files. The bundled third-party fonts retain their individual SIL Open Font License texts.

## Tests

Five included Node.js mock-based test suites passed during packaging. Run them from the repository root:

```sh
for test in */Tests/test*.js; do (cd "$(dirname "$test")" && node "$(basename "$test")"); done
```

These simulations do not replace Lens Studio runtime or device tests.

## Licensing and contributions

Proposed license for original code: MIT, subject to owner approval. Art and other assets need a separate explicit license or confirmation of redistribution rights before the public release. Third-party materials remain under their own licenses. No contributor count, download count or project adoption is claimed.

This independent community project is not affiliated with or endorsed by Snap Inc. Snapchat and Lens Studio are trademarks of their respective owners.
