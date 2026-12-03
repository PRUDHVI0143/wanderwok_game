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

## Wildlife

Nine types appear in the wild: fox, deer, jay, tortoise, hare, boar, owl, moth and seal. Open **Field notes → Creature sketchbook** for their habitats. Look for owls and moths after dusk. Existing companions and earlier sketches carry over.

## Villages and island travel

Open the large Atlas with M or tap the minimap. Drag to pan, use + or − to zoom, and select **Center on me** to find your explorer. Expand **Travel destinations** beneath the map for fast travel. Kestrel Vale has a balloon to Cloudrest Isle. Reedglass Quay has a diving bell to the submerged Pearlwake Atoll. Each island has a return ride. Select Free hand, approach someone, and press E or tap Use to talk. Residents with a gold mark offer jobs. Field notes tracks each job, and the resident who offered it pays the reward. Traveling visitors rotate with the game day.

Cloudrest Isle and Pearlwake Atoll each have three landmarks to record. Ask the island caretaker for a chart, or open it from the atlas to mark your next stop. At level 7, follow the southwestern path on Pearlwake to the Temple of the Turning Tide. Open the east and west seals to reach the astrolabe.

Visit Crownreach from the atlas to trade with two merchants and take requests from three residents. Sell supplies or help residents to earn crowns. Your purse appears in the bag, and purchases, discoveries, temple progress and requests are saved with your account. Road, balloon, diving bell and boat journeys can be skipped.

The inn in each village is a free inn. Its guest bed, beds in cabins, and beds built at camp all play a sleep scene before the clock advances to dawn. Choose **Skip to dawn** to wake immediately.

## Source and hosting

The editable game files and media are in `dist/`. The private player API is in `worker/index.mjs`, the build script is in `scripts/build.mjs`, and the database schema migrations are in `drizzle/`. Run `npm test` for account, storage, market and temple checks. Run `npm run build` to generate the deployable Worker.

Hosted play uses Sites Sign in with ChatGPT and a D1 binding named DB. The host supplies the authenticated user identity to the Worker. The public landing page offers sign-in, and the player API requires an authenticated session. The local development login is only part of the loopback server. The ZIP contains game source and schema; player records stay in the database.

For a new account, the character screen offers a one-time import when an earlier Wanderwok browser save is available. In play, the client queues changes on the device between cloud writes. If two sessions save the same world, the older session can download its pending progress and reload the cloud version.
