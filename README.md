# YouTube Music launcher for LG webOS (unofficial)

**[See the website](https://nickcst.github.io/Youtube-Music-LG-WebOS/)**, with a player you can try and the download.

An unofficial `.ipk` that opens the Music section of YouTube's TV app on LG
webOS TVs. The launcher checks the connection, then opens Google's own page.
Browsing, sign-in, playback, ads and Premium features all come from that page.
This project is not affiliated with or endorsed by Google or LG.

## What it changes

- The first launch opens YouTube's sign-in screen; later launches open Music.
- The left menu shows only Home (YouTube's Music page), Search, YouTube Music's library,
  Charts and Podcasts,
  plus your account and Settings. Charts has YouTube Music's own playlists: Top 100
  songs (weekly) and Trending music videos (daily), for your country and worldwide,
  as numbered lists with shorter titles. Library has your playlists,
  albums and liked songs, and needs you to be signed in.
  Edit `MENU` in `app/webOSUserScripts/userScript.js` to change it.
- YouTube's Home and Subscriptions pages show Music instead.
- Search shows rows of songs, artists, albums, playlists and podcasts. It adds "song" to what
  you type for the songs, unless it already has a word like "album" or "mix". Albums
  are playlists on YouTube, picked by their names. Your own playlists are in Library.
  Put "podcast" in the search to get podcasts and their episodes instead of music.
- Searching opens the TV's own keyboard instead of YouTube's. Go back to the search field with Up
  from the first suggestion, and press OK to write something else.
- Shorts are removed everywhere, and so are the suggestions under a playing
  video. Songs from the playlist you're playing stay.
- When YouTube plays only the audio, the queue is a list beside the cover. Up from the
  progress bar or Down from the buttons goes to it, and Left goes back to the buttons.
  The title and buttons stay on the screen, also between songs, and what you had
  selected stays selected. Back leaves the player.
- An album gets one big cover beside its name and songs, which have numbers instead of covers.
- A button beside the thumbs up hides the list: the cover grows, with the song, artist and
  album beside it. Going down still brings up the list. It stays that way until you change it.
- Shuffle and Repeat are beside Previous and Next. Shuffle is only on or off: the list keeps
  its order, and the app picks the next song from it at random.
- Whether you play songs with or without video is remembered for the next songs and
  the next launch. The other version is loaded while you listen, so switching is quicker.
  A song that has started is never replaced: without video, a music video gets a cover.
- Without video, only the sound is loaded, in the same quality as with video. The TV then doesn't
  have to get a hidden picture ready, so songs start sooner. Turning video on loads the picture
  and goes on from the same place. Seamless switching needs both, so it always loads the picture.
- Without video, the player opens as soon as you press OK on a song. Lyrics come without
  YouTube's extra second.
- Settings has Seamless switching, off until you turn it on: the next songs then play their
  music video, and turning video off only puts the cover over it, so the music never stops.
  It uses more data, and songs take seconds longer to start. The quality stays as YouTube chooses it. Albums keep their own versions.
- The music goes on while you browse the app. What plays is in the left menu, under your
  account: its cover with moving bars, and how far the song is around it. Up from Home selects it.
  OK goes back to the player, and Right goes to its pause button. Playlists and artists have no
  left menu; there it's in the corner, with Left or Up from the page's first button.
  You can also click it. The remote's play, pause, next, previous and stop buttons work too.
- The left menu also opens when you point at it.
- Settings has Smooth animations: pages and lists glide, and pages you've been to open quicker.
  YouTube turns this off on every LG TV to save memory. It's on for webOS 22 (Chrome 87) and
  newer, and off on older TVs until you turn it on. A change applies the next time the app opens.
- Pages are asked for while you're still on their tile or menu entry, and kept for five minutes,
  so they open without the wait. Liking a song or changing a playlist has them asked for again.
- Settings has Load times: for 15 seconds after a song or page opens, it shows how long that took
  and what it waited for. It's off until you turn it on.
  In the player it also shows how long it takes to move between buttons.
- Settings has Sound first, a test: with video on, the music starts with the cover while the TV
  gets its video decoder going, and the picture takes over without a break. It's the same sound,
  loaded once. If the two don't line up twice in a row, it stops trying until you turn it on again.
- Settings has a Liquid Glass theme: off, only in the player, or everywhere. It's off
  until you choose. Its background comes from the cover you're on.
- The names it adds are in the TV's language, or English if there's no translation.
  To fix or add one, edit `app/webOSUserScripts/userScript.js` and `app/text.js`.
- Red opens Music and Yellow opens Library.

All but the first of these rely on an undocumented webOS feature that runs the
app's script inside the page. On a TV that ignores it, or if YouTube changes its
format, you get the regular menu and search. The script doesn't block ads; YouTube
Premium removes them once you sign in.

## Limits

- This is YouTube's Music section, not the YouTube Music app from Android TV.
  Google's TV page has a music mode
  (`theme=m`), but after the first launch it only shows a "Ready to cast" screen.
- The Cast button on a phone opens the TV's built-in YouTube app. webOS decides
  that, and a sideloaded app can't change it.
- Expect music to stop when you leave the app for another one or the TV's home screen: webOS normally suspends web apps
  in the background.
- After a single video ends, YouTube still picks what plays next, and that may not
  be music. Turn off Autoplay in YouTube's settings, or play from a playlist.
- Signed out, the Music section can be empty until you sign in.
- Signed-in browsing and playback have not been tested by the developer.

## Install

Prebuilt package: `dist/com.nickcst.musictv_1.28.0_all.ipk`

1. On the TV, install **Developer Mode** from the LG Content Store, sign in with
   an LG developer account, and turn on Dev Mode and Key Server.
2. On a computer on the same network, in this folder:

   ```sh
   npm install
   npx ares-setup-device        # add the TV: its IP, port 9922, user prisoner
   npx ares-novacom --device <tv> --getkey
   npx ares-install --device <tv> dist/com.nickcst.musictv_1.28.0_all.ipk
   npx ares-launch --device <tv> com.nickcst.musictv
   ```

Developer Mode sessions expire; extend the session in the Developer Mode app or
the TV removes sideloaded apps. On a rooted TV, Homebrew Channel avoids this.

## Develop

```sh
npm install
npm run build   # writes dist/*.ipk
npm test        # tests this launcher, needs Playwright and Chromium
npm run icons   # regenerates the icons, needs Playwright
```

To publish the versions in `dist` that have no release yet, press **Run workflow** under
Actions > Publish releases on GitHub.

The address is in `app/config.js`. The icons are cropped
from `assets/logo.png`.

## License

The code is under the [MIT License](LICENSE). That doesn't cover the YouTube Music
name and logo, including the icons made from it: those are Google's trademarks.
