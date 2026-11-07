# Invitation Maker

A private admin site for building Arabic, English or bilingual event invitations.
Each invitation becomes its own page at `/i/<link-name>`.

## Run it

```
npm run build
npm start
```

Open http://localhost:3000. Admin sign in is at /login with `ADMIN_EMAIL` and `ADMIN_PASSWORD` from `.env.local`. After the first sign in the account lives in `data/admin.json`; change it under Account, or reset it with `npm run reset-admin -- "new password"`.

## Where things live

- `lib/catalog.ts`: every option (events, palettes, fonts, styles, sections, labels). Add an entry to add an option.
- `components/invitation/`: the guest page. `Ornaments.tsx` holds the SVG artwork.
- `components/admin/Editor.tsx`: the builder.
- `lib/store.ts`: saves to the local `data/` folder. Replace this file to move to an online database.

## Decor and templates

Decor art lives in `components/invitation/Decor.tsx` and is listed in `DECORS` in `lib/catalog.ts`. One-click looks are in `TEMPLATES`. The same art appears on the guest page, in the editor and in "Save as photo" (Share panel).

Fine art flowers are in `public/art` and real materials in `public/textures`. Sources and licenses are listed in `public/art/CREDITS.md`.

## Guests and replies

- Turn on the RSVP section in the editor. New invitations include it. Set a last day to reply, and choose if the shared link can reply.
- Open the guest list from the dashboard card (Guests) or from Share in the editor. Add guests one by one or paste a list: name, phone, seats, group.
- Each guest gets a personal link at `/g/<invitation id>/<token>`. It shows their name, limits the seats, and keeps working if the invitation link name changes.
- Send links with the WhatsApp button, copy them, or download a QR code. Export the list as a CSV file for Excel.
- Guest lists live in `data/guests/`, one file per invitation, and are deleted with the invitation. `lib/guests.ts` is the file to replace with database calls.

## What guests get

- **Fonts from this site**: guest pages do not call Google. The first time an invitation is published (or opened), `lib/fontCache.ts` fetches each font it uses once, keeps the files in `data/cache/fonts` and serves them from `/fonts/<file>`, cached for a year. The font rules are written into the page and the main language's fonts are preloaded, so the names show in their own font from the start. The editor still loads fonts from Google.
- **Link preview**: opening Share on a published invitation makes the picture that WhatsApp, Messages and Facebook show with the link: the main screen in the guests' first language, 1200 x 630. It is only made again after the design or wording changed. It lives in `data/previews` and is served at `/og/<invitation id>`; until one exists a plain card with the names and colours stands in.
- **Less motion**: when a guest's phone is set to reduce motion, the opening, effects, moving flowers and scroll animations are switched off and every section simply shows.

## PDF

Under Share in the editor: a card as an A5 page for printing, or the whole invitation on one long page without the map and reply form.

## Options

Every style choice lives in `lib/options.ts` (palettes, fonts, openings, effects, scroll animations, section looks, backgrounds, dates, dividers, titles, buttons, monograms, frames, foils, art colour and motion). Each id needs a matching class in `components/invitation/options.css`. Sections are listed in `BLOCKS` and grouped for the Add menu in `BLOCK_GROUPS`, both in `lib/catalog.ts`. Each section can have its own look, animation, padding and text size.

Pictures and PDFs are taken with animations at their end state (the `no-anim` class), so nothing is caught half-visible.

## Free editing

- **Arrange** (left bar): click anything on the page (names, the "&", headline, date, monogram, each corner of the art, section titles) and drag it. Drag the square corner to resize and the round arrow to turn (hold Shift for 15° steps), or use the turn buttons in the small toolbar. The outline turns with the element. Double-click any text (names, the invitation line, the line under the names, section titles, added text) to type on the page; its settings open on the left. Enter finishes, Shift+Enter adds a line, Escape cancels. Arrow keys move it a little (Shift for more), Delete hides it, Escape lets go. "Back to its place" undoes the move. Undo in the top bar works for all of it.
- **Elements**: add text, engraved ornaments, fine-art flowers, lines and frames, or your own photo or PNG. They land in the middle of what is on screen, or in the part of the page you choose. Each one can be dragged, resized, turned, flipped, layered (Ctrl+D duplicates, `[` and `]` change the order), locked, put behind the text and coloured: metallic foils, any colour, two-colour gradients, or the page colours.
- **Several at once**: Shift+click adds to the selection. Drag any of them to move all; line them up (left, centre, right, top, middle, bottom) or give them equal space from the small toolbar. Ctrl+G groups them so one click picks the whole group, Ctrl+Shift+G ungroups. Ctrl+C and Ctrl+V copy and paste elements; Ctrl+Alt+C and Ctrl+Alt+V copy a look (colour, font, size) onto others.
- **Guides**: while dragging, the element snaps to the page middle, the section middle and the edges and middles of other elements, and a purple line shows what it snapped to. Hold Alt to drag freely. The position and size show in the toolbar while you drag.
- **Underneath**: Alt+click picks what is under the selected element, one level deeper each click.
- **Layers list** (Arrange, with nothing selected): every added element by section, top first. Drag rows to reorder, the pencil renames, the eye hides, the lock locks. The parts of the page (names, art corners, titles) can be hidden there too. Press `?` for all shortcuts.
- **Typing in sections**: double-click a schedule line, venue name, FAQ, story text, dress code and other section text to type it on the page; the section opens on the left.
- **Arabic page on its own**: "Arrange the Arabic page separately" keeps a second set of positions for the Arabic page (`design.movesAr`, and `ar` on each element). The art corners stay shared.
- **On a phone**: the invitation fills the screen and the tools sit in a bar at the bottom. Panels open as a sheet over the lower half (tap its handle to make it taller), so the page stays visible. A tap selects (a swipe still scrolls), dragging a selected element moves it, and the handles are finger sized. The small toolbar's sliders button opens the settings and scrolls the element into view.
- Positions are stored relative to the page width (`design.moves` and `design.layers`), so the guest page, the photo and the PDF match on every screen.
- Code: `lib/canvas.ts` (paints, shapes, text presets), `components/invitation/Layers.tsx` (drawing), `components/admin/Arrange.tsx` (dragging and handles). The save route checks every value.
- Ornaments are public-domain engravings from Wikimedia Commons, kept as masks in `public/orn` so they can take any colour. They are listed in `lib/ornaments.ts`; sources are in `public/orn/CREDITS.md`.
