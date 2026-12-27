# chainlinkspiral.com

Plain static site. No build step. Open index.html through any web server.

- Steam and Kickstarter buttons: paste the store address into js/links.js. Empty means hidden.
- media/: silent 12 s loops (H.264), each with a still shown first. Videos load only when on screen and stay still for people who turn off motion.
- fonts/: Cormorant Garamond and IBM Plex Mono, self-hosted, SIL Open Font License (fonts/LICENSE.txt).
- screens/ holds review pictures and is not part of the site (.gitignore).
- .nojekyll is for GitHub Pages. A CNAME file with chainlinkspiral.com is added when the domain is pointed here.
