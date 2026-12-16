// Auto Lightbox front end: opens core Image / Gallery images tagged by inc/AutoLightbox.php. No React, Peekbox only.
import Peekbox from 'peekbox';
import 'peekbox/style.css';
import './auto-lightbox.scss';

const ATTR = 'data-lbb-auto';
const SELECTOR = `[${ATTR}^="lbb-auto-"]`;
// window.lbbAutoLightboxL10n: pages cached before 1.4.0 print the old name
const l10n = window.bpllbAutoLightboxL10n || window.lbbAutoLightboxL10n || {};

const escapeHtml = text => String(text).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Caption: the figure's figcaption (already filtered post content), else the image alt as plain text
const captionOf = (el, img) => {
    // Image / Gallery blocks and [caption]: <figure><figcaption>; [gallery]: .gallery-item .gallery-caption (<figcaption> or <dd>)
    const figcaption = el.closest('figure, .gallery-item')?.querySelector('figcaption, .gallery-caption');
    if (figcaption && figcaption.textContent.trim()) {
        return figcaption.innerHTML;
    }
    return img?.alt ? escapeHtml(img.alt) : '';
};

const toSlide = el => {
    const img = 'IMG' === el.tagName ? el : el.querySelector('img');
    return {
        src: 'A' === el.tagName ? el.getAttribute('href') : el.dataset.lbbSrc,
        type: 'image',
        thumb: img ? img.currentSrc || img.src : undefined,
        alt: img?.alt || '',
        caption: captionOf(el, img),
        trigger: el,
    };
};

// Every word the viewer shows or reads out, from PHP (inc/AutoLightbox.php) in the site's language
const labels = () => l10n.labels || {};

const open = el => {
    if (Peekbox.current()) return;
    const group = el.getAttribute(ATTR);
    const items = [...document.querySelectorAll(SELECTOR)].filter(item => item.getAttribute(ATTR) === group);
    Peekbox.open(items.map(toSlide), {
        start: Math.max(0, items.indexOf(el)),
        trigger: el,
        className: 'lbbAutoLightbox',
        groupAttr: ATTR,
        // Captions come from post content (figcaption) or the alt text: cleaned all the same
        sanitize: true,
        labels: labels(),
    });
};

// An <img> we tagged but a theme wrapped in a link of its own (e.g. a featured image linked to the post): the link wins
const isWrapped = el => 'IMG' === el.tagName && !!el.closest('a[href]');

const targetOf = node => {
    const el = node.closest?.(SELECTOR);
    return el && !isWrapped(el) ? el : null;
};

document.addEventListener('click', e => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
    }
    const el = targetOf(e.target);
    if (!el) {
        return;
    }
    e.preventDefault();
    open(el);
});

// Images with no link are not focusable: make them reachable and openable from the keyboard
const makeAccessible = () => {
    document.querySelectorAll(`img${SELECTOR}`).forEach(img => {
        if (img.hasAttribute('tabindex') || isWrapped(img)) return;
        img.setAttribute('tabindex', '0');
        img.setAttribute('role', 'button');
        if (!img.getAttribute('aria-label')) {
            img.setAttribute('aria-label', img.alt ? (l10n.openNamed || '%s, open in lightbox').replace('%s', img.alt) : (l10n.open || 'Open image in lightbox'));
        }
    });
};

document.addEventListener('keydown', e => {
    if ('Enter' !== e.key && ' ' !== e.key) return;
    const el = e.target.closest?.(`img${SELECTOR}`);
    if (!el || isWrapped(el)) return;
    e.preventDefault();
    open(el);
});

if ('loading' === document.readyState) {
    document.addEventListener('DOMContentLoaded', makeAccessible);
} else {
    makeAccessible();
}
