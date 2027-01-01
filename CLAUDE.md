# Rules for working on this site

Read `README.md` for the map and the commands. Work on a branch, look at its preview, then merge to `main`, which is live.

## Content
- Facts about projects (dates, sizes, materials, places) come from the studio. Never add or change one from a guess.
- Never write on the page how the site is made, and never use the words of a brief ("elite", "premium") as copy.
- Photographs carry nothing on top of them: no tint, label or mark. Words go beside or under.
- Videos play inside the site in Facebook's own player. Only one Facebook refuses to embed opens the post.

## Look
- One identity: near-black, white, one red, Inter in light and semibold, 1 px lines. Red behind white text is `--red-fill`.
- Status bar colour is the brand red, never near-black in light mode (the phone's clock is black there).
- On a phone a list is an overview: picture and name. Details are one tap away.

- "Transcending" and the signature in the footer credit: the signature is a drawing (`src/pages/signature.html`, written by `brand/client-signature.py` in the begamal repository), never a font.

## Motion and scroll
- `scroll.js` is the only listener of the scroll and the only one that measures the page. Everything else subscribes with `onScroll` and gets ready numbers. Never read `getBoundingClientRect`, `scrollHeight` or `offsetTop` while the page is moving.
- The camera's walk round the building is tied to the chapters (`data-chapter`) and to the menu order (`WALKS` in `scene.js`). A new section gets a `data-chapter` name; the progress line and the camera follow by themselves.
- Move with `transform` and `opacity` only.

Known causes of freezing, each one measured here. Do not bring them back:
- Live blur (`backdrop-filter`) on a fixed or scrolling piece: repainted on every frame.
- A blurred `box-shadow` on a fixed piece that appears during a scroll: 450 ms freeze in Safari's engine at the first swipe.
- Changing the size of the 3D canvas when a phone hides its address bar: clears it and redraws it mid-swipe. It is `100lvh` tall and only a real change of size touches it.

## Addresses
- A project or a video opens as its own step in the history. Back closes it and leaves the page where it was; Back from a page returns to the same place. Try both after any change to `router.js`.
- Every address is also a real file, so a shared link opens on its own. Never delete `/sw.js`: installed phones look for it.
