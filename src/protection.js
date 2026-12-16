// Image Protection front end (inc/ImageProtection.php). Keep in sync with Pro's src/protection.js (Pro also draws the Watermark).
// Protection is a deterrent: it blocks the easy ways to save an image, not screenshots or developer tools.
// Each block carries its settings in data-lbb-guard ({ protect }); Auto Lightbox images use the site settings (window.bpllbGuard).
import './protection.scss';

// window.lbbGuard: pages cached before 1.4.0 print the old name
const site = window.bpllbGuard || window.lbbGuard || {};
const BLOCK = '.wp-block-lbb-lightbox';
const AUTO = '[data-lbb-auto^="lbb-auto-"]';
const MODAL_SUFFIX = '-lbb_modal_area'; // src/config.js gives a block's lightbox the class `${blockId}-lbb_modal_area`
const OWNER = `${BLOCK}, .lbbItemContent, .peekbox, ${AUTO}`;

const guards = new WeakMap();
const guardOfBlock = block => {
    if (!block) return null;
    if (!guards.has(block)) {
        let guard = null;
        try {
            guard = JSON.parse(block.dataset.lbbGuard || 'null');
        } catch (e) {
            guard = null;
        }
        guards.set(block, guard || {});
    }
    return guards.get(block);
};

const blockById = id => {
    const el = id ? document.getElementById(id) : null;
    return el?.matches(BLOCK) ? el : null;
};

// Settings for whatever holds this node: a block, one of its content items, a lightbox, or an Auto Lightbox image
const guardOf = node => {
    const owner = node?.closest?.(OWNER);
    if (!owner) return null;
    if (owner.matches(BLOCK)) return guardOfBlock(owner);
    if (owner.matches('.lbbItemContent')) return guardOfBlock(blockById(owner.id.replace(/-content-\d+$/, '')));
    if (owner.matches(`.lbbAutoLightbox, ${AUTO}`)) return site;
    const blockClass = [...owner.classList].find(c => c.endsWith(MODAL_SUFFIX));
    return blockClass ? guardOfBlock(blockById(blockClass.slice(0, -MODAL_SUFFIX.length))) : null;
};

// A link around a thumbnail counts too: with the image undraggable, the browser drags the link (full-size URL) instead
const MEDIA = 'img, picture, video, audio';
const mediaOf = target => target?.closest?.(MEDIA) || (target?.matches?.('a') ? target.querySelector(MEDIA) : null);

document.addEventListener('contextmenu', e => {
    const media = mediaOf(e.target);
    if (media && guardOf(media)?.protect?.rightClick) e.preventDefault();
});

document.addEventListener('dragstart', e => {
    const media = mediaOf(e.target);
    if (media && guardOf(media)?.protect) e.preventDefault();
});

// Native players: no "Download" in their menu. loadstart doesn't bubble, so it is caught on the way down.
document.addEventListener('loadstart', e => {
    const media = e.target;
    if (('VIDEO' === media.tagName || 'AUDIO' === media.tagName) && guardOf(media)?.protect?.download) {
        media.setAttribute('controlslist', 'nodownload');
    }
}, true);

// CSS hooks: drag / long-press menu off
const decorate = (el, guard) => {
    const { protect } = guard || {};
    el.classList.toggle('lbbNoDrag', !!protect);
    el.classList.toggle('lbbNoCallout', !!protect?.rightClick); // iOS long-press; Android long-press fires contextmenu (above)
};

document.querySelectorAll(BLOCK).forEach(block => decorate(block, guardOfBlock(block)));
document.querySelectorAll('.lbbItemContent').forEach(item => decorate(item, guardOf(item)));
if (site.protect) {
    document.querySelectorAll(AUTO).forEach(el => decorate(el, site));
}

// Lightboxes: Peekbox adds its <dialog> to <body> on open, with the block's class already on it (or Auto Lightbox's); the observer stays in case it arrives later
const onLightbox = container => {
    const apply = () => {
        const guard = guardOf(container);
        if (guard) decorate(container, guard);
        return !!guard;
    };
    if (apply()) return;
    const watch = new MutationObserver(() => apply() && watch.disconnect());
    watch.observe(container, { attributes: true, attributeFilter: ['class'] });
    setTimeout(() => watch.disconnect(), 2000);
};

new MutationObserver(records => records.forEach(record => record.addedNodes.forEach(node => {
    if (1 === node.nodeType && node.classList.contains('peekbox')) onLightbox(node);
}))).observe(document.body, { childList: true });
