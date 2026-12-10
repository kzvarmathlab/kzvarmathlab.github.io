# Kingdom of Cilician Armenia: the Armath class arcade

A game arcade for the Grade 7 and Grade 8 Armath students at KZV Armenian School. It is a plain website: no installs, no build step, no accounts for students. Every game lives in its own folder, and one small file lists them all.

## Add a student game (3 steps)

1. **Make a folder.** Inside the `games` folder, create a new folder named for the game. Use lowercase letters, numbers and dashes only, for example `games/my-game`.
2. **Drop in the game.** Save the student's Gemini game as a single HTML file, and name it `index.html` inside that folder: `games/my-game/index.html`.
   In Gemini, open the game's code view and use Copy or Download. Do not use the share link, because the share link only works inside Gemini.
3. **Add a line to `games/games.json`.** Open the file in any text editor and add an entry between the square brackets. Put a comma between entries.

```json
{
  "games": [
    {
      "id": "my-game",
      "title": "My Game Title",
      "students": "Firstname",
      "description": "One sentence that tells players what the game is about.",
      "title_hy": "Խաղին անունը",
      "description_hy": "Նախադասութիւն մը, որ կը բացատրէ թէ ինչի մասին է խաղը։",
      "path": "games/my-game/index.html",
      "thumb": "games/my-game/thumb.png"
    }
  ]
}
```

- `id` must match the folder name.
- `students`: first name only (or first name and last initial), for example "Firstname". It is optional; leave it out and no credit line is shown.
- `grade` is 7 or 8, and it is optional. A game with no grade shows no grade label and appears only under "All". If none of the games has a grade, the Grade 7 / Grade 8 buttons are hidden.
- `path_hy` is optional. If a game also exists as an Armenian version, add its file (for example `games/my-game/index-hy.html`) here. On the Armenian pages that version opens; the English card shows a small "Also in Armenian" link; and the play page gets a small English / Հայերէն switch. Games without `path_hy` open in English on the Armenian pages and carry a small "English" tag on their card.
- `title_hy` and `description_hy` are optional. If you add them, the Armenian pages show the Armenian title and description; if you leave them out, the English ones are shown on both versions.
- `thumb` is optional. If you add a screenshot called `thumb.png` to the game's folder, it shows on the card (a 4:3 or 16:10 picture looks best). If you leave `thumb` out, the card gets a handsome heraldic crest with the game's initials instead.

That is all. The game appears on the home page, with Grade filters and search working automatically. To remove a game, delete its entry from `games.json` (and its folder if you like).

## The Armenian version

The arcade also has a Western Armenian version (classical spelling) at `hy/index.html`, reachable from the "English | Հայերէն" switch in the header of every home page. The play page switches to Armenian when its link ends in `&lang=hy`, which the Armenian home page does automatically. Game titles and student credits come from `games.json` unchanged, so you do nothing extra when you add a game. Only the optional `title_hy`, `description_hy` and `path_hy` fields above change what the Armenian pages show.

## Test it on your own computer

Opening `index.html` by double-clicking will not work, because browsers block the arcade from reading `games.json` that way. Use a tiny local server instead:

1. Open a terminal in this folder.
2. Run: `python3 -m http.server 8000`
3. In your browser, go to `http://localhost:8000`

Click a game's card to check that it opens in the play page. Press Ctrl+C in the terminal to stop the server. You can also test a single game by double-clicking its `index.html` file, which is the quickest way to see whether it runs outside Gemini.

## Games that will not run outside Gemini

A game that asks Gemini's AI for something while you play, such as a chatbot character or questions written on the fly, will not work here, because that live connection exists only inside Gemini. Games whose code is all in the file (movement, scoring, maps, quizzes with fixed questions) work fine. Always double-click each game's `index.html` on a lab computer before adding it.

## Put it on GitHub Pages

1. Create a repository and upload everything in this folder to its main branch (the `.nojekyll` file must come along).
2. In the repository, open Settings, then Pages, choose the main branch and the root folder, and save.
3. After a minute or two the arcade is live at the address GitHub shows you.

GitHub Pages on a free account is public, so keep student credits to first name and last initial and leave out photos.

## What is in this folder

- `index.html`: the home page
- `hy/index.html`: the Armenian home page
- `play.html`: the full-screen play page that opens each game (English and Armenian)
- `games/games.json`: the list of games (starts empty)
- `games/<id>/`: one folder per game
- `assets/`: styles, scripts, fonts and artwork
- `404.html`, `.nojekyll`: needed for GitHub Pages

## Credits and licenses

All artwork is original, drawn in SVG and CSS for this site. Fonts are Cinzel, Cormorant Garamond and Noto Serif Armenian, all under the SIL Open Font License (see `assets/fonts/OFL-LICENSE.txt`). The map of Cilicia is drawn from Natural Earth data, which is in the public domain. The site loads nothing from other websites and has no analytics or trackers.
