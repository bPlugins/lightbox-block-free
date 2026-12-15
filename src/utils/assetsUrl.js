// URL of the plugin's assets/ folder, worked out from the URL of the bundle running this code (build/*.js), read while it
// first runs: document.currentScript only points at the bundle then. No inline global is needed, so pages cached before
// an update keep working. Falls back to plyr.min.js (assets/js/), which loads with the block. '' when neither is found.
const fromScript = () => {
    if ('undefined' === typeof document) {
        return '';
    }
    const own = document.currentScript?.src || '';
    if (/\/build\/[^/]+\.js/.test(own)) {
        return new URL('../assets/', own).href;
    }
    const plyr = [...document.scripts].find(script => /\/assets\/js\/plyr\.min\.js/.test(script.src))?.src;
    return plyr ? new URL('../', plyr).href : '';
};

export const assetsUrl = (() => {
    try {
        return fromScript();
    } catch {
        return '';
    }
})();
