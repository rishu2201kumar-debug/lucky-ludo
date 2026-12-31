# Build and test Lucky Ludo

## Run locally

From the repository root, open `assets/index.html` or start a local web server with Python 3.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open [the local game](http://127.0.0.1:8000/assets/). Press Ctrl+C in the terminal to stop the server.

## Source map

| File | Purpose |
| --- | --- |
| [rules.js](../assets/rules.js) | Legal moves, captures, dice selection, turns and victory checks |
| [play.js](../assets/play.js) | Board positions, input, movement and computer turns |
| [ui.js](../assets/ui.js) | Menus, sound effects, profiles and saves |
| [generate_art.py](../generate_art.py) | Regenerates the included SVG artwork with Python 3.10 or newer |
| [Main.java](../Main.java) | Android WebView host and local asset handling |

## Android build on Windows

Install JDK 17, Android SDK Platform 35 and Android SDK Build Tools 35.0.0. Set JAVA_HOME to the JDK folder and ANDROID_HOME to the Android SDK folder. Run from PowerShell.

```powershell
./build.ps1
```

The output is `build/Ludo-Offline.apk`. The application ID is `org.luckyludo.offline`. A first build creates a signing key and password in a private sibling folder. Keep both private and back them up. Android requires the original signing key to install updates over an existing app. A local build uses a different key from the published release.

For the optional Windows launcher, run `./build-windows.ps1` on Windows with .NET Framework installed. Keep the executable beside the assets directory. It opens the game with Edge or Chrome.

## Test a change

Use Node.js 24 for the rule checks. No npm install is required.

```sh
node tests/run.cjs
node tests/balance.cjs
```

The first command checks gesture ownership, normal rolls, captures, saved state and 10,000 simulated matches. The second reports six frequency, captures, changes of lead and final progress across two-, three- and four-player games. Simulation results do not establish a guarantee for every possible match.

For touchscreen tests, install Google Chrome and run these commands in a Python virtual environment.

```sh
python -m pip install playwright
python tests/gesture.py
python tests/game.py
```

The gesture test exercises delayed taps, a competing activation attempt, reload, capture, victory and replay. The game test plays a full Quick match against a computer opponent.

## Send a change

Fork the repository, create a branch and open a pull request against main. Describe the behavior you changed and list the tests you ran. Include before and after screenshots for interface changes. Keep private keys, account data and third-party game packages out of commits.
