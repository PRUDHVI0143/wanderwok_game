# Wanderwok

Wanderwok is an open-world browser adventure. Players sign in, enter the welcome screen, then choose a male or female explorer, name, skin tone, hair color, coat, scarf and headwear. Their name, look, inventory, experience, companions and world are saved under their account.

## Play locally

Use Node.js 22.16 or newer. From the extracted project folder, run:

```sh
npm start
```

Open http://127.0.0.1:3000 and select **Local development login**. The loopback-only server creates a local explorer and saves to `.wanderwok-local/players.sqlite`. Restarting the server preserves the adventure. Press Ctrl+C to stop it. The local server uses Node's built-in SQLite and needs no npm install.

## Play on a phone

Drag the lower-left joystick and tap the right-side action buttons. On a keyboard use WASD or arrows, Shift to run, Space to jump, E to interact and I for the bag. Open the player's name above Field notes to check cloud save status, save immediately or sign out. To change your explorer's appearance, return to the welcome screen and continue your adventure.

## Source and hosting

The editable game files and media are in `dist/`. The private player API is in `worker/index.mjs`, the build script is in `scripts/build.mjs`, and the database schema migrations are in `drizzle/`. Run `npm test` for storage and account-isolation checks. Run `npm run build` to generate the deployable Worker.

Hosted play uses Sites Sign in with ChatGPT and a D1 binding named DB. The host supplies the authenticated user identity to the Worker. The public landing page offers sign-in, and the player API requires an authenticated session. The local development login is only part of the loopback server. The ZIP contains game source and schema; player records stay in the database.

For a new account, the character screen offers a one-time import when an earlier Wanderwok browser save is available. In play, the client queues changes on the device between cloud writes. If two sessions save the same world, the older session can download its pending progress and reload the cloud version.
