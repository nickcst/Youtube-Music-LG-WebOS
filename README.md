# YouTube Music launcher for LG webOS (unofficial)

An unofficial `.ipk` that opens the Music section of YouTube's TV app on LG
webOS TVs. The launcher checks the connection, then opens Google's own page.
Browsing, sign-in, playback, ads and Premium features all come from that page.
This project is not affiliated with or endorsed by Google or LG.

## Limits

- This is YouTube's Music section, not the YouTube Music app from Android TV.
  The regular YouTube menu is still there. Google's TV page has a music mode
  (`theme=m`), but after the first launch it only shows a "Ready to cast" screen.
- The Cast button on a phone opens the TV's built-in YouTube app. webOS decides
  that, and a sideloaded app can't change it.
- Expect music to stop when you leave the app: webOS normally suspends web apps
  in the background.
- Signed out, the Music section can be empty until you sign in.
- Signed-in browsing and playback have not been tested by the developer.

## Install

Prebuilt package: `dist/com.nickcst.musictv_1.1.1_all.ipk`

1. On the TV, install **Developer Mode** from the LG Content Store, sign in with
   an LG developer account, and turn on Dev Mode and Key Server.
2. On a computer on the same network, in this folder:

   ```sh
   npm install
   npx ares-setup-device        # add the TV: its IP, port 9922, user prisoner
   npx ares-novacom --device <tv> --getkey
   npx ares-install --device <tv> dist/com.nickcst.musictv_1.1.1_all.ipk
   npx ares-launch --device <tv> com.nickcst.musictv
   ```

Developer Mode sessions expire; extend the session in the Developer Mode app or
the TV removes sideloaded apps. On a rooted TV, Homebrew Channel avoids this.

## Develop

```sh
npm install
npm run build   # writes dist/*.ipk
npm test        # needs Playwright and Chromium
npm run icons   # regenerates the icons, needs Playwright
```

The address is in `app/config.js`. The icons are cropped
from `assets/logo.png`. The YouTube Music name and logo are Google's trademarks.
