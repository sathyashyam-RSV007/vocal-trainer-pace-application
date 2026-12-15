# Pace Reader

A small dark-themed web app to practise reading aloud at a steady pace. Paste your text, set your speed, and read along as a glowing highlight moves word by word, with short pauses at punctuation like a public speaker.

Plain HTML, CSS and JavaScript. No framework, no backend, no build step.

## Features

- Paste a paragraph or around 1000 words
- Reading pace from 60 to 220 words per minute
- Fluorescent highlight colours, plus a custom colour picker
- Adjustable pause time for commas, full stops (`. ! ?`) and other marks (`; :` and dashes)
- Large, easy-to-read text with adjustable size
- 3-2-1 countdown, then Pause / Resume (Space key) and Restart
- Dark background everywhere
- Settings and your last text are saved in the browser (`localStorage`)

## Run

1. Download or clone this repo.
2. Open `index.html` in any browser.

To host it on GitHub Pages: go to **Settings > Pages**, choose the main branch and the root folder, then save.

## Project structure

```
pace-reader/
├── index.html   Text box, Settings and Begin buttons, reading screen
├── style.css    Dark theme, big text, highlight styles
├── script.js    Pace timer, highlighter, pauses, saved settings
└── README.md
```

## How the pace works

Each word is shown for `60000 / words-per-minute` milliseconds. At punctuation, the pause time you set in Settings is added after that word. The highlight follows a clock, so pausing and resuming keeps the timing correct.