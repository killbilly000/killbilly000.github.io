# Damien Sokos — Portfolio

Live site: https://killbilly000.github.io

Portfolio of browser games and QA / AI-training work, built with Claude Code and hosted on GitHub Pages.

## Structure

```
index.html        the portfolio page
css/style.css     styles
js/games.js       the list of games shown on the page
js/main.js        page behavior (game cards, animations, background)
games/<name>/     one folder per game, each with its own index.html
```

## Adding a game

1. Put the game in `games/<game-name>/index.html`.
2. Add an entry to `js/games.js`.
3. Commit and push:

```
git add .
git commit -m "Add <game name>"
git push
```

GitHub Pages republishes the site about a minute after each push.
