// Tři motory přehrávání: vlastní zvuk (audio), YouTube (IFrame Player), Spotify (Web Playback SDK).
// Společné rozhraní: play(tile), pause(), resume(), stop(), position() a duration() → sekundy, playing,
// setVolume(0–1) (ztišení před obrazovkou Konec).
// Hlášení stavu přes onState(tileId, 'hraje' | 'pauza' | 'konec' | 'chyba', detail).
import { feedEnclosures, youtubeId, spotifyUri } from './trial.js';
import { spotifyNowPlaying } from './playing.js';
import { youtubePlayerVars, youtubeState, spotifyPlayBody, spotifyPlayResult, spotifyProgress } from './player.js';

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src;
    s.async = true;
    s.onload = resolve;
    s.onerror = () => reject(new Error(`nejde načíst ${src}`));
    document.head.appendChild(s);
  });
}

// --- Vlastní zvuk ---
export class AudioEngine {
  constructor(onState) {
    this.onState = onState;
    this.el = new Audio();
    this.el.preload = 'none';
    this.tile = null;
    this.el.addEventListener('playing', () => this.tile && this.onState(this.tile.id, 'hraje', ''));
    this.el.addEventListener('pause', () => this.tile && !this.el.ended && this.onState(this.tile.id, 'pauza', ''));
    // Dohráno: dětská obrazovka se vrátí k dlaždicím.
    this.el.addEventListener('ended', () => this.tile && this.onState(this.tile.id, 'konec', ''));
    this.el.addEventListener('error', () => this.tile && this.onState(this.tile.id, 'chyba', `audio: chyba ${this.el.error ? this.el.error.code : ''}`.trim()));
  }

  get playing() { return !this.el.paused && !this.el.ended; }

  async resolveUrl(tile) {
    if (tile.url) return tile.url;
    const res = await fetch(tile.feed, { cache: 'no-cache' });
    if (!res.ok) throw new Error(`podcast: RSS ${res.status}`);
    const urls = feedEnclosures(await res.text());
    if (!urls.length) throw new Error('podcast: v RSS není díl');
    return urls[0];
  }

  async play(tile) {
    this.tile = tile;
    // Adresa podcastu se dotáhne z RSS; ťuknutí platí v Chrome několik sekund, play() stihne.
    try {
      const url = await this.resolveUrl(tile);
      if (this.tile !== tile) return;
      this.el.src = url;
      await this.el.play();
    } catch (e) {
      this.onState(tile.id, 'chyba', String(e.message || e));
    }
  }

  pause() { this.el.pause(); }
  resume() { this.el.play().catch(() => {}); }
  stop() { this.el.pause(); this.el.removeAttribute('src'); this.el.load(); this.tile = null; }
  setVolume(v) { this.el.volume = Math.min(1, Math.max(0, v)); }
  async position() { return this.el.currentTime || 0; }
  async duration() { return Number.isFinite(this.el.duration) ? this.el.duration : 0; }
}

// --- YouTube ---
export class YouTubeEngine {
  constructor(onState, mountId) {
    this.onState = onState;
    this.mountId = mountId;
    this.player = null;
    this.tile = null;
    this.ready = null;
  }

  get playing() {
    return !!(this.player && this.player.getPlayerState && this.player.getPlayerState() === 1);
  }

  load() {
    if (this.ready) return this.ready;
    this.ready = new Promise((resolve, reject) => {
      window.onYouTubeIframeAPIReady = resolve;
      loadScript('https://www.youtube.com/iframe_api').catch(reject);
    });
    return this.ready;
  }

  async play(tile) {
    this.tile = tile;
    try {
      await this.load();
      const videoId = youtubeId(tile.url);
      if (!videoId) throw new Error('YouTube: odkaz bez videa');
      if (this.player) {
        this.player.loadVideoById(videoId);
        return;
      }
      await new Promise((resolve) => {
        this.player = new window.YT.Player(this.mountId, {
          host: 'https://www.youtube-nocookie.com',
          videoId,
          width: '100%',
          height: '100%',
          playerVars: youtubePlayerVars(location.origin),
          events: {
            onReady: (e) => { e.target.playVideo(); resolve(); },
            // Dohráno: zpátky na dlaždice dřív, než YouTube ukáže návrhy dalších videí.
            onStateChange: (e) => { const st = youtubeState(e.data); if (st && this.tile) this.onState(this.tile.id, st, ''); },
            onError: (e) => { if (this.tile) this.onState(this.tile.id, 'chyba', `YouTube: chyba ${e.data}`); resolve(); },
          },
        });
      });
    } catch (e) {
      this.onState(tile.id, 'chyba', String(e.message || e));
    }
  }

  pause() { if (this.player && this.player.pauseVideo) this.player.pauseVideo(); }
  resume() { if (this.player && this.player.playVideo) this.player.playVideo(); }
  stop() { if (this.player && this.player.stopVideo) this.player.stopVideo(); this.tile = null; }
  setVolume(v) { if (this.player && this.player.setVolume) this.player.setVolume(Math.round(Math.min(1, Math.max(0, v)) * 100)); }
  async position() { return this.player && this.player.getCurrentTime ? this.player.getCurrentTime() : 0; }
  async duration() { return this.player && this.player.getDuration ? this.player.getDuration() : 0; }
}

// --- Spotify ---
// getToken() vrací platný přístupový token nebo null (nepřihlášeno); onLogin() = rodič se musí přihlásit znovu.
export class SpotifyEngine {
  constructor(onState, getToken, onLogin = () => {}) {
    this.onState = onState;
    this.getToken = getToken;
    this.onLogin = onLogin;
    this.player = null;
    this.deviceId = null;
    this.tile = null;
    this.paused = true;
    this.ready = null;
  }

  get playing() { return !!this.tile && !this.paused; }

  fail(detail) { if (this.tile) this.onState(this.tile.id, 'chyba', `Spotify: ${detail}`); }

  needLogin(detail) { this.onLogin(); this.fail(detail); }

  // Přehrávač se připojí jednou; nepovede-li se, další ťuknutí zkusí připojení znovu.
  load() {
    if (this.ready) return this.ready;
    this.ready = new Promise((resolve, reject) => {
      const create = () => {
        const player = new window.Spotify.Player({
          name: 'Dětský přehrávač',
          getOAuthToken: (cb) => { this.getToken().then((t) => (t ? cb(t) : this.needLogin('přihlášení vypršelo'))); },
          volume: 0.8,
        });
        player.addListener('ready', ({ device_id: id }) => { this.deviceId = id; resolve(player); });
        player.addListener('not_ready', () => { this.deviceId = null; });
        player.addListener('initialization_error', ({ message }) => { this.fail(`prohlížeč nepodporuje (${message})`); reject(new Error(message)); });
        player.addListener('authentication_error', ({ message }) => { this.needLogin(`přihlášení (${message})`); reject(new Error(message)); });
        player.addListener('account_error', ({ message }) => { this.fail(`účet bez Premium (${message})`); reject(new Error(message)); });
        player.addListener('playback_error', ({ message }) => this.fail(`přehrávání (${message})`));
        player.addListener('player_state_changed', (state) => {
          if (!state) return;
          const was = this.paused;
          this.paused = state.paused;
          if (!this.tile) return;
          // Dohráno (Spotify to samo nehlásí): album skončilo, nebo Spotify pokračuje jinou hudbou.
          const prog = spotifyProgress(spotifyUri(this.tile.url), state, this.seen, this.last);
          this.seen = prog.seen;
          this.last = state;
          if (prog.ended) { this.onState(this.tile.id, 'konec', ''); return; }
          if (!state.paused) this.onState(this.tile.id, 'hraje', spotifyNowPlaying(state));
          else if (!was) this.onState(this.tile.id, 'pauza', '');
        });
        this.player = player;
        player.connect().then((ok) => { if (!ok) reject(new Error('nepřipojeno')); });
      };
      if (window.Spotify && window.Spotify.Player) { create(); return; }
      window.onSpotifyWebPlaybackSDKReady = create;
      loadScript('https://sdk.scdn.co/spotify-player.js').catch(reject);
    });
    this.ready.catch(() => { this.reset(); });
    return this.ready;
  }

  reset() {
    if (this.player) this.player.disconnect();
    this.player = null;
    this.deviceId = null;
    this.ready = null;
  }

  async send(token, body) {
    const res = await fetch(`https://api.spotify.com/v1/me/player/play?device_id=${encodeURIComponent(this.deviceId)}`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    return spotifyPlayResult(res.status);
  }

  async play(tile) {
    this.tile = tile;
    this.seen = false;
    this.last = null;
    // activateElement musí proběhnout přímo v ťuknutí (mobilní prohlížeče jinak nepustí zvuk).
    if (this.player && this.player.activateElement) this.player.activateElement();
    const body = spotifyPlayBody(spotifyUri(tile.url));
    if (!body) { this.fail('odkaz není album, playlist ani skladba Spotify'); return; }
    const token = await this.getToken();
    if (!token) { this.needLogin('nepřihlášeno – podrž zámek a v nastavení Spotify se přihlas'); return; }
    try {
      await this.load();
      if (this.player.activateElement) await this.player.activateElement();
      let result = await this.send(token, body);
      if (result === 'pripojit') {
        // Zařízení zmizelo (tablet spal): připojit znovu a zkusit jednou.
        this.reset();
        await this.load();
        result = await this.send(token, body);
      }
      if (result === 'prihlasit') this.needLogin('přihlášení vypršelo');
      else if (result !== 'ok') this.fail('spuštění se nepovedlo');
    } catch (e) {
      this.fail(String(e.message || e));
    }
  }

  pause() { if (this.player) this.player.pause(); }
  resume() { if (this.player) this.player.resume(); }
  stop() { if (this.player) this.player.pause(); this.tile = null; this.paused = true; }
  // Plná hlasitost Spotify ve stránce je 0,8 (jako při připojení).
  setVolume(v) { if (this.player && this.player.setVolume) Promise.resolve(this.player.setVolume(Math.min(1, Math.max(0, v)) * 0.8)).catch(() => {}); }
  async position() {
    if (!this.player) return 0;
    const s = await this.player.getCurrentState();
    return s ? s.position / 1000 : 0;
  }
  async duration() {
    if (!this.player) return 0;
    const s = await this.player.getCurrentState();
    return s ? s.duration / 1000 : 0;
  }
}
