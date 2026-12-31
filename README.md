<div align="center">

<img src="docs/ludo-king-reference.png" width="355" alt="Ludo King reference artwork with the crown, board, dice and four tokens">

# Lucky Ludo · Ludo Offline 1.1.1

A project by [**Rishu Kumar**](https://github.com/rishu2201kumar-debug)

**One screen · 2–4 players · No internet required**

Play a quick round against the computer or pass the phone around for a four-player match.

[**Download Android APK**](https://github.com/rishu2201kumar-debug/lucky-ludo/releases/latest/download/Ludo-Offline.apk) · [**Download browser version**](https://github.com/rishu2201kumar-debug/lucky-ludo/releases/latest/download/Lucky-Ludo-Web.zip) · [Release notes](https://github.com/rishu2201kumar-debug/lucky-ludo/releases/latest)

### Inside the game

<img src="docs/home.png" alt="Home screen with Pass N Play and Computer modes" width="23%"> <img src="docs/modes.png" alt="Classic, Team and Quick game modes" width="23%"> <img src="docs/players.png" alt="Four players choosing colors and names" width="23%"> <img src="docs/board.png" alt="Four-player Ludo board with an arrow pointing to the active die" width="23%">

</div>

> [!IMPORTANT]
> **Agree on the five-tap rule before playing.** The first player to activate Lucky Mode gets a winning advantage for the rest of the match. The game does not display an indicator. For ordinary play, tap the die just once per roll.

## Start playing

| Device | What to do |
| --- | --- |
| Android 8 or newer | [Download the APK](https://github.com/rishu2201kumar-debug/lucky-ludo/releases/latest/download/Ludo-Offline.apk), open it and choose **Install**. Launch **Ludo Offline**. |
| Windows, macOS or Linux | [Download the browser ZIP](https://github.com/rishu2201kumar-debug/lucky-ludo/releases/latest/download/Lucky-Ludo-Web.zip), extract it, and open **index.html** in Chrome or Edge. Keep the other files alongside it. |

No account, server or second phone is needed. The Android app requests no network permission.

[Verify the downloads](https://github.com/rishu2201kumar-debug/lucky-ludo/releases/latest/download/SHA256SUMS.txt) · [Build from source](docs/DEVELOPMENT.md)

### Your first match

1. Choose **Pass N Play** or **Play With Friends** to share one device. Choose **Computer** to play against bots.
2. Select a mode and a token style. Pins and discs follow the same rules. Tap **Next**.
3. Choose the player count. Team always uses four players. Tap a token to change its color, a portrait to change the avatar or a human player's name to edit it. The robot button switches an opponent between human and computer.
4. Tap **Play**. The yellow arrow points to the active die. Roll once and choose a highlighted token. If every legal move starts from the same square, the game moves a token automatically.

| Mode | Players | How to win |
| --- | --- | --- |
| **Quick** | 2–4 | One token starts on the track. Get any one token home first. |
| **Classic** | 2–4 | Bring all four of your tokens home. |
| **Team** | 4 | Opposite colors are partners. Finish all eight tokens together. |

## How to play

- **Leave the base.** Roll a six to bring a token onto your starting square. You can also move a token already on the track.
- **Capture a rival.** Land on an opponent’s token to send it back to base. Stars and colored starting squares are safe. Partners can share squares.
- **Roll again.** Earn another turn by rolling a six, capturing a rival or finishing a token. Before starting a match, you can turn on the three-sixes penalty in Settings. It ends an ordinary turn on the third consecutive six.
- **Finish exactly.** If your token is three spaces from home, it needs a three. A four would overshoot.
- **Save and return.** Open the board menu and choose **Save & Exit**. Select **Resume** on the same device. Starting a new match replaces the saved match after confirmation.

## How Lucky Mode works

Start on your turn and tap your own die **five times in succession**. The first tap rolls the die. Keep tapping the same spot even after the animation stops. There is no countdown. Finish before another human rolls or you manually select a token. A number already shown stays the same. Once an opposing computer player reveals a winning roll, it is too late to activate the mode.

The first player to complete the sequence keeps the advantage. Other players cannot take it away. Saving preserves it, while **Replay** and a new match reset it.

The engine favors useful moves and excludes opposing winning rolls. Opponents can still roll sixes, capture the selected player and take the lead. Assisted rolls stop at two consecutive sixes. In Team mode, the selected player's partner rolls normally and both partners share the victory.

## Common questions

**Can I play online?** The **Play Online** button offers local alternatives. All players share one screen. Computer players take their turns automatically.

**Why can’t I move?** You may need a six to leave base or an exact roll to finish. If no move is legal, the turn passes automatically.

**Where is my saved game?** The app and browser keep separate local saves. Clearing app data or browser storage can erase progress.

**Does the browser version need installation?** No. Extract the entire ZIP before opening `index.html`. If your browser restricts local files, follow the [local server instructions for the ZIP](docs/DEVELOPMENT.md#run-locally).

## Project

[Build and test the game](docs/DEVELOPMENT.md) · [Report a bug](https://github.com/rishu2201kumar-debug/lucky-ludo/issues/new) · [MIT license](LICENSE)

Lucky Ludo is an independent project unaffiliated with Ludo King. The MIT license covers original source contributions. [Third-party components and media](THIRD_PARTY_NOTICES.md) retain their respective notices and rights.

Contributions are welcome. When reporting a bug, include the device, game mode and steps to reproduce it.
