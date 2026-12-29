# Raunak Anand’s gallery

Visit [raunakanand.com](https://www.raunakanand.com/) to explore the gallery. The page contains both rooms, their artwork, previews and fonts.

| Key | Room | Collection | Local link |
| --- | --- | --- | --- |
| 1 | Work Experience | Career | http://127.0.0.1:4192/#engineer |
| 2 | Volunteer Experience | Community | http://127.0.0.1:4192/#community |

Select the room name in the header to open the room guide. Scroll or swipe with two fingers to walk. Walk past the fifth exhibit and through the illuminated arch. Scroll backward to retrace your steps, even midway through the passage. Selecting an arch, the room guide or a room number takes you through the doorway automatically. With reduced motion or without WebGL, room navigation is immediate. The arrow keys and buttons step between exhibits, including across rooms. The browser’s Back and Forward buttons revisit rooms.

Drag anywhere to look around. Your viewing angle stays relative to the route as it curves. Select Recenter or press Esc to face forward again. Shift-drag the central sculpture or slide two fingers sideways on it to turn it by hand. Automatic rotation resumes on release, unless reduced motion is enabled.

Hover over an artwork or press and hold it to see the organization’s name. Lift your finger to hide the name. Click or tap a work to see its details. Close the panel to return to the same position and viewing angle. List view shows the current collection.

## Content

The career and community stories draw on the original portfolio and résumé. The Copilot role shows its start date only because the original material lists both Copilot and OpenAI as current. The TEALS entry similarly shows only the start date. The artwork is original and interpretive.

## Development

From the repository root, install the gallery dependencies with `npm ci --prefix gallery`. Run `npm test` to check touch, movement, framing, exhibit data and sculpture geometry. Run `npm start` to build and serve the gallery locally. Set PORT to change the local port. After editing, run `npm run build` and refresh the page.

Vercel runs the tests and builds the static homepage into `gallery/dist`. Only that directory is published. The original résumé, avatar, profile photo and robots.txt are copied from `public/` during the build.

- `src/data.js` holds the collections, text and links.
- `src/main.js` handles input, panels, browser history, room changes and rendering.
- `src/room.js` keeps both scenes ready and renders the connected rooms into a shared view and floor reflection.
- `src/door.js` builds the arch, signs and floor. `src/route.js` aligns both cameras at the threshold and sets the pace for guided walks.
- `src/finishes.js` defines the room lighting, surfaces and reflections.
- `src/sculpture.js` and `src/objects.js` create the rotating chrome blossom and suspended robot.
- `src/art.js` assigns each exhibit its main artwork and companion and draws the labels. The compositions live in `src/studies.js`, `src/prints.js`, `src/landmarks.js` and `src/networks.js`, with shared drawing functions in `src/paper.js`.
- `src/walk.js` and `src/look.js` define movement, viewing angles and gestures.
- `src/template.html` and `src/style.css` define the responsive interface.
- `views/` contains the two room previews. The build embeds the avatar once for both the browser icon and the header.

WebGL 2 provides the full 3D experience. An illustrated fallback supports browsers without WebGL.
