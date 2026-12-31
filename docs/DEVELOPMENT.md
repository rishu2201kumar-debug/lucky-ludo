# Build and test Lucky Ludo

## Run locally

To play directly, open `index.html` in the extracted browser ZIP or `assets/index.html` in the source checkout. If the browser blocks local files, open a terminal in the folder shown below and start a local server with Python 3.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

| Download | Run the command in | Open in your browser |
| --- | --- | --- |
| Browser ZIP | Extracted folder containing `index.html` | [http://127.0.0.1:8000/](http://127.0.0.1:8000/) |
| Source code | Repository root containing `assets/` | [http://127.0.0.1:8000/assets/](http://127.0.0.1:8000/assets/) |

Press Ctrl+C in the terminal to stop the server.

## Source map

| File | Purpose |
| --- | --- |
| [rules.js](../assets/rules.js) | Legal moves, captures, dice selection, turns and victory checks |
| [play.js](../assets/play.js) | Board positions, input, movement and computer turns |
| [ui.js](../assets/ui.js) | Menus, sound effects, profiles and saves |
| [assets/art](../assets/art) | Images, sounds and fonts bundled with the APK |
| [Main.java](../Main.java) | Android WebView host and local asset handling |

## Android build on Windows

Install JDK 17, Android SDK Platform 35 and Android SDK Build Tools 35.0.0. Set JAVA_HOME to the JDK folder and ANDROID_HOME to the Android SDK folder. Run from PowerShell.

```powershell
./build.ps1
```

The output is `build/Ludo-Offline.apk`. The application ID is `local.table.ludo`. A first build creates a signing key and password in the checkout's ignored `private/` folder. Keep both private and back them up. Pass `-Keys` with an existing key folder to reuse your own signing key. Android requires a matching signing key for in-place updates. A new local key produces a build that cannot update the published app.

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
