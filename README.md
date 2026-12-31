# Lucky Ludo

An offline Ludo game for two to four players on a shared screen. Play against friends, computer opponents, or a mix of both. Choose Classic, Quick or Team mode. Saves and player names stay on the device.

**House rule — agree before playing.** The first human to tap their own die five times in succession activates Lucky Mode for the rest of the match. There is no timer or on-screen indicator. The first tap rolls the die. Taps can continue after the result, until someone else rolls or you select a piece. The first completed sequence wins the lock. A new game resets it.

Lucky Mode biases the dice. Opponents can capture the selected player's pieces and take the lead, but the engine excludes rival winning rolls. This is a party-game variant, unsuitable for ranked play or wagers. Before activation the die uses the browser's random number generator.

## Play

Open [assets/index.html](assets/index.html) in a recent browser. Alternatively, run `python -m http.server 8000 --bind 127.0.0.1` in this folder and open [localhost](http://127.0.0.1:8000/assets/).

Roll a six to release a piece. Stars and starting squares are safe. You need an exact roll to finish. Classic requires four pieces home. Quick starts with one piece out and ends at the first finish. Opposite colors play together in Team mode and need eight finishes.

## Build

The web version runs directly from the repository. To regenerate the original SVG assets, run `python generate_art.py` with Python 3.10 or newer.

For Android, install JDK 17, Android SDK platform 35 and Build Tools 35.0.0. Set JAVA_HOME and ANDROID_HOME, then run `./build.ps1` in Windows PowerShell. The script creates build/Ludo-Offline.apk and a local signing key in a private sibling folder. Keep that key and its password private. The Android package is org.luckyludo.offline and requests no network access.

The optional Windows launcher uses Edge or Chrome. Build it with `./build-windows.ps1` and keep the assets folder next to the executable.

## Tests

- `node tests/run.cjs` runs rule checks and 10,000 simulated matches using Node 24.
- `node tests/balance.cjs` measures sixes, captures, streaks, leads and finishing margins.
- For UI tests, install Chrome and the Python Playwright package, then run `python tests/gesture.py` and `python tests/game.py`.

## License and credits

[MIT](LICENSE). The game engine adapts concepts and logic from [Diwas Khatri's LudoKing-Controller](https://github.com/DiwasKhatri07/LudoKing-Controller/tree/5bd9e3ec75d8705e667898db1d29e22ddd403d1a). This independent edition uses original vector graphics and synthesized sound effects. It includes no commercial game packages or soundtrack.
