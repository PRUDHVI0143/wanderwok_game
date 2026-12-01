# Wanderwok v12

Wanderwok is a single-player, open-world browser game. Everything needed to play and edit it is in this folder.

## Play

Extract the entire ZIP, then double-click `dist/index.html` and select **Start adventure**. Keep the files and folders together.

For development and a consistent save location, open a terminal in the extracted `Wanderwok-v12` folder and run the following command with Python 3.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

On Windows, use `py -m http.server 8000 --bind 127.0.0.1 --directory dist`. Open http://127.0.0.1:8000 in your browser. Press Ctrl+C in the terminal to stop the server. Saves use your browser’s local storage. Return to the same browser and address to continue.

## Controls

| Action | Key |
| --- | --- |
| Move | WASD or arrow keys |
| Run | Hold Shift while moving |
| Jump or dodge | Space or R |
| Gather, interact, or use the equipped tool | E |
| Select a tool | 1–8 |
| Open bag or eat quick food | I or Q |
| Craft or build | C or B |
| Field notes or world atlas | J or M |
| Change camera view | V |

The **Controls** button lists keyboard and touch controls. Open **Field Journal → Supplies & first camp** to track the materials for a campfire.

## Edit the game

- `dist/index.html` loads the game interface and scripts. The editable JavaScript and CSS in `dist/` run directly in the browser.
- `dist/game.js` handles the world, input and game loop. See `survival.js` for hunger and XP, `combat.js` for monster encounters, and `dungeons.js` for dungeon generation and play.
- `dist/media/` contains the packaged media. The art modules draw the world, creatures and effects on the canvas.
- `.openai/hosting.json` records the original Sites deployment. For another static host, publish the contents of `dist/`.

Game source commit `1d5e04c13d4872a08d6119dc8a21fdf4e4de4443`.
