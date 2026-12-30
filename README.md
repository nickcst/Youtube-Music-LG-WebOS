# Music TV for LG webOS

An unofficial `.ipk` that opens YouTube Music's TV interface on LG webOS TVs.

The app is a small launcher. It checks the connection, then opens Google's own
TV web app in its music mode (`https://www.youtube.com/tv?theme=m`). Browsing,
sign-in, playback, ads and Premium features all come from Google's page. This
project is not affiliated with or endorsed by Google or LG.

## Status

Tested in desktop Chromium with an LG TV user agent, not yet on a real TV. The
page identifies itself as the YouTube Music TV client, and the sign-in screen,
guest mode, remote keys and Back-to-exit work. **As a guest, Google returns the
regular YouTube menu.** The signed-in layout and playback are untested.

## Install

Prebuilt package: `dist/com.nickcst.musictv_1.0.0_all.ipk`

1. On the TV, install **Developer Mode** from the LG Content Store, sign in with
   an LG developer account, and turn on Dev Mode and Key Server.
2. On a computer on the same network, in this folder:

   ```sh
   npm install
   npx ares-setup-device        # add the TV: its IP, port 9922, user prisoner
   npx ares-novacom --device <tv> --getkey
   npx ares-install --device <tv> dist/com.nickcst.musictv_1.0.0_all.ipk
   npx ares-launch --device <tv> com.nickcst.musictv
   ```

Developer Mode sessions expire; extend the session in the Developer Mode app or
the TV removes sideloaded apps. On a rooted TV, Homebrew Channel avoids this.

## Differences from Android TV

- Expect music to stop when you leave the app: webOS normally suspends web apps
  in the background.
- No Google Assistant, Android TV home-screen rows or built-in Google Cast.
- Google controls the page and can change or withdraw it at any time.

## Develop

```sh
npm install
npm run build   # writes dist/*.ipk
npm test        # needs Playwright and Chromium
npm run icons   # regenerates the icons, needs Playwright
```

The address is in `app/config.js`.
