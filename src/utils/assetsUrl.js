// URL of the plugin's assets/ folder. First from the bpllbMediaUrlId localisation (printed with plyr.min.js), read when
// needed, so it works with combined or deferred JavaScript. Pages cached before an update lack that value: then the URL
// of this bundle (build/*.js, read while it first runs, when document.currentScript points at it) or of plyr.min.js is
// used. '' when none is found; callers then load nothing from elsewhere.
const fromScripts = (() => {
    try {
        if ('undefined' === typeof document) {
            return '';
        }
        const own = document.currentScript?.src || '';
        if (/\/build\/[^/]+\.js/.test(own)) {
            return new URL('../assets/', own).href;
        }
        const plyr = [...document.scripts].find(script => /\/assets\/js\/plyr\.min\.js/.test(script.src))?.src;
        return plyr ? new URL('../', plyr).href : '';
    } catch {
        return '';
    }
})();

export const getAssetsUrl = () => {
    const localised = 'undefined' !== typeof window ? window.bpllbMediaUrlId?.assetsUrl : '';
    if ('string' === typeof localised && /^https?:\/\//.test(localised)) {
        return localised.endsWith('/') ? localised : `${localised}/`;
    }
    return fromScripts;
};
