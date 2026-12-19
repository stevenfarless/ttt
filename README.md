# 🎮 TTT - Multiplayer Emoji Tic Tac Toe

**Version:** 2.4.7 Alpha | **Last Updated:** December 19, 2026

A modern, feature-rich real-time multiplayer Tic Tac Toe game with custom emoji pieces, player perspective colors, and seamless game sharing. Also includes offline pass-and-play and a single-player mode against a rule-based Computer opponent. Built with vanilla JavaScript and Firebase Realtime Database.

**🎮 Play Now:** [https://stevenfarless.github.io/ttt/alpha](https://stevenfarless.github.io/ttt/alpha)

***

## 📷 Screenshots

<img height="600" alt="homescreen" src="https://github.com/user-attachments/assets/72f15ab0-e795-4de7-8191-cee53e5eb81d" />
<img height="600" alt="gameboard" src="https://github.com/user-attachments/assets/7d1ee014-7a7c-4fef-aea8-9204b98f56f8" />

***

## ✨ Features

### Core Gameplay

- **🎯 Classic Tic Tac Toe** - Traditional 3x3 grid gameplay with modern enhancements
- **👥 Real-Time Multiplayer** - Firebase-powered instant synchronization across devices
- **🎨 20 Custom Emojis + Your Own** - Pick from 20 preset emojis or paste your own custom emoji
- **🌈 Player Perspective Colors** - Your moves in BLUE, opponent's in RED for instant clarity

### Single Player & Offline

- **💻 Play vs Computer** - Single-player mode against a rule-based Computer opponent with Easy, Medium, and Hard levels. No network needed. Hard never loses.
- **📴 Play Offline (2 Players)** - Two players share one device (pass and play). Each player picks their emoji before the game starts.
- **🏆 Score Tracker** - Wins are tallied across rematches in multiplayer, offline, and single-player
- **🎲 Random Starter** - The first player is picked at random each game
- **⏱️ Game Timer** - Each game is timed; the final duration shows in the result

### Sharing & Connectivity

- **🔗 Shareable Invite Links** - Generate unique game URLs with embedded room codes
- **📋 Smart Copy/Paste** - One-click clipboard integration for room codes and links
- **📱 Web Share API** - Native mobile sharing on supported devices
- **🚀 URL Auto-Join** - Players automatically join games via shared links
- **📷 QR Code Sharing** - Show a QR code for the invite link; another device scans it to join
- **✨ Simple Home Screen** - Three icon buttons for Online, Offline, and vs Computer, with only a few short words; the emoji picker appears when a room panel opens

### Visual Polish

- **🎉 Victory Celebrations** - Canvas confetti animations for winning players
- **✨ Animated Win Lines** - SVG-drawn winning combination highlights
- **💫 Smart UI Feedback** - Button glow effects, state indicators, and visual cues
- **🎨 Dracula Theme** - Dark, beautiful color scheme with smooth animations
- **📱 Fully Responsive** - Optimized for desktop, tablet, and mobile devices

### Gameplay Flow

- **🏠 4-Character Room Codes** - Simple, unambiguous codes (no I, L, O, or 0)
- **⚡ Instant Turn Updates** - Real-time board synchronization with move animations
- **🔄 Play Again** - In multiplayer this sends a rematch request the opponent accepts or declines; offline and single-player start a new game right away
- **🧹 Room Cleanup** - Rooms are deleted when a player leaves, and stale rooms are swept after 24 hours
- **📤 Share Result** - Share the final result after a game
- **🚪 Smart Exit** - "Back to Menu" notifies opponents when leaving
- **👁️ Active Player Indicators** - Visual highlights show whose turn it is

***

## 🚀 Quick Start

### Prerequisites

- Modern web browser (Chrome 90+, Firefox 88+, Safari 14+, Edge 90+)
- Internet connection for multiplayer
- Firebase Realtime Database (configured by default)

### Play Online (Recommended)

1. Visit **[https://stevenfarless.github.io/ttt/alpha](https://stevenfarless.github.io/ttt/alpha)**
2. Click the **Online** icon
3. Click **Create** to make a room or **Join** to enter a code
4. Pick your emoji, then share the room code, QR code, or invite link with your friend

### Local Development

```bash
# Clone the repository
git clone https://github.com/stevenfarless/ttt.git
cd ttt

# Open in browser (requires live server for ES6 modules)
# Using Python:
python -m http.server 8000
# Or using Node.js http-server:
npx http-server

# Navigate to http://localhost:8000
```

### Firebase Configuration (Optional)

To use your own Firebase instance:

1. Create a project at [Firebase Console](https://console.firebase.google.com)
2. Enable Realtime Database
3. Update `utils.js` with your credentials:

```javascript
export const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  databaseURL: "YOUR_DATABASE_URL",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_ID",
  appId: "YOUR_APP_ID",
  measurementId: "YOUR_MEASUREMENT_ID"
};
```

***

## 🎮 How to Play

### Creating a Game (Host)

1. Open the app
2. Click the **Online** icon
3. Click **Create**. A 4-character room code appears and the emoji picker opens.
4. Click the emoji button to select your game piece. The room updates to your choice while you wait.
5. Share the room code, QR code, or invite link with your opponent
   - Copy the 4-character code
   - Click the QR code icon and scan it from another device
   - Use the Share icon (mobile), or show the link and copy it

### Joining a Game (Guest)

**Option 1: Via Invite Link** (Easiest)

- Click the shared link from your friend
- Select your emoji
- Click **"START GAME"**

**Option 2: Via Room Code**

- Open the app
- Click the **Online** icon
- Click **Join**. The join box and the emoji picker open.
- Select your emoji
- Enter or paste the 4-character code
- Click **Join** again

### Playing

- **Turn Order:** The first player is picked at random each game
- **Your Moves:** Appear in **BLUE** with player glow
- **Opponent Moves:** Appear in **RED** with opponent glow
- **Win Condition:** Three in a row (horizontal, vertical, diagonal)
- **Victory:** Animated win line + confetti celebration 🎉
- **Rematch:** In multiplayer, Play Again sends a rematch request and the opponent answers Yes or No. Offline and single-player start a new game right away
- **Exit:** "Back to Menu" notifies opponent and returns home

### Play vs Computer

1. Click the **Play vs Computer** icon (person VS robot) on the home screen
2. Pick **Easy**, **Medium**, or **Hard** (green, yellow, or red)
3. Choose your emoji
4. Play. The Computer answers about half a second after your move.

### Play Offline (2 Players)

1. Click the **Play Offline** icon (two people with a phone) on the home screen
2. Player 1 picks an emoji, then Player 2 picks
3. Play, passing the device back and forth

***

## 🎨 Available Emoji Pieces

Choose any of these 20 emojis as your game piece:

❌ ⭕ ❤️ 💲<br>
😀 💀 🤖 👽<br>
🐶 😺 💩 🦐<br>
🍕 🍣 🍓 🍤<br>
🌙 ☀️ ⭐ 🚀

Or paste your own emoji in the custom emoji box.

***

## 📁 Project Structure

```text
ttt/
├── index.html              # Main menu and lobby interface
├── game.html               # Game board and gameplay interface
├── home.css                # Styling for menu/lobby
├── style.css               # Styling for game board
├── utils.js                # Firebase config + utility functions
├── multiplayer.js          # Room creation, joining, and sharing logic
├── qrcode.js               # Local QR code generator (vendored, MIT)
├── game-multiplayer.js     # Core game logic and Firebase sync
├── offline.html            # Offline pass-and-play interface
├── offline.js              # Local two-player game logic
├── computer.html           # Single-player game interface
├── computer-game.js        # Single-player game logic
├── computer.js             # Rule-based Computer opponent (Easy/Medium/Hard)
├── svg-icons.html          # SVG icon reference (backup)
├── favicon files           # Various favicon formats
├── README.md               # This file
└── LICENSE                 # GPL-3.0 License
```

***

## 🛠️ Technologies Used

- **HTML5** - Semantic markup and structure
- **CSS3** - Modern styling with Flexbox, Grid, animations, and CSS custom properties
- **Vanilla JavaScript (ES6+)** - No frameworks, pure modular JS with ES6 imports
- **Firebase Realtime Database** - Real-time multiplayer synchronization
- **canvas-confetti** - Victory celebration animations ([v1.9.3 CDN](https://cdn.jsdelivr.net/npm/canvas-confetti@1.9.3))
- **Web Share API** - Native mobile sharing integration
- **Clipboard API** - Copy/paste functionality for codes and links
- **SVG Graphics** - Animated win line rendering and home screen icons
- **qrcode.js (local)** - QR code generation in the browser, bundled in the repo with no external service

***

## 🌐 Deployment Branches

This project uses a multi-environment deployment strategy via GitHub Pages:

| Environment | URL | Purpose |
|-------------|-----|---------|
| **Main** | `/ttt` | Production-stable release |
| **Beta** | `/ttt/beta` | Testing new features |
| **Alpha** | `/ttt/alpha` | Early feature development |
| **Experimental** | `/ttt/experimental` | Cutting-edge experiments |

Use the environment switcher at the bottom of the home screen to navigate between versions.

***

## 📱 Browser & Device Support

### Desktop Browsers

- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+

### Mobile Browsers

- ✅ iOS Safari 14+
- ✅ Chrome Mobile 90+
- ✅ Samsung Internet 13+

### Feature Support

| Feature | Chrome | Firefox | Safari | Edge |
|---------|--------|---------|--------|------|
| Core Gameplay | ✅ | ✅ | ✅ | ✅ |
| Clipboard API | ✅ | ✅ | ✅ | ✅ |
| Web Share API | ✅ | ⚠️ Android Only | ✅ | ✅ |
| Canvas Confetti | ✅ | ✅ | ✅ | ✅ |
| URL Parameters | ✅ | ✅ | ✅ | ✅ |

***

## 🐛 Known Issues & Limitations

- Firebase free tier rate limits may affect rapid gameplay on high-traffic days
- Emoji rendering varies across operating systems (iOS, Android, Windows render differently)
- Web Share API unavailable on desktop Firefox (falls back to copy link)
- Very slow connections (<1 Mbps) may experience brief turn indicator lag
- Mobile emoji sizes may vary on devices with older OS versions

***

## 🗺️ Roadmap

### Planned Features

- [ ] Timed turns with countdown
- [ ] Tournament mode (best of 3/5/7)
- [ ] Sound effects with toggle control
- [ ] User authentication & persistent accounts
- [ ] Custom usernames/display names
- [ ] Light/Dark theme switcher
- [ ] Leaderboard and win/loss statistics

### Under Consideration

- [ ] Larger board sizes (4x4, 5x5)

***

## 🤝 Contributing

Contributions are welcome! This project uses the [GitHub Issue Label Reference](#github-issue-labels) for organization.

### How to Contribute

1. **Fork the repository**
2. **Create a feature branch** (`git checkout -b feature/AmazingFeature`)
3. **Commit your changes** (`git commit -m 'Add some AmazingFeature'`)
4. **Push to the branch** (`git push origin feature/AmazingFeature`)
5. **Open a Pull Request**

### GitHub Issue Labels

When creating issues, use these labels:

**Priority Labels** (Required - choose one):

- `priority: high` - Critical features/bugs, work on next
- `priority: medium` - Important features, plan soon
- `priority: low` - Nice to have, backlog items

**Type Labels** (Required - choose one):

- `enhancement` - New features or requests
- `bug` - Something isn't working
- `documentation` - Improvements to docs/README
- `question` - Further information requested

**Status Labels** (Optional):

- `status: in-progress` - Currently being worked on
- `status: needs-review` - Ready for review
- `status: blocked` - Blocked by dependencies

**Community Labels**:

- `good first issue` - Good for newcomers
- `help wanted` - Extra attention needed

### Testing Guidelines

Before submitting PRs:

- Test on multiple browsers (Chrome, Firefox, Safari)
- Test on mobile devices (iOS and Android)
- Verify Firebase sync works correctly
- Check emoji rendering on different devices
- Test all sharing methods (code, link, Web Share API)

***

## 📄 License

This project is licensed under the **GNU General Public License v3.0** - see the [LICENSE](LICENSE) file for details.

**TL;DR:** You can use, modify, and distribute this software freely, but any derivative works must also be open source under GPL-3.0.

***

## 📞 Support & Contact

**Found a bug?** [Open an issue](https://github.com/stevenfarless/ttt/issues)

**Have a feature request?** [Start a discussion](https://github.com/stevenfarless/ttt/issues)

**GitHub Repository:** [github.com/stevenfarless/ttt](https://github.com/stevenfarless/ttt)

***

## ⚡ Development Status

| Component | Status |
|-----------|--------|
| Core Gameplay | ✅ Stable |
| Real-Time Multiplayer | ✅ Production Ready |
| Turn Management | ✅ Fully Functional |
| Player Perspective Colors | ✅ Implemented |
| Invite Link Sharing | ✅ Working |
| Web Share API | ✅ Mobile Supported |
| Copy/Paste Integration | ✅ Functional |
| Victory Animations | ✅ Complete |
| Win Line Drawing | ✅ Animated |
| Mobile Responsive | ✅ Optimized |
| Firebase Integration | ✅ Stable |
| UI/UX Polish | ✅ v2.4 Complete |
| Error Handling | 🟡 In Progress |
| Reconnection Logic | 🟡 Basic Implementation |

***

## 🏆 Changelog

### Version 2.4.7 (Current)

- New home screen: three stacked icon buttons for Online, Play Offline, and Play vs Computer; the emoji picker appears only when Create or Join opens
- Create and Join sit side by side under Online; tap Online or Create again to collapse the panel
- Share, QR code, and Show link icon buttons replace the long visible invite URL; the link stays hidden until you ask for it
- QR codes are generated in the browser by a local module (`qrcode.js`), with no external service
- Difficulty picker shows only Easy, Medium, and Hard, stacked in one column and colored green, yellow, and red
- Create stays enabled after making a room, so the room panel can be reopened
- Changing the emoji after Create now updates the room, so the guest sees the piece the host picked

### Version 2.4.6

- Play vs Computer mode (Easy, Medium, Hard), rule-based, Hard never loses
- Offline pass-and-play mode for two players on one device
- Rematch requests in multiplayer (opponent answers Yes or No)
- Score tracker, room cleanup (delete on leave, 24-hour stale sweep), game timer, random starter
- Share Result button
- Slimmer game screen: no 'Starts first' block, no visible timer
- Stuck-turn fix: the starter animation can no longer overwrite the real turn, and taps are checked against the live room

### Version 2.3.1

- Full invite link sharing system with URL parameters
- Web Share API integration for mobile devices
- Animated SVG win line overlays
- Canvas confetti victory celebrations
- Smart UI feedback and button states
- Enhanced clipboard integration
- Player indicator active state highlights
- Improved mobile responsiveness

### Version 1.1.0

- Initial public release
- Basic multiplayer functionality
- Custom emoji selection
- Player perspective colors

***

## 👨‍💻 Author

**Steven Farless**

Built with ❤️ and lots of ☕

***

## 🙏 Acknowledgments

- **Firebase** - Real-time database infrastructure
- **canvas-confetti** - Victory celebration animations
- **Dracula Theme** - Color scheme inspiration
- **Open Source Community** - For continuous inspiration

***

**⭐ If you enjoy this game, please consider starring the repository!**
