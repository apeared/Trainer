# indow landing page

A static page (one HTML file, self-hosted Vazirmatn FD fonts, brand SVGs). No build step: serve the folder.

- Preview locally: `cd landing && python3 -m http.server 8090`, then open http://127.0.0.1:8090/
- Contact buttons: set `CONTACT` (telegram / phone / email) at the top of the script in `index.html`;
  a button stays hidden until its value is set.
- Links assume the panel runs on the same domain: `/coach/login`, `/download/`, `/privacy`.
  If the page goes on its own domain, prefix those with the panel's address.
