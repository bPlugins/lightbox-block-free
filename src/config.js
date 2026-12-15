// The block's lightbox, built on Peekbox (github:bPlugins/peekbox). Keep in sync with Pro's src/config.js.
// Block attributes keep their old (Fancybox) names, so saved blocks need no migration: they are mapped to Peekbox here.
import { __ } from '@wordpress/i18n';
import Peekbox from 'peekbox';
import 'peekbox/style.css';
import './peekbox.scss';
import { isCloudflareStream, manageVideo } from './utils/functions';

/** Our own class and trigger attribute, so another plugin's Peekbox (or Fancybox) never restyles or captures this lightbox. */
export const LIGHTBOX_CLASS = 'lbbPeekbox';
export const GALLERY_ATTR = 'data-lbb-gallery';

// Toolbar switches (popupIconLeft / Middle / Right) → Peekbox button names
const BUTTONS = {
    infobar: 'counter',
    zoomIn: 'zoomIn',
    zoomOut: 'zoomOut',
    toggle1to1: 'actualSize',
    rotateCCW: 'rotateLeft',
    rotateCW: 'rotateRight',
    flipX: 'flipH',
    flipY: 'flipV',
    fullscreen: 'fullscreen',
    toggleFS: 'fullscreen',
    download: 'download',
    slideshow: 'slideshow',
    thumbs: 'thumbnails',
    facebook: 'facebook',
    twitter: 'twitter',
    close: 'close',
};

const TRANSITIONS = { fade: 'fade', crossfade: 'fade', slide: 'slide', classic: 'slide' };
const WHEEL = { zoom: 'zoom', slide: 'navigate' };

// Plyr options that are ours, not Plyr control names
const NON_PLYR = ['skipTime', 'isHeart', 'isPlaybackSpeed'];

const buttonsOf = group => [...new Set(Object.keys(group || {}).filter(key => group[key] && BUTTONS[key]).map(key => BUTTONS[key]))];

const shareWindow = url => window.open(url, '', 'left=0,top=0,width=600,height=300,menubar=no,toolbar=no,resizable=yes,scrollbars=yes');
const pageUrl = () => encodeURIComponent(window.location.href);
const pageTitle = () => encodeURIComponent(document.title);
const svg = path => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;

const shareButtons = () => ({
    facebook: {
        label: __('Share on Facebook', 'lightbox-block'),
        icon: svg('<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>'),
        onClick: () => shareWindow(`https://www.facebook.com/sharer/sharer.php?u=${pageUrl()}&t=${pageTitle()}`),
    },
    twitter: {
        label: __('Share on X (Twitter)', 'lightbox-block'),
        icon: svg('<path d="M22 4.01c-1 .49-1.98.689-3 .99-1.121-1.265-2.783-1.335-4.38-.737S11.977 6.323 12 8v1c-3.245.083-6.135-1.395-8-4 0 0-4.182 7.433 4 11-1.872 1.247-3.739 2.088-6 2 3.308 1.803 6.913 2.423 10.034 1.517 3.58-1.04 6.522-3.723 7.651-7.742a13.84 13.84 0 0 0 .497-3.753c0-.249 1.51-2.772 1.818-4.013z"/>'),
        onClick: () => shareWindow(`https://twitter.com/intent/tweet?url=${pageUrl()}&text=${pageTitle()}`),
    },
});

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
    actualSize: __('Actual size', 'lightbox-block'),
    rotateLeft: __('Rotate left', 'lightbox-block'),
    rotateRight: __('Rotate right', 'lightbox-block'),
    flipH: __('Flip horizontally', 'lightbox-block'),
    flipV: __('Flip vertically', 'lightbox-block'),
    fullscreen: __('Full screen', 'lightbox-block'),
    exitFullscreen: __('Exit full screen', 'lightbox-block'),
    download: __('Download', 'lightbox-block'),
    play: __('Play slideshow', 'lightbox-block'),
    pause: __('Pause slideshow', 'lightbox-block'),
    thumbnails: __('Thumbnails', 'lightbox-block'),
    // translators: keep {n}; it becomes the item number.
    goTo: __('Show item {n}', 'lightbox-block'),
    loading: __('Loading', 'lightbox-block'),
    video: __('Video', 'lightbox-block'),
    page: __('Embedded page', 'lightbox-block'),
    imageError: __('This image could not be loaded.', 'lightbox-block'),
    contentError: __('This item could not be shown.', 'lightbox-block'),
    elementMissing: __('The content for this item was not found on the page.', 'lightbox-block'),
    frameBlocked: __('This page cannot be shown here.', 'lightbox-block'),
    openInTab: __('Open in a new tab', 'lightbox-block'),
});

// Cloudflare Stream iframes keep their URL in data-lbb-src until their item is shown, so nothing loads (or plays) early
const showFrames = item => item?.media?.querySelectorAll('iframe[data-lbb-src]').forEach(frame => {
    if (!frame.getAttribute('src') && isCloudflareStream(frame.dataset.lbbSrc)) {
        frame.src = frame.dataset.lbbSrc;
    }
});
const stopFrames = item => item?.media?.querySelectorAll('iframe[data-lbb-src]').forEach(frame => frame.removeAttribute('src'));

// Video files and the audio player use Plyr, with the block's Controls settings
const setupPlayers = (item, controls) => {
    const Plyr = window.Plyr;
    if ('function' !== typeof Plyr || !item?.media || item.lbbPlayers) {
        return;
    }
    const plyrControls = Object.keys(controls || {}).filter(key => controls[key] && !NON_PLYR.includes(key));
    const players = [];

    if ('video' === item.type) {
        const video = item.media.querySelector('video');
        if (video) {
            const player = new Plyr(video, {
                controls: plyrControls,
                fullscreen: { enabled: true, fallback: true, iosNative: true, container: null },
            });
            manageVideo(player);
            players.push(player);
        }
    }
    item.media.querySelectorAll('.lbb-audio-player').forEach(audio => {
        if (!audio.plyr) players.push(new Plyr(audio, { controls: plyrControls }));
    });

    // Dragging on a player's own controls must not swipe to the next item or close the viewer
    players.forEach(player => player.elements?.container?.setAttribute('data-peekbox-no-drag', ''));
    item.lbbPlayers = players;
};

const cleanup = viewer => viewer?.items?.forEach(item => {
    item.lbbPlayers?.forEach(player => player.destroy?.());
    item.lbbPlayers = null;
});

// The popup's colour, size and close button, as variables on the viewer (it sits in <body>, out of reach of Common/Style.js)
const paint = (viewer, popupTheme = {}) => {
    const el = viewer?.root;
    if (!el) return;
    const set = (prop, value) => (value || 0 === value) && el.style.setProperty(prop, String(value));
    const { color, size = {}, closeIconColors = {}, closeIconHColor = {}, closeIconSize = {} } = popupTheme;

    set('--peekbox-backdrop', color);
    ['desktop', 'tablet', 'mobile'].forEach(device => {
        if (Number.isFinite(Number(size[device])) && '' !== size[device]) set(`--lbb-popup-w-${device}`, `${Number(size[device])}%`);
        if (Number(closeIconSize[device]) > 0) set(`--lbb-close-${device}`, `${Number(closeIconSize[device])}px`);
    });
    set('--lbb-close-color', closeIconColors.color);
    set('--lbb-close-bg', closeIconColors.bg);
    set('--lbb-close-hover-color', closeIconHColor.color);
    set('--lbb-close-hover-bg', closeIconHColor.bg);
};

/** Peekbox options from a block's attributes. */
export const lightboxOptions = (attributes, id) => {
    const { popupIconLeft, popupIconMiddle, popupIconRight, thumb = {}, slideShow = {}, options = {}, controls, popupTheme, content = {} } = attributes;
    const start = buttonsOf(popupIconLeft);
    const center = buttonsOf(popupIconMiddle);
    const end = buttonsOf(popupIconRight);
    // Always a close button: a lightbox without one traps touch users
    if (![...start, ...center, ...end].includes('close')) end.push('close');

    return {
        className: `${LIGHTBOX_CLASS} ${id}-lbb_modal_area lbb_modal_area`,
        groupAttr: GALLERY_ATTR,
        transition: TRANSITIONS[options.transition] || 'fade',
        wheel: WHEEL[options.wheel] ?? false,
        toolbar: { start, center, end },
        buttons: shareButtons(),
        thumbnails: { style: 'modern' === thumb.type ? 'compact' : 'strip', open: false !== thumb.showOnStart, minItems: 2 },
        slideshow: { interval: Number(slideShow.timeout) > 0 ? Number(slideShow.timeout) : 3000, autostart: !!slideShow.playOnStart },
        captions: false !== content.lightboxCaption,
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
const TYPES = { html5video: 'video', video: 'video', image: 'image', iframe: 'iframe', pdf: 'pdf', html: 'html' };

/** One gallery item from a trigger link. Hidden popups (audio, Cloudflare Stream) are copied in as HTML. */
const itemFrom = (trigger, container) => {
    const { caption = '', thumbSrc, downloadSrc } = trigger.dataset;
    const item = { trigger, caption };
    if (thumbSrc) item.thumb = thumbSrc;

    const inline = trigger.getAttribute('data-src');
    const source = inline && /^#[\w-]+$/.test(inline) ? (container.querySelector(inline) || trigger.ownerDocument.querySelector(inline)) : null;
    if (source) {
        item.type = 'html';
        item.html = `<div class="${source.className} lbbPopupHtml">${source.innerHTML}</div>`;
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
        const blockId = trigger?.getAttribute(GALLERY_ATTR)?.replace(GROUP_SUFFIX, '');
        if (!blockId || e.defaultPrevented || !blocks.has(blockId)) return;
        e.preventDefault();
        openLightbox(trigger, trigger.closest('.ghbChildSection') || doc.body, blocks.get(blockId), blockId);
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

    return Peekbox.open(list.map(el => itemFrom(el, container)), {
        ...lightboxOptions(attributes, id),
        start: Math.max(0, list.indexOf(trigger)),
        trigger,
    });
};
