# Assets

- `images/avatar.jpg` — profile photo
- `backgrounds/background.mp4` — optional background video
- `audio/` — reserved for a future music section
- `icons/` — custom SVG icons used by the page

## Discord profile

`index.html` contains the Discord user ID configured for this page. The profile uses Lanyard's public presence API to load the display name, username, avatar, and status. Join the [Lanyard Discord server](https://discord.gg/lanyard) to let Lanyard publish your presence; the site shows an unavailable state until the ID is monitored.

## Add friends

Edit `js/friends.js`. Add one object for each friend and fill in their Discord ID, the nickname you want shown, and your description:

```js
{ discordId: "123456789012345678", nickname: "My nickname", description: "A short note" }
```

Their Discord display name, username, avatar, and live status load from Lanyard. A Discord ID by itself cannot reveal another user's profile to a static page, so each friend needs to join Lanyard before those details can be shown. If Lanyard has no record, the page still shows your custom nickname and bio and links to their Discord profile.

The page uses a plain dark background until you add a video. To enable one, set `src="assets/backgrounds/background.mp4"` on the `#background-video` element in `index.html`.

## Spotify Canvas background

1. Connect Spotify in Discord under **User Settings → Connections → Spotify**. Turn on **Display Spotify as your status**.
2. Join the [Lanyard server](https://discord.gg/lanyard) using the Discord account whose ID is in `index.html`.
3. Deploy the [Spotify Canvas API](https://github.com/Paxsenix0/Spotify-Canvas-API) to Vercel and configure its required `SP_DC` environment variable in that API project. Keep the cookie in the API project's environment settings. It does not belong in this website.
4. Deploy this bio site to Vercel as a separate project. Its `api/canvas.js` route securely requests the Canvas lookup from the API project, so the browser can access the result from the same site.
5. Play Spotify while Discord is running. When Lanyard reports a track, the page requests that track's Canvas and plays the returned video as the background. The small status message at the bottom tells you if it is waiting, found no Canvas, or hit an API error.

For local use, open a terminal in the site folder and run `npm run dev`, then visit `http://localhost:3000`. This starts a small local web server and Canvas proxy. Opening `index.html` directly as a file cannot use the `/api/canvas` route.

The API project uses undocumented Spotify endpoints, as described in its README.
