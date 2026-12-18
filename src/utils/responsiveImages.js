import { createContext, useContext, useEffect, useMemo, useRef, useState } from '@wordpress/element';

import { cssColor } from './css';

// Per-block data: srcset map + lazy flag from render.php (data-responsive), loaded effect / icon from the lazyLoad attribute.
// Editor gets no map, so grid images keep their saved URL there.
const ResponsiveContext = createContext({ lazy: false, aboveFold: false, images: {}, effect: 'none', loadingIcon: false, placeholder: 'none', placeholderColor: '', cropPosition: 'center center', distance: 200, delay: 0 });

// Loading icon: a spinner (_loading-icons.scss)
const LoadingIcon = () => <span className='lbbSpinner lbbSpinner-spinner' aria-hidden='true' />;

// The 9 positions of the Crop Position grid; any other saved value uses the centre
const CROP_POSITIONS = ['left top', 'center top', 'right top', 'left center', 'center center', 'right center', 'left bottom', 'center bottom', 'right bottom'];

// Loaded effects that have styles (_lazy-effects.scss); any other saved value uses the default
const EFFECTS = ['none', 'fadeIn', 'zoomIn', 'slideUp', 'blurIn'];

export const LAZY_DEFAULTS = { enabled: true, distance: 200, delay: 0, thumbSize: 'large', effect: 'fadeIn', loadingIcon: false, placeholder: 'none', placeholderColor: '#f0f0f1', cropPosition: 'center center', webp: false };

// Block's lazyLoad holds only its overrides; the defaults above fill the rest.
// The block stores only the options it changed; an empty {} default reaches the editor as [] via PHP, so arrays count as "nothing changed"
export const lazyOverrides = (lazyLoad) => (lazyLoad && 'object' === typeof lazyLoad && !Array.isArray(lazyLoad)) ? lazyLoad : {};
export const getLazyLoad = (lazyLoad) => ({ ...LAZY_DEFAULTS, ...lazyOverrides(lazyLoad) });

// Shown until the image is near the viewport, so the real file is not requested
const BLANK_IMG = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

// One shared IntersectionObserver per load distance
const observers = {};
const observeNear = (el, distance, onNear) => {
    if (typeof IntersectionObserver === 'undefined') {
        onNear();
        return () => { };
    }
    if (!observers[distance]) {
        const callbacks = new Map();
        const io = new IntersectionObserver(entries => entries.forEach(entry => {
            const cb = entry.isIntersecting && callbacks.get(entry.target);
            if (cb) {
                callbacks.delete(entry.target);
                io.unobserve(entry.target);
                cb();
            }
        }), { rootMargin: `${distance}px` });
        observers[distance] = { io, callbacks };
    }
    const { io, callbacks } = observers[distance];
    callbacks.set(el, onNear);
    io.observe(el);

    return () => {
        callbacks.delete(el);
        io.unobserve(el);
    };
}

export const ResponsiveProvider = ResponsiveContext.Provider;

export const parseResponsive = (raw) => {
    try {
        const data = JSON.parse(raw || '{}');
        return { lazy: !!data?.lazy, images: (data?.images && typeof data.images === 'object') ? data.images : {} };
    } catch (e) {
        return { lazy: false, images: {} };
    }
}

// Adds the block's loaded effect / loading icon settings on top of the map (used by Lightbox.js in editor + front end)
export const LazyLoadProvider = ({ lazyLoad, children }) => {
    const parent = useContext(ResponsiveContext);
    const { effect, loadingIcon, placeholder, placeholderColor, cropPosition, distance, delay } = getLazyLoad(lazyLoad);
    const value = useMemo(() => ({
        // Placeholder: none or a color box
        ...parent, effect: EFFECTS.includes(effect) ? effect : LAZY_DEFAULTS.effect, loadingIcon: !!loadingIcon, placeholder: 'color' === placeholder ? 'color' : 'none', placeholderColor, cropPosition, distance: Math.max(0, parseInt(distance, 10) || 0), delay: Math.max(0, parseInt(delay, 10) || 0)
    }), [parent, effect, loadingIcon, placeholder, placeholderColor, cropPosition, distance, delay]);

    return <ResponsiveProvider value={value}>{children}</ResponsiveProvider>
}

// Lightbox file for an image item: its WebP copy when one is served, else the original URL
export const useFullLookup = () => {
    const { images } = useContext(ResponsiveContext);
    return (url) => (url && !Array.isArray(images) && images[url]?.full) || url;
}

// Small (thumbnail size) URL for a grid image, for lists like the lightbox's thumbnail strip
export const useThumbLookup = () => {
    const { images } = useContext(ResponsiveContext);
    return (url) => (url && !Array.isArray(images) && images[url]?.thumb) || url;
}

// A content popup shows an HTML copy of its hidden inner blocks, where lazy images still hold the blank placeholder: load them now
export const loadCopiedImages = (root) => {
    root.querySelectorAll('img[data-lbb-src]').forEach(img => {
        const reveal = () => {
            img.classList.add('is-loaded');
            img.parentElement?.querySelectorAll('.lbbSpinner').forEach(el => el.remove());
            setTimeout(() => img.parentElement?.querySelectorAll('.lbbPlaceholder').forEach(el => el.remove()), 700);
        };
        img.addEventListener('load', reveal, { once: true });
        img.addEventListener('error', reveal, { once: true });
        if (img.dataset.lbbSrcset) {
            img.srcset = img.dataset.lbbSrcset;
            if (img.dataset.lbbSizes) img.sizes = img.dataset.lbbSizes;
        }
        img.src = img.dataset.lbbSrc;
        img.removeAttribute('data-lbb-src');
        img.removeAttribute('data-lbb-srcset');
        img.removeAttribute('data-lbb-sizes');
    });
}

/**
 * Responsive (srcset), lazy-load, loaded-effect props for a grid <img>.
 * Spread imgProps after the img's own className / onLoad; render `spinner` inside the img wrapper
 * (it holds the placeholder layer and the loading icon).
 */
export const useResponsiveImg = (url, className = '', onLoad) => {
    const { lazy, aboveFold, images, effect, loadingIcon, placeholder, placeholderColor, cropPosition, distance, delay } = useContext(ResponsiveContext);
    const r = (url && !Array.isArray(images) && images[url]) || null;
    const [isLoaded, setLoaded] = useState(false);
    const [isRevealed, setRevealed] = useState(false);
    const [isNear, setNear] = useState(!lazy || !!(r?.eager && aboveFold));
    const imgRef = useRef(null);

    // Real src/srcset go in only when the image is within `distance` px of the viewport, after the optional delay
    useEffect(() => {
        if (isNear || !imgRef.current) {
            return;
        }
        if (!delay || typeof IntersectionObserver === 'undefined') {
            return observeNear(imgRef.current, distance, () => setNear(true));
        }

        // With a delay the image must stay near the screen for the whole wait; scrolling past cancels it
        let timer;
        const io = new IntersectionObserver(([entry]) => {
            clearTimeout(timer);
            if (entry?.isIntersecting) {
                timer = setTimeout(() => {
                    io.disconnect();
                    setNear(true);
                }, delay);
            }
        }, { rootMargin: `${distance}px` });
        io.observe(imgRef.current);

        return () => {
            clearTimeout(timer);
            io.disconnect();
        };
    }, [isNear, distance, delay]);

    const classes = [className];
    const imgProps = r ? { srcSet: r.srcset || undefined, sizes: r.srcset ? r.sizes : undefined, width: r.width || undefined, height: r.height || undefined } : {};

    // skip-lazy / data-no-lazy keep WP Rocket, LiteSpeed, Smush etc. from rewriting our src/srcset
    if (lazy) {
        classes.push('skip-lazy');
        Object.assign(imgProps, { 'data-no-lazy': '1', decoding: 'async', ref: imgRef });

        if (!isNear) {
            // data-lbb-* keep the real files for a static copy of this image (content popup), see loadCopiedImages
            Object.assign(imgProps, { src: BLANK_IMG, srcSet: undefined, sizes: undefined, 'data-lbb-src': r?.src || url || undefined, 'data-lbb-srcset': r?.srcset || undefined, 'data-lbb-sizes': r?.srcset ? r.sizes : undefined });
        }
    }

    if (effect && effect !== 'none') {
        classes.push(`lbbFx lbbFx-${effect}`);
    }
    if (isLoaded) {
        classes.push('is-loaded');
    }

    imgProps.className = classes.filter(Boolean).join(' ') || undefined;
    // Crop position: which part stays visible when object-fit crops the image to the box
    const cropStyle = CROP_POSITIONS.includes(cropPosition) && 'center center' !== cropPosition ? { objectPosition: cropPosition } : undefined;
    imgProps.style = cropStyle;
    // Ignore the placeholder's own load event
    imgProps.onLoad = (e) => {
        if (!isNear) return;
        setLoaded(true);
        onLoad && onLoad(e);
    };
    imgProps.onError = () => isNear && setLoaded(true);

    // Placeholder stays until the loaded effect has finished, then goes (so transparent PNGs don't keep a background)
    useEffect(() => {
        if (!isLoaded) return;
        const timer = setTimeout(() => setRevealed(true), 700);
        return () => clearTimeout(timer);
    }, [isLoaded]);

    const phLayer = isRevealed || 'color' !== placeholder ? null : <span className='lbbPlaceholder' style={{ background: cssColor(placeholderColor, LAZY_DEFAULTS.placeholderColor) }} />;

    const icon = (loadingIcon && !isLoaded) ? <LoadingIcon /> : null;
    const spinner = (phLayer || icon) ? <>{phLayer}{icon}</> : null;

    return { src: r?.src, thumb: r?.thumb, imgProps, spinner };
}
