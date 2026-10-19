# indow landing page

A static, scroll-driven page: one HTML file, self-hosted Vazirmatn FD fonts, brand SVGs and a bundled 3D scene.
Serve the folder as it is; nothing is built on the server.

- Preview: `cd landing && python3 -m http.server 8090`, then open http://127.0.0.1:8090/
- Contact buttons: set `CONTACT` (telegram / phone / instagram / email) at the top of the script in `index.html`;
  a button stays hidden until its value is set.
- Links assume the panel runs on the same domain: `/coach/login`, `/download/`, `/privacy`.

## The experience
The page is one training day. Each `<section class="act">` is taller than the screen and its `.stage` stays on screen
(sticky) while its story plays; scrolling moves through the day: dawn (hero), your app, the builder, food, the
athlete's steps, the sports at sunset, the rest at dusk, night at the end. `data-sky` gives the sky colours of each
act, `data-tone` the colour of its words, `data-dark` how night-lit the 3D scene is.

- `data-in="0.2"` on an element: it comes forward out of the depth when the act is 20 % through (`data-out` to leave).
- Story pieces (`pieces()` in the script): the phone turning and its sets ticking, the week board standing up and the
  night session copied to Tuesday/Thursday, the meals swapping in depth with calories adding up, the runner on the
  track with the stopwatch, the sport names flying out of the depth.
- The monkey sits on a podium at the start and the end (placed at the podium's projected screen position) and is the
  guide in the corner in between: `data-mood` picks its face, `data-tip` what it says.

## The 3D scene
`src/scene.js` (Three.js, procedural objects, no model files) is bundled with esbuild into `site/scene.js`
(~145 KB gzipped, tree-shaken). It loads after the page is up; without WebGL the page still works with the sky and
words changing as you scroll.

    cd landing && npm install && npm run build   # after changing src/scene.js; commit site/scene.js

Phones, portrait tablets and reduced motion get a flowing one-column page (no sticky stages); with reduced motion
everything is shown in its final state and the camera does not drift.
