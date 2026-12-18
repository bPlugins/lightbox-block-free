// The block's lightbox, built on Peekbox (github:bPlugins/peekbox).
// Block attributes keep their old (Fancybox) names, so saved blocks need no migration: they are mapped to Peekbox here.
import { __ } from '@wordpress/i18n';
import Peekbox from 'peekbox';
import 'peekbox/style.css';
import './peekbox.scss';
import { isCloudflareStream, manageVideo } from './utils/functions';
import { getAssetsUrl } from './utils/assetsUrl';
import { cssColor } from './utils/css';

/** Our own class and trigger attribute, so another plugin's Peekbox (or Fancybox) never restyles or captures this lightbox. */
export const LIGHTBOX_CLASS = 'lbbPeekbox';
export const GALLERY_ATTR = 'data-lbb-gallery';

// Toolbar: item counter; Zoom In / Zoom Out (Popup → Top Bar → Middle) and full screen; Slideshow / Thumbnails (Right) and close
// hasImage: the Right switches are for image galleries; video and audio popups have no slideshow (it would cut the video off) and always a close button
const toolbarOf = (middle = {}, right = {}, hasImage = true) => ({
    start: ['counter'],
    center: [middle.zoomIn && 'zoomIn', middle.zoomOut && 'zoomOut', 'fullscreen'].filter(Boolean),
    end: [hasImage && right.slideshow && 'slideshow', right.thumbs && 'thumbnails', (!hasImage || false !== right.close) && 'close'].filter(Boolean),
});

// Player controls: the ones set in Popup → Player Controls, between Plyr's large play button and volume / full screen
const PLAYER_CONTROLS = ['restart', 'rewind', 'play', 'fast-forward', 'progress'];
const plyrControlsOf = controls => ['play-large', ...PLAYER_CONTROLS.filter(key => controls?.[key]), 'volume', 'fullscreen'];

// Every word the viewer shows or reads out, in the site's language. {current}, {total} and {n} are filled in by Peekbox.
const labels = () => ({
    dialog: __('Gallery', 'lightbox-block'),
    hint: __('Use the arrow keys to move between items. Press Escape to close.', 'lightbox-block'),
    // translators: keep {current} and {total}; they become the item number and the item count.
    position: __('Item {current} of {total}', 'lightbox-block'),
    // translators: keep {current} and {total}; they become the item number and the item count.
    counter: __('{current} / {total}', 'lightbox-block'),
    close: __('Close', 'lightbox-block'),
    prev: __('Previous', 'lightbox-block'),
    next: __('Next', 'lightbox-block'),
    zoomIn: __('Zoom in', 'lightbox-block'),
    zoomOut: __('Zoom out', 'lightbox-block'),
    zoom: __('Zoom', 'lightbox-block'),
    reset: __('Reset', 'lightbox-block'),
    fullscreen: __('Full screen', 'lightbox-block'),
    exitFullscreen: __('Exit full screen', 'lightbox-block'),
    play: __('Play slideshow', 'lightbox-block'),
    pause: __('Pause slideshow', 'lightbox-block'),
    thumbnails: __('Thumbnails', 'lightbox-block'),
    // translators: keep {n}; it becomes the item number.
    goTo: __('Show item {n}', 'lightbox-block'),
    loading: __('Loading', 'lightbox-block'),
    video: __('Video', 'lightbox-block'),
    imageError: __('This image could not be loaded.', 'lightbox-block'),
    contentError: __('This item could not be shown.', 'lightbox-block'),
    elementMissing: __('The content for this item was not found on the page.', 'lightbox-block'),
});

// Cloudflare Stream iframes keep their URL in data-lbb-src until their item is shown, so nothing loads (or plays) early
const showFrames = item => item?.media?.querySelectorAll('iframe[data-lbb-src]').forEach(frame => {
    if (!frame.getAttribute('src') && isCloudflareStream(frame.dataset.lbbSrc)) {
        frame.src = frame.dataset.lbbSrc;
    }
});
const stopFrames = item => item?.media?.querySelectorAll('iframe[data-lbb-src]').forEach(frame => frame.removeAttribute('src'));

// Plyr's icon sprite and blank video ship with the plugin (assets/plyr/). Never Plyr's defaults on cdn.plyr.io: without
// the plugin's URL, no sprite and no blank video are loaded at all
const plyrAssets = () => {
    const assetsUrl = getAssetsUrl();
    return assetsUrl
        ? { iconUrl: `${assetsUrl}plyr/plyr.svg`, blankVideo: `${assetsUrl}plyr/blank.mp4` }
        : { loadSprite: false, iconUrl: '', blankVideo: '' };
};

// Video files and the audio player use Plyr, with the block's Controls settings
const setupPlayers = (item, controls) => {
    const Plyr = window.Plyr;
    if ('function' !== typeof Plyr || !item?.media || item.lbbPlayers) {
        return;
    }
    const plyrControls = plyrControlsOf(controls);
    const players = [];

    if ('video' === item.type) {
        const video = item.media.querySelector('video');
        if (video) {
            const player = new Plyr(video, {
                ...plyrAssets(),
                controls: plyrControls,
                fullscreen: { enabled: true, fallback: true, iosNative: true, container: null },
            });
            manageVideo(player);
            players.push(player);
        }
    }
    item.media.querySelectorAll('.lbb-audio-player').forEach(audio => {
        if (!audio.plyr) players.push(new Plyr(audio, { ...plyrAssets(), controls: plyrControls }));
    });

    // Dragging on a player's own controls must not swipe to the next item or close the viewer
    players.forEach(player => player.elements?.container?.setAttribute('data-peekbox-no-drag', ''));
    item.lbbPlayers = players;
};

const cleanup = viewer => viewer?.items?.forEach(item => {
    item.lbbPlayers?.forEach(player => player.destroy?.());
    item.lbbPlayers = null;
});

// The popup's colour and close button, as variables on the viewer (it sits in <body>, out of reach of Common/Style.js)
const paint = (viewer, popupTheme = {}) => {
    const el = viewer?.root;
    if (!el) return;
    const set = (prop, value) => (value || 0 === value) && el.style.setProperty(prop, String(value));
    const { color, closeIconColors = {}, closeIconHColor = {}, closeIconSize = {} } = popupTheme;

    set('--peekbox-backdrop', cssColor(color, '#000'));
    ['desktop', 'tablet', 'mobile'].forEach(device => {
        if (Number(closeIconSize[device]) > 0) set(`--lbb-close-${device}`, `${Number(closeIconSize[device])}px`);
    });
    set('--lbb-close-color', cssColor(closeIconColors.color));
    set('--lbb-close-bg', cssColor(closeIconColors.bg));
    set('--lbb-close-hover-color', cssColor(closeIconHColor.color));
    set('--lbb-close-hover-bg', cssColor(closeIconHColor.bg));
};

/** Peekbox options from a block's attributes. */
export const lightboxOptions = (attributes, id, hasImage = true) => {
    const { popupIconMiddle, popupIconRight, controls, popupTheme } = attributes;

    return {
        className: `${LIGHTBOX_CLASS} ${id}-lbb_modal_area lbb_modal_area`,
        groupAttr: GALLERY_ATTR,
        transition: 'fade',
        wheel: 'zoom',
        toolbar: toolbarOf(popupIconMiddle, popupIconRight, hasImage),
        thumbnails: { style: 'strip', open: true, minItems: 2 },
        slideshow: { interval: 3000, autostart: false },
        captions: true,
        // Captions are cleaned (they come from the block's items); the HTML items are markup this block rendered itself
        sanitize: (html, { field }) => ('caption' === field ? Peekbox.sanitizeHtml(html) : html),
        labels: labels(),
        on: {
            open: viewer => paint(viewer, popupTheme),
            load: (viewer, item) => {
                setupPlayers(item, controls);
                if (item === viewer.current) showFrames(item);
            },
            change: (viewer, item, previous) => {
                stopFrames(previous);
                showFrames(item);
            },
            destroy: cleanup,
        },
    };
};

// data-type the items were rendered with (Fancybox names) → Peekbox
const TYPES = { html5video: 'video', video: 'video', image: 'image' };

// The block's own hidden popups (audio player, Cloudflare Stream); no other markup becomes a popup
const POPUP_CLASSES = ['lbb-dialog-audio', 'lbbIframeHidden'];

/** One gallery item from a trigger link. The block's hidden popups are copied in as HTML. */
const itemFrom = (trigger, container) => {
    const { caption = '', thumbSrc, downloadSrc } = trigger.dataset;
    const item = { trigger, caption };
    if (thumbSrc) item.thumb = thumbSrc;

    const inline = trigger.getAttribute('data-src');
    const source = inline && /^#[\w-]+$/.test(inline) ? container.querySelector(inline) : null;
    if (source && POPUP_CLASSES.some(name => source.classList.contains(name))) {
        // A DOM copy, so attribute values stay escaped
        const copy = source.cloneNode(true);
        copy.removeAttribute('id');
        copy.classList.add('lbbPopupHtml');
        item.type = 'html';
        item.html = copy.outerHTML;
        return item;
    }

    item.src = trigger.getAttribute('href') || '';
    const type = TYPES[trigger.getAttribute('data-type')];
    if (type) item.type = type;
    if (downloadSrc) item.download = downloadSrc;
    return item;
};

// Each block's settings by id, for copies of its triggers outside the block: the "content" popup (view.js) shows a
// copy of the item's inner blocks, and a gallery among them has no click handler of its own there
const blocks = new Map();
const GROUP_SUFFIX = /-(gallery|audio-gallery|video-gallery|allDataGallery)$/;

/** Registers a block, and (once per document) opens the copies of its triggers. */
export const registerBlock = (id, attributes, doc) => {
    blocks.set(id, attributes);
    if (!doc || doc.lbbCopiesBound) return;
    doc.lbbCopiesBound = true;
    // A block's own triggers never get here: its container handler stops the click (Lightbox.js)
    doc.addEventListener('click', e => {
        const trigger = e.target.closest?.(`[${GALLERY_ATTR}]`);
        // Only copies shown in a "content" popup (view.js); nothing else on the page opens a block's lightbox
        const popup = trigger?.closest('.lbbChildSection');
        const blockId = trigger?.getAttribute(GALLERY_ATTR)?.replace(GROUP_SUFFIX, '');
        if (!popup || !blockId || e.defaultPrevented || !blocks.has(blockId)) return;
        e.preventDefault();
        openLightbox(trigger, popup, blocks.get(blockId), blockId);
    });
};

/**
 * Opens the gallery a trigger belongs to, at that trigger. Used on the front end and in the editor alike
 * (in the editor the block sits in an iframe, so Peekbox's own document listener never sees the click).
 */
export const openLightbox = (trigger, container, attributes, id) => {
    if (Peekbox.current()) return null;
    const group = trigger.getAttribute(GALLERY_ATTR);
    const triggers = [...container.querySelectorAll(`[${GALLERY_ATTR}]`)].filter(el => el.getAttribute(GALLERY_ATTR) === group);
    const list = triggers.includes(trigger) ? triggers : [trigger];

    // A Video item with a YouTube / Vimeo link plays in Peekbox's own embed
    const items = list.map(el => itemFrom(el, container));
    const start = Math.max(0, items.findIndex(item => item.trigger === trigger));

    return Peekbox.open(items, {
        ...lightboxOptions(attributes, id, items.some(item => 'html' !== item.type && 'video' !== item.type)),
        start,
        trigger,
    });
};
