# Nirvana Learning

A working module for the 2027 LMS challenge: Talent Analytics, PDP and KPI setting.
Made by Muhammad Bintang Jalaluddin Rumy for the MB/TL 2027 application. It is not an official AIESEC in Surabaya site.

Live: https://rumybin.github.io/nirvana-learning/

| Page | For | What it does |
| --- | --- | --- |
| `index.html` | Members | Video that stops for questions, flashcards, one action step, result and CSV |
| `team.html` | MB/TL | Combines the CSV files: who finished, scores, and which questions to explain again |
| `build.html` | MB/TL | Turns a spreadsheet and a video into a module |
| `data-center/` | EB and MB/TL | Monthly decision board, with sample data |

## Run it

```
npm start
npm test
```

There is no build step and nothing to install. The site is plain HTML, CSS and JavaScript.

## Add a module

1. Open `build.html`. Paste the Google Sheets link or choose the `.xlsx` file. It needs the tabs `questions` and `flashcards`, in the same columns as the first module.
2. Choose the video, pause where members should be asked something, and press the button next to the question.
3. Preview it. The preview stays on your device.
4. Download the module file, put it in `modules/`, put the video in `media/` under the name in the file, and push. The module opens at `?module=file-name`.

Phones need MP4 with H.264. Videos from an iPhone are often HEVC, so convert them first:

```
ffmpeg -i input.mov -vf scale=960:-2 -c:v libx264 -crf 26 -pix_fmt yuv420p -c:a aac -movflags +faststart output.mp4
```

## Send results to a Google Sheet

Results stay on the member's device until this is set up.

1. Create a Google Sheet, then open Extensions > Apps Script and paste `sheet/Code.gs`.
2. Deploy > New deployment > Web app. Run it as yourself and give access to anyone.
3. Put the web app address in `js/config.js`.

The script only accepts results. It never returns what other members did.

## Credits

Lato, Raleway and Luxurious Script are under the Open Font License (`fonts/OFL.txt`). `read-excel-file` is under the MIT License (`vendor/`).
