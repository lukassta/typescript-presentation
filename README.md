# PRESENTATION ABOUT TYPESCRIPT
This is a 45 minute presentation that will tell you everything you need to understand: What is TS? How TS came to be? What tooling does TS use?

## Starting the presentation
To start the presentation open the ./index.html in your browser. It is the title page; press the right arrow key to go to the first slide.

## Navigating
* Next: Right arrow, Down arrow, Page Down or Space
* Previous: Left arrow, Up arrow or Page Up
* Home goes back to the title page, End jumps to the last slide
* The mouse does not navigate. Click into a dark code box to edit the code live; press Escape to leave it so the arrow keys navigate again.

## Structure
* `index.html` – the title page (not counted in the slide numbers)
* `slides/slide_N/index.html` – slide N; a slide can also have its own `style.css` and `script.js` next to it
* `slides/shared/` – styling, keyboard navigation (`nav.js`) and the live code editor (`editor.js`) used by every slide
* `assets/` – images used by the slides

The total number of slides is set by `TOTAL_SLIDES` in `slides/shared/nav.js`.

## Language
The slide content is in Lithuanian. Code identifiers and TypeScript compiler error messages stay in English (the compiler has no Lithuanian locale). All documentation and source code comments are in English.

## Compatability
This presentation if compatible with screens of resolution similar to 1080p. Firefox is guarateed to work, other browsers may or may not work.

## Technology used
This presentation uses a set of html files, that link together, because it allows for running of Java Script which will be very neccesary for this presentation.

