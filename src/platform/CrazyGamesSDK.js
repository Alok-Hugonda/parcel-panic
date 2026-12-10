export class CrazyGamesSDK {
  constructor(sdk = globalThis.CrazyGames?.SDK, allowAds = false) {
    this.sdk = sdk;
    this.allowAds = allowAds;
    this.ready = false;
  }

  async init() {
    if (!this.sdk) return;
    try {
      await this.sdk.init();
      this.ready = this.sdk.environment !== 'disabled';
    } catch { this.ready = false; }
  }

  send(method) {
    if (!this.ready) return;
    try { void Promise.resolve(this.sdk.game[method]?.()).catch(() => {}); } catch { /* Play locally on SDK errors. */ }
  }

  get adsAvailable() {
    return this.ready && this.allowAds && this.sdk.environment === 'crazygames' && Boolean(this.sdk.ad?.requestAd);
  }

  async ad(type, onStart) {
    if (!this.adsAvailable || this.pending) return false;
    this.pending = true;
    try {
      return await new Promise(resolve => {
        const watchdog = setTimeout(() => finish(false), 120000);
        const finish = success => { clearTimeout(watchdog); resolve(success); };
        const callbacks = { adStarted: onStart, adError: () => finish(false), adFinished: () => finish(true) };
        try {
          void Promise.resolve(this.sdk.ad.requestAd(type, callbacks)).catch(() => finish(false));
        } catch { finish(false); }
      });
    } finally {
      this.pending = false;
    }
  }
}
