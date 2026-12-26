# Evidence Board

A shared evidence wall for your Delta Green table. Up to 4 people per case (Handler included) can pin photos, papers and post-its, tie them together with red string, and see each other's changes live from their own phone or laptop.

The app is one file, `index.html`, plus the photos in the `assets` folder: rooms, boards, cut-out post-its (some bent, some with a paperclip, tape or pin), torn and crumpled notebook paper, torn cardboard, the polaroid frame and the cardboard tray. Keep the `assets` folder next to `index.html` when you copy or host it.

## Shared rooms

This copy is already connected to the Firebase project **evidence-board** (`evidence-board-fef83`) on the free Spark plan, so cases sync across everyone's devices. The connection settings are at the top of the script in `index.html`. They're safe to have in a public repo; the database rules control access:

```json
{
  "rules": {
    ".read": false,
    ".write": false,
    "rooms": {
      "$code": {
        ".read": true,
        ".write": true,
        ".validate": "$code.matches(/^[A-Z0-9]{4}$/)"
      }
    }
  }
}
```

To test on one device without touching the shared database, clear the `databaseURL` value and the board switches to practice mode, which only saves on that device.

The site is hosted with GitHub Pages from the `main` branch of this repo.

## How to play

**Opening a case.** The Handler enters a codename, picks a pin color and taps **Open a new case**. They get a 4-character case code.

**Joining.** Agents open the site, enter their codename, type the code and tap **Join case**. The Handler can also tap the case code in the top-left corner to copy an invite link, which fills in the code automatically.

**Seats.** Each case has 4 seats. If someone switches devices, they rejoin with the same codename to get their seat back. The Handler can remove an agent from **Case settings** to free up a seat.

**The 3D room.** When you open or join a case you walk into a 3D room: walls, floor and ceiling textured from the room you picked, furnished to match it (a dark office with a desk lamp, typewriter and filing cabinet; a cabin with a wood stove and lantern; a study with bookshelves, an armchair and a floor lamp; a workshop with a workbench and pegboard; a factory with pipes and fluorescent tubes; a bright white-brick studio; a garage with a tool chest and tyres; a den; an archive full of filing cabinets and case boxes; a precinct office with caged lamps and evidence boxes; and a candle-dark attic for the tabletop). Your board hangs on the wall showing your real notes, papers, string and marker. Drag to look around (WASD or the arrow keys walk on a computer; **Case settings → Mouse look** lets you invert left/right or up/down), and pinch or scroll to zoom. **Click or tap the board** and you walk up to it and switch to the board view to work on it. Tap **Free roam** (bottom right, by the + and −) to back out of the board and walk around the room; in the room the same button says **Board** and takes you back in. The 3D room is drawn with three.js (`room3d.js`), and the room textures are in `assets` (`t-*.webp`). On computers the room also gets ambient-occlusion contact shadows, a soft glow around lights, film grain and a vignette, plus real shadows from the main bulb. Phones get lighter settings; if a device can't do 3D, you go straight to the board.

**Real furniture.** On computers the rooms use real 3D models for the furniture and props (desks, chairs, armchair, bookshelf, clamp lamp, barrel stove, lantern, crates, barrels, steel shelving, tool chest and cart, bench vise, tyres, plant, magnifying glass, cardboard boxes, hanging lamps, fluorescent lights, wall clock, notepads). They're CC0 models from [Poly Haven](https://polyhaven.com), packed as `.glb` files in `assets/models`. Walls, floors and ceilings use real tileable CC0 materials from Poly Haven too (plaster, wood panelling, planks, parquet, brick, concrete, linoleum, corrugated iron), with normal and roughness maps for depth on computers; they're in `assets/pbr`. Phones use simpler shapes to save memory and data.

**Your team in the room.** Everyone in the same case shows up in the 3D room as a detective in a trench coat and fedora in their pin colour, with their codename floating above. You see where they're standing and which way they're looking. Anyone working in the board view stands in front of the board.

**Saving.** The board saves automatically. Next session, enter the same code and everything is where you left it.

### On the board

The tray at the bottom has five tools.

- **Photo** pins a picture from your phone or computer. Pick a style: **Polaroid**, **Mugshot** (with a booking placard), or **Surveillance** (black-and-white camera still with a timestamp).
- **Paper** pins **note paper** (a torn, crumpled or hole-punched notebook page with an optional Classified, Top secret, or Eyes only stamp), **cardboard** (a torn piece of box with marker writing), a **map** (a folded street map with a place name and notes in the corner), a **case card** (a question with notes, one per line), or a **newspaper clipping** (headline and article in columns).
- **Post-it** pins a quick handwritten note in yellow, pink, blue, green, purple, cream or white. Yellow ones sometimes come with a paperclip, tape or a pushpin.
- **String** ties items together with red string. Tap one item, then the item to tie it to, and keep going until you tap **Done**. Pick red, black, yellow or blue string to color-code leads.
- **Your agent.** Tap **Create your agent** in the lobby (or **Case settings → Your agent** in a case) to open the character creator. Pick a faction (Feds, CIA or Military), then build your agent piece by piece with a turning 3D preview (drag to spin, or switch to the face view):
  - **Uniform:** each faction has its own uniforms (FBI suit, SWAT, raid jacket, tactical hoodie; business suit, trench coat, covert ops, streetwear; OCP, woodland, desert, Multicam, MARPAT, ghillie suit, tank crew, flight suit, dress uniform and more), a colour for plain uniforms, pants and boots.
  - **Gear:** ballistic vest, badge vest, SWAT heavy vest, plate carrier, low-profile carrier, IOTV or chest rig in your choice of colour; utility belt, shoulder or drop-leg holster, radio harness, ammo and medical pouches, flashlight, belt badge, knee pads; backpacks; gloves; watch.
  - **Head:** fedora, baseball cap (with FBI, CIA or unit text), beanie, boonie, patrol cap, beret, FAST, ACH or pilot helmet with night vision, camera or light; sunglasses, aviators, goggles, disguise glasses; earpiece or headset; balaclava; shemagh, neck gaiter or scarf.
  - **Face:** skin tone, eye colour, hair style and colour, facial hair, face paint, scar, freckles.
  - **Patches:** chest, back and shoulder patches (FBI, SWAT, HRT, DEA, US MARSHALS…; CIA, SPECIAL ACTIVITIES CENTER, UNDERCOVER…; US ARMY, USMC, RANGERS, AIRBORNE…), a US flag in full colour or subdued, and a name tape with your codename.
  - **ID:** rank, unit and callsign, shown on your name tag in the 3D room.
  **Graphics:** switch between **Realistic**, **Athletic** (a sculpted human body model, `assets/agent/man.fbx`, with the uniform painted on and the gear fitted over it; faces use the model's own face, so facial hair, face paint, scars and freckles only show in the other styles) and **Blocky** (the same toy figures as Whylo's Casino: rounded plastic blocks, glossy eyes, eyebrows and a smile, chunky hair pieces, elbowed arms and toy hands, with the outfit printed on the front) at the top of the creator or in **Case settings → Agent graphics**. It's just for you: it changes how everyone's agents look on your screen.
  **Randomize** rolls a whole new look. Your tie, fedora band or beret takes your pin colour. The agent figures are built in `agent3d.js`.
- **A living room.** Other agents walk around the 3D room with their legs and arms swinging, breathe while they stand, turn to look at you when you're close (and glance around otherwise), and the blocky ones blink. You hear your own footsteps and the other agents' (left or right, nearer or farther), and the dice rattling in the tray. The sound effects are made live in the browser (`ambience.js`), no sound files. Turn them off in **Case settings → Room sounds**.
- **Pin things to the walls.** In the 3D room, click (or tap) any bare spot on a wall to pin a new photo, paper or post-it right there, or to take an item off the board and hang it on that spot. Click something on a wall to edit it, move it to another spot, put it back on the board, or remove it. Wall items are shared with the whole case like everything on the board; things on the wall behind the board also show in the board view, with their strings; the other three walls only show in the 3D room.
- **Dice** opens the dice tray: roll d100 (percentile), d20, d12, d10, d8, d6 or d4, add a label ("SAN check") and, for d100, your skill %. Everyone in the case sees the roll pop up, and in the 3D room the dice tumble into the felt tray on the desk (you can also click the tray to roll). Delta Green rules: at or under your skill succeeds; 01, or a matching pair (11, 22…) at or under it, is a critical; 100, or a matching pair over it, is a fumble. The last rolls are listed in the tray.
- **Marker** lets you draw on the board with your finger or mouse (circle a suspect, draw arrows), or tap **Type** to write words instead: tap where they go, type, pick a size, and they appear in thick marker lettering. Finished lines get a felt-tip look. Choose red or black, use **Undo** for your last mark, and tap **Done** to go back to moving things.

Moving around:

- **Drag** anything to move it. Whatever you pick up comes to the front. Things can hang partly off the edge of the board, like a real one. Drag further and they're pinned to the **wall** around the board; drag them back to put them on the board again. Zoom out to see more wall.
- **Tap** an item for Edit, Tie string, or Remove. Double-tap to edit straight away.
- **Tap a string** to cut it, or **tap a marker line or marker words** to erase them.
- **Drag the empty wall** to pan, and pinch (phone) or use the mouse wheel (computer) to zoom out and see the whole room. **Board** glides in until the board fills the screen. **Fit** zooms to your items; tap it again for the whole board with the room around it.

### Flat or 3D

Tap **3D** at the top of the screen (or pick it in **Case settings → View**) to switch the room into 3D. The room photo becomes the back wall with a floor, ceiling and side walls around it, and the board itself becomes a thick panel standing off the wall on a frame, casting a shadow behind it. Pan toward an edge and you'll see the board's sides. Items lift toward you when you pick them up. Tap it again to go back to flat. It's a personal setting, so each agent can choose their own, and flat is lighter on older phones.

### On a phone

The board is built to stay light on phones, especially iPhones: items aren't given their own graphics layers, shadows are baked into the images, and the board is drawn straight to the screen at whatever zoom you're at. 3D view is only offered on computers, because it needs more graphics memory than phones and tablets allow.


- **One finger** drags items around. **Two fingers** move the board and pinch to zoom. **Fit** brings everything back into view.
- In Marker mode, one finger draws and two fingers still move the board.
- **Case settings → Share invite link** opens your phone's share sheet, so you can send the case straight to a group chat.
- **Case settings → Keep screen awake** stops your phone from dimming during the session (works in current Chrome and Safari).

### Redacting

To redact words on a paper or post-it, select them in the text box and tap **Redact selection**. They show up as black bars on the board. To undo, delete the `[[ ]]` around them.

Redaction is for atmosphere. The original words are still saved behind the scenes, so don't use it to hide real secrets from someone who knows how to dig through a web page.

### Handler controls

In **Case settings**, the Handler sets the scene for everyone: the **room** (a dark office with a desk lamp, rotary phone and typewriter on the desk under the board, the den, archive, precinct or tabletop, where the board sits right where it is in the photo, or a cabin, study, workshop, factory, white brick room or garage, each a real photo) and the **board** (plywood in a dark wooden frame, cork in a pine frame, cork in a metal frame, a whiteboard, or pinning straight to the wall). The Handler also picks whether the board stands on a wooden **easel** or is **hung on the wall** from a wire and nail. In the dark office the board always hangs on the wall above the desk. **Lighting** can be a moody **desk lamp** (warm light from the lower left, dark corners) or **lights on**. New cases start in the cabin with the plywood board on an easel, lit by the desk lamp. The Handler can also remove agents and clear the whole board (items, strings and marker lines). Anyone can turn pin sounds on or off for themselves.

## Other tools

Two more pages share the same Firebase rooms, so everyone with the same 4-character room code sees the same thing live. An evidence board case code works there too.

- **Operation Selector** (`operation-selector.html`): two Agents take turns claiming 5 of 24 sealed operations each.
- **Operational Toll Dossier** (`after-action-dossier.html`): pick one card in each of three acts to build the after-action record and its penalties.

Open a page, then type a room code or tap **Start a new room**. Tap **Invite** in the bottom-left corner to copy a link that joins the same room.

