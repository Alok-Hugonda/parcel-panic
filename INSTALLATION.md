# Installation

## Requirements

Use Node.js 20.19+ in the 20.x line or Node.js 22.12+ and npm. Install Node from [the official website](https://nodejs.org/) before running the launchers. npm requires registry access for the initial setup. Gameplay after setup runs in the browser.

## Windows

From Command Prompt, double-click or run `install.bat` to install the locked dependencies, `start.bat` to launch Vite and open the browser, and `build.bat` to write the production build.

## macOS and Linux

From the project directory, run:

```sh
sh install.sh
sh start.sh
sh build.sh
```

Each launcher switches to the project directory automatically. The install script uses `npm ci`. The start and build scripts expect the dependencies to be installed.

## npm commands

| Command | Purpose |
| --- | --- |
| `npm install` | Install dependencies |
| `npm run dev` | Run the live development server |
| `npm run test` | Run scoring, gameplay, difficulty, storage, and ad fallback checks |
| `npm run build` | Write an optimized static build to `dist/` |
| `npm run preview` | Serve the production build locally |

## Troubleshooting

- **Node or npm is missing**. Install Node.js and reopen your terminal so the executable is on PATH.
- **The install cannot reach npm**. Check your connection and package-registry settings, then rerun the installation.
- **The browser shows a blank page after opening the HTML directly**. Use the Vite preview server or static HTTP hosting. Browser module loading can fail on a `file://` URL.
- **The port is already in use**. Use the actual URL Vite prints. It will try another port.
- **No audio**. Start the game with a click or tap, then check the speaker button and volume controls. Browser autoplay rules require an interaction.
- **The game cannot save records**. Allow local storage for the current origin. Different ports, profiles, and deployment domains maintain separate records.

See [README.md](README.md) for controls, customization, and deployment instructions.
