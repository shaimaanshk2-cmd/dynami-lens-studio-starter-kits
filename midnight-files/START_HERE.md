# MIDNIGHT FILES — DYNAMI
## Lens Studio 5.26 starter kit

A fictional, non-graphic horror detective quiz. Ten cases, three clue questions per case, a final accusation and four original MP3 sound effects. Players can opt to cast three Snapchat friends as ACTORS playing fictional roles, or choose completely fictional characters. The culprit is always a fictional role, never an allegation about a real person. The display names are only read in memory when the player chooses the friends option; they are not logged, sent out or persisted. No external network modules, leaderboard or data storage.

This ZIP contains assets and a JavaScript component, not a complete .lsproj project. Make a NEW blank project and keep Tiny Trouble / 2027 Spoilers unchanged.

### 1. Import
Extract ZIP. Drag the 4 PNGs from Assets and the 4 MP3s from Audio into Asset Browser. Import Scripts/MidnightFiles.js. The tests and cases.json are reference files; do not import them into Lens Studio.

### 2. Add the visuals
In Scene Hierarchy + > Screen Image. Add two objects named Title and Dossier. Ensure both are siblings inside a single Full Frame Region under the Orthographic Camera. No Head Binding needed; this Lens uses screen-fixed UI.

Set Image > Texture:
- Title: title_logo
- Dossier: dossier_choices

Use separate flat/unlit image materials, white tint, normal blend, depth disabled. Title: Fit; Dossier: Stretch (or equivalent filling mode; verify alignment in preview). In Screen Transform > Advanced, set offsets to 0, pivot 0,0, scale 1,1,1. Anchors:
| Object | Left | Right | Bottom | Top |
| --- | ---: | ---: | ---: | ---: |
| Title | -0.64 | 0.64 | 0.81 | 0.96 |
| Dossier | -0.87 | 0.87 | -0.56 | -0.02 |

This puts the dossier in the lower-middle of the selfie view, above the capture carousel. On very close selfies it may cover the chin; step back slightly or adjust the dossier anchors. Check on a paired phone, since editor and device geometry differ.

### 3. Add six child Screen Text objects
Create Screen Text objects and drag onto Dossier in Scene Hierarchy so all six are indented beneath Dossier, NOT siblings. If a new Full Frame Region was created, delete it only once empty.
Use white/cream color (#F4E5D2), center horizontal and vertical alignment, Size To Fit enabled, Rich Text disabled, font Gabarito Medium or other readable medium weight font. No font assets bundled. Make sure the text renders above the Dossier image (scene order or render order).

Set ALL offsets to 0. In Advanced mode set these anchors RELATIVE TO DOSSIER:
| Object | Left | Right | Bottom | Top |
| --- | ---: | ---: | ---: | ---: |
| StageText | -0.90 | 0.90 | 0.74 | 0.90 |
| ClueText | -0.88 | 0.88 | 0.25 | 0.69 |
| QuestionText | -0.88 | 0.88 | 0.02 | 0.21 |
| AnswerA | -0.93 | 0.93 | -0.24 | -0.03 |
| AnswerB | -0.93 | 0.93 | -0.49 | -0.28 |
| AnswerC | -0.93 | 0.93 | -0.74 | -0.53 |

For best readability, use the same color for all text; StageText can be pale coral (#F0B3A4). Set each object's sample text to its name to ensure visible placement. For the answer labels: the entire text rectangle is the hitbox; don't shrink its bounds to the text glyphs. The script provides automatic line breaks and fills all dynamic content. Dossier switches between single-button and three-button textures.

Hierarchy:
Orthographic Camera
  Full Frame Region
    Title
    Dossier (Image + MidnightFiles script)
      StageText
      ClueText
      QuestionText
      AnswerA
      AnswerB
      AnswerC

### 4. Connect script
Drag MidnightFiles.js from Asset Browser onto Dossier. Select Dossier in Scene Hierarchy, find actual script instance inputs at bottom of Inspector, NOT Default Input Values.
| Input | Assign |
| --- | --- |
| Stage Text | StageText |
| Clue Text | ClueText |
| Question Text | QuestionText |
| Answer A | AnswerA |
| Answer B | AnswerB |
| Answer C | AnswerC |
| Choice Panel | dossier_choices PNG |
| Single Panel | dossier_single PNG |
| Open Sound | open MP3 |
| Clue Sound | clue MP3 |
| Correct Sound | correct MP3 |
| Wrong Sound | wrong MP3 |
| Enable Sound | checked |
| Sound Volume | 0.62 |

Audio component is automatically created or reused on Dossier. No Player input necessary. If the device has audio issues, disable Enable Sound and test game independently. Use unmuted preview. Check the captured Snap's audio before publishing. Sound triggers on stage changes; no looping music.

### 5. Play and test
Save Ctrl+S and reset preview. Logger should show [Midnight Files] Ready.
- Tap an actual menu button (not anywhere).
- Play with Friends calls Snap's UserContextSystem.getAllFriends, reads available display names and picks three different names as ACTORS in fictional roles. No friend data is written to disk or sent to an external service. If unavailable, slow, or fewer than 3 distinct display names, the game uses fictional names instead. It does not retrieve one-way followers.
- Desktop preview may not have real friend data. Test the friends option in paired Snapchat phone preview. Availability varies per runtime/account, and the official SDK documents privacy restrictions on combining friend data and network modules. Do not add network modules.
- Fictional cast works without friends. Tap Open Case, answer each clue and tap Next Clue, then accuse the fictional role. Final culprit and result explain the logic. Maximum 500 points (100 per clue + 200 for correct accusation).
- Next Case returns to cast selection and picks a new random case, without repeats until all ten are played.
- Use no time limit so text can be read and recorded. Duration varies by reader.
- If taps fail, check that the six text components are under Dossier, their hitboxes are the listed size, and script inputs are assigned to components. Confirm the logger.
- If text is too small, adjust Dossier size but keep the panel above Snapchat controls. Preview on several aspect ratios.

### 6. Publish
Set Lens name Midnight Files and use Assets/lens_icon.png. Capture gameplay as the preview. Ensure the permanent fiction disclaimer remains visible in recordings. Avoid labeling actual friends as criminals: the script displays 'Played by' and reveals fictional role only. Publish as a regular public Lens unless it satisfies current Game Lens submission requirements. Review acceptance is not guaranteed.

Suggested tags: Mystery, Detective, Horror, Puzzle, Quiz, Friends, AR Game, Interactive.

### Developer verification
- 10 cases, 30 clue questions, 10 accusations and 500-point score, no repeats, friend data available/missing/late, wrong answer, audio triggers: automated mock tests passed. Run node Tests/test_game.js.
- Actual Lens Studio/Snapchat runtime not available to test in this environment. Friend name availability, UI geometry and audio on device still need validation.
- Official docs:
https://developers.snap.com/lens-studio/api/lens-scripting/classes/Built-In.UserContextSystem.html
https://developers.snap.com/lens-studio/api/lens-scripting/classes/Built-In.SnapchatUser.html
https://developers.snap.com/lens-studio/api/lens-scripting/documents/Privacy_Restrictions
https://developers.snap.com/lens-studio/api/lens-scripting/classes/Built-In.TouchStartEvent
https://developers.snap.com/lens-studio/api/lens-scripting/classes/Built-In.ScreenTransform
https://developers.snap.com/lens-studio/api/lens-scripting/classes/Built-In.AudioComponent.html
