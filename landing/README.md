# indow landing page

A static page (one HTML file, self-hosted Vazirmatn FD fonts, brand SVGs). No build step: serve the folder.

- Preview locally: `cd landing && python3 -m http.server 8090`, then open http://127.0.0.1:8090/
- Contact buttons: set `CONTACT` (telegram / phone / email) at the top of the script in `index.html`;
  a button stays hidden until its value is set.
- Links assume the panel runs on the same domain: `/coach/login`, `/download/`, `/privacy`.
  If the page goes on its own domain, prefix those with the panel's address.

## The monkey guide
A fixed guide in the corner (inline SVG at the end of `<main>`). Each `<section>` has `data-mood` and `data-tip`:
the mood picks the face, arm and extras from `MOODS` in the script (calm, hello, point, yum, focus, wow, wink,
cheer), the tip is what the bubble says while that section is on screen. The bubble steps aside after 9 s; a click
on the monkey brings it back, «بعدی» scrolls to the next section. Elements with `data-seq` inside a `.seq`
section light up in order as the section is read. With reduced motion everything is shown at once and nothing bobs.
