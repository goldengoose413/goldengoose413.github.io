/* Golden Goose hub — offline service worker.
   Open goldengoose413.com once while online; this worker downloads the
   games and their music/videos in the background so they keep working
   with no connection (airplane mode, dead zones). */
var CACHE = 'gg-offline-v31';
var ASSETS = [
  '/',
  '/index.html', '/styles.css',

  /* light-look homepage assets (Dec 2026) */
  '/assets/hero-crop.webp',
  '/assets/la-reina-de-la-casa-cover.webp',
  '/assets/la-reina-teaser-clip.mp3',
  '/assets/con-sazon-cover.jpg',
  '/assets/con-sazon-cover-thumb.webp',
  '/assets/fonts/fonts.css',
  '/assets/thumbs/pr-street-festival.webp',
  '/assets/thumbs/goose-live-pr-1.webp',
  '/assets/thumbs/married-to-the-goose-web.webp',
  '/assets/thumbs/suavemente-street.webp',
  '/assets/thumbs/rooftop-reveal.webp',
  '/assets/thumbs/new-legend.webp',
  '/assets/thumbs/supra-golden-hour.webp',
  '/assets/thumbs/ride-with-the-goose.webp', '/assets/media-generation-recreate-the-hero-banner-of-th-0-b6123598-242f-4ded-b589-54698f3030ca.webp', '/assets/0AC2DF8D-588D-48CB-8072-607AD4BEEE37-photo-3D95A685-B9DC-4BB3-8C77-6122747C57D3.jpg', '/assets/2D42C61F-5AA5-4943-AF7B-3F5F6130F957-photo-FE07792C-AD6E-4F7E-B805-12AF043EDADD.jpg',
  '/receptionist/',
  '/receptionist/index.html',
  '/tabletracks/',
  '/tabletracks/index.html', '/rides/', '/rides/index.html', '/shop/', '/shop/index.html', '/burger/', '/burger/index.html',
  '/podcast/',
  '/podcast/index.html',
  '/nursery/',
  '/nursery/index.html',
  '/live/',
  '/live/index.html',
  '/live/posters/pr-street-festival.jpg',
  '/live/posters/goose-live-pr-1.jpg',
  '/live/posters/goose-live-pr-2.jpg',
  '/live/posters/goose-live-pr-3.jpg',
  '/live/posters/goose-live-solo-1.jpg',
  '/live/posters/goose-live-duet-1.jpg',
  '/live/posters/married-to-the-goose-web.jpg',
  '/live/posters/suavemente-street.jpg',
  '/music/',
  '/music/index.html',
  '/out-and-about/',
  '/out-and-about/index.html',
  '/out-and-about/posters/rooftop-reveal.jpg',
  '/out-and-about/posters/hidden-in-plain-sight.jpg',
  '/out-and-about/posters/new-legend.jpg',
  '/out-and-about/posters/supra-golden-hour.jpg',
  '/out-and-about/posters/supra-crowd.jpg',
  '/out-and-about/posters/aventador-neon-nights.jpg',
  '/out-and-about/posters/ballpark-goose.jpg',
  '/out-and-about/posters/ride-with-the-goose.jpg',
  '/golden-goose-puzzle.html',
  '/goose-runner.html',
  '/golden-goose-daily-trivia.html',
  '/golden-goose-crush.html',
  '/golden-goose-walls.html',
  '/kids-corner-golden-egg-tap.html',
  '/games/sunset-run/',
  '/games/sunset-run/index.html',
  '/games/goose/arena/index.html',
  '/games/goose/blocks.html',
  '/games/goose/kids.html',
  '/games/goose/match.html',
  '/games/goose/showdown/index.html',

  /* game code */
  '/games/goose/arena/app.js',
  '/games/goose/arena/ratings.js',
  '/games/goose/arena/styles.css',
  '/games/goose/arena/favicon.svg',
  '/games/goose/arena.js',
  '/games/goose/arena.css',
  '/games/goose/blocks.css',
  '/games/goose/blocks.js',
  '/games/goose/kids-game.js',
  '/games/goose/kids-levels.js',
  '/games/goose/match.css',
  '/games/goose/match.js',
  '/games/goose/golden-goose.svg',
  '/games/goose/showdown/game.js',
  '/games/goose/showdown/style.css',
  '/games/goose/showdown/game.js?v=chippy-2026-11-28',
  '/games/goose/showdown/style.css?v=overhaul-2026-11-19',

  /* Noah's album — the kids-game music (12 tracks) */
  '/money-build-it-again.mp3',
  '/money-dont-spend-it-all.mp3',
  '/money-goodnight-money.mp3',
  '/money-little-investor.mp3',
  '/money-money-train.mp3',
  '/money-needs-vs-wants.mp3',
  '/money-patience-pays.mp3',
  '/money-ringmasters-final-lesson.mp3',
  '/money-sharing-circle.mp3',
  '/money-smart-choices.mp3',
  '/money-try-again-tomorrow.mp3',
  '/money-waiting-game.mp3',
  '/golden-goose-intro-full.mp3',

  /* celebration + puzzle clips */
  '/daniel-noah-keep-trying.mp4',
  '/superstar-celebration.mp4',
  '/homerun-great-job.mp4',
  '/games/goose/media/videos/golden-goose-homerun.mp4',
  '/games/goose/media/videos/tetris-1.mp4',
  '/games/goose/media/videos/tetris-2.mp4',
  '/games/goose/media/videos/tetris-fifth.mp4',

  /* Circus Showdown — fight music + fighters */
  '/games/goose/showdown/music/fight-mix.mp3',
  '/games/goose/showdown/assets/fighter0.png',
  '/games/goose/showdown/assets/fighter2.png',
  '/games/goose/showdown/assets/fighter3.png',
  '/games/goose/showdown/assets/fighter4.png',
  '/games/goose/showdown/assets/fighter5.png',
  '/games/goose/showdown/assets/fighter6.png',
  '/games/goose/showdown/assets/fighter7.png',
  '/games/goose/showdown/assets/fighter8.png',
  '/games/goose/showdown/assets/fighter9.png',
  '/games/goose/showdown/assets/fighter10.png',
  '/games/goose/showdown/assets/fighter11.png',
  '/games/goose/showdown/assets/fighter12.png',
  '/games/goose/showdown/assets/fighter14.png',
  '/games/goose/showdown/assets/fighter18.png',
  '/games/goose/showdown/assets/fighter19.png'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) {
      return Promise.allSettled(
        ASSETS.map(function (url) {
          return fetch(url).then(function (res) {
            if (res.ok) return cache.put(url, res);
          }).catch(function () { /* one bad file never blocks the rest */ });
        })
      );
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        if (k.startsWith('gg-offline-') && k !== CACHE) return caches.delete(k);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return; /* fonts/analytics: network only */

  // Let online visitors see new hub releases. Keep the game library cache-first.
  var pages = ["/","/rides/","/tabletracks/","/families/","/burger/","/services/","/games/","/shop/","/receptionist/","/next-up-snack-co/","/out-and-about/","/live/","/nursery/","/podcast/","/follow/","/music/","/music/salsa-after-dark/","/music/out-of-the-box/","/music/daniels-circus-of-horrors/","/music/noahs-money-mastery-level-up/","/music/la-reina-de-la-casa/","/music/encore-volume-3/","/music/navidad-con-sazon/","/music/noahs-money-show/","/music/milton-vol-1/","/music/ringmaster-en-la-casa/"];
  var cleanPath = url.pathname.replace(/index\.html$/, '');
  if (pages.includes(cleanPath) || url.pathname.startsWith('/assets/')) {
    event.respondWith((async function () {
      var cache = await caches.open(CACHE);
      try {
        var response = await fetch(req, {cache:'no-cache'});
        if (response.ok && !response.redirected) {
          try { await cache.put(url.pathname, response.clone()); } catch (_) {}
        }
        return response;
      } catch (error) {
        var offline = await cache.match(url.pathname) || await cache.match(cleanPath+'index.html');
        if (offline) return offline;
        if (req.mode === 'navigate') return cache.match('/index.html');
        throw error;
      }
    })());
    return;
  }
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (res) {
        if (res.ok) {
          var copy = res.clone();
          caches.open(CACHE).then(function (cache) { cache.put(req, copy); });
        }
        return res;
      }).catch(function () {
        if (req.mode === 'navigate') {
          return caches.match('/index.html');
        }
        throw new Error('offline and not cached');
      });
    })
  );
});

