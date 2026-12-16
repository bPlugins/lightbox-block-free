import metadata from '../block.json';

// Validators for block attributes printed into the block's <style>. Attributes are untrusted (Contributors can edit
// them), so each value must match what its control can produce; anything else falls back to the block.json default.
// The saved attributes are never rewritten.

const defaults = Object.fromEntries(Object.entries(metadata.attributes).map(([key, attr]) => [key, attr.default]));
export const defaultOf = key => defaults[key];

const UNSAFE = /[;{}<>"'`\\@]|url\s*\(|expression\s*\(|image-set\s*\(|\/\*/i;
const isSafeString = v => 'string' === typeof v && !UNSAFE.test(v);

const LEN = /^-?(\d+\.?\d*|\.\d+)(px|em|rem|%|vh|vw)?$/i;

// A length: a number, or a number with px, em, rem, %, vh or vw, or auto. '' stays '' (no value set).
export const cssLen = (value, fallback = '') => {
    if ('number' === typeof value) return Number.isFinite(value) ? value : fallback;
    if ('string' !== typeof value) return fallback;
    const v = value.trim();
    if ('' === v) return '';
    return 'auto' === v.toLowerCase() || LEN.test(v) ? v : fallback;
};

const HEX = /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
const FUNC = /^(rgb|rgba|hsl|hsla)\(\s*[\d\s.,%/+-]+\)$/i;
const VAR = /^var\(\s*--[\w-]+\s*\)$/;
const NAMED = /^[a-z]+$/i;
// Inside a gradient: plain tokens, and rgb/rgba/hsl/hsla/var/calc() one level deep (no other function, balanced brackets)
const GRADIENT = /^(repeating-)?(linear|radial|conic)-gradient\(((?:[\w\s#%.,/+-]|(?<![\w-])(?:rgba?|hsla?|var|calc)\([\w\s#%.,/+-]*\))+)\)$/i;

// A colour: hex, rgb()/rgba()/hsl()/hsla(), var(--…), a named colour or (when allowed) a gradient. '' stays ''.
export const cssColor = (value, fallback = '', allowGradient = false) => {
    if ('string' !== typeof value) return fallback;
    const v = value.trim();
    if ('' === v) return '';
    if (!isSafeString(v)) return fallback;
    if (HEX.test(v) || FUNC.test(v) || VAR.test(v) || NAMED.test(v)) return v;
    return allowGradient && GRADIENT.test(v) ? v : fallback;
};

const oneOf = list => (value, fallback = '') => ('string' === typeof value && list.includes(value.trim().toLowerCase()) ? value.trim().toLowerCase() : fallback);

export const cssBorderStyle = oneOf(['none', 'hidden', 'dotted', 'dashed', 'solid', 'double', 'groove', 'ridge', 'inset', 'outset']);
export const cssAlign = oneOf(['left', 'center', 'right', 'start', 'end', 'flex-start', 'flex-end', 'space-between', 'space-around', 'space-evenly']);

const obj = value => (value && 'object' === typeof value && !Array.isArray(value) ? value : {});

// border: width style color, each part checked; a part that fails uses the default's part
export const cssBorder = (value, fallback = {}) => {
    const v = obj(value), f = obj(fallback);
    const width = cssLen(v.width, cssLen(f.width, ''));
    const style = cssBorderStyle(v.style, cssBorderStyle(f.style, ''));
    const color = cssColor(v.color, cssColor(f.color, ''));
    return [width, style, color].filter(part => '' !== part && null != part).join(' ');
};

// padding / border-radius: top right bottom left
export const cssBox = (value, fallback = {}) => {
    const v = obj(value), f = obj(fallback);
    return ['top', 'right', 'bottom', 'left'].map(side => {
        const len = cssLen(v[side], cssLen(f[side], '0'));
        return '' === len ? '0' : len;
    }).join(' ');
};

// Colour objects for bpl-tools getColorsCSS(): { color, bgType, bg, gradient }, rebuilt from checked fields only
export const safeColors = (value, fallback = {}) => {
    const v = obj(value), f = obj(fallback);
    const bgType = 'gradient' === v.bgType ? 'gradient' : 'solid';
    const out = { color: cssColor(v.color, cssColor(f.color, '')), bgType, bg: cssColor(v.bg, cssColor(f.bg, '')) };
    if ('gradient' === bgType) out.gradient = cssColor(v.gradient, '', true);
    return out;
};

const WEIGHT = /^([1-9]00|normal|bold|bolder|lighter)$/i;
const FAMILY = /^[\w -]+$/;
const VARIANT = /^([1-9]00i?|regular|italic)$/i;

// Typography object for bpl-tools getTypoCSS(), rebuilt from checked fields only
export const safeTypo = (value, fallback = {}) => {
    const v = obj(value), f = obj(fallback);
    const size = obj(v.fontSize), fSize = obj(f.fontSize);
    const sizeOf = device => {
        const len = cssLen(size[device], null);
        return null === len || '' === len ? (fSize[device] ?? null) : len;
    };
    const pick = (key, test) => {
        const val = v[key];
        if ('number' === typeof val && Number.isFinite(val)) return val;
        return 'string' === typeof val && test(val.trim()) ? val.trim() : f[key];
    };
    const family = 'string' === typeof v.fontFamily && FAMILY.test(v.fontFamily) ? v.fontFamily : 'Default';

    return {
        fontFamily: family,
        fontCategory: oneOf(['serif', 'sans-serif', 'monospace', 'cursive', 'fantasy', 'display', 'handwriting'])(v.fontCategory, 'sans-serif'),
        fontVariant: ('string' === typeof v.fontVariant && VARIANT.test(v.fontVariant)) || [100, 200, 300, 400, 500, 600, 700, 800, 900].includes(v.fontVariant) ? v.fontVariant : 400,
        isUploadFont: false !== v.isUploadFont,
        fontSize: { desktop: sizeOf('desktop'), tablet: sizeOf('tablet'), mobile: sizeOf('mobile') },
        fontWeight: pick('fontWeight', s => WEIGHT.test(s)),
        fontStyle: oneOf(['normal', 'italic', 'oblique'])(v.fontStyle, f.fontStyle),
        textTransform: oneOf(['none', 'capitalize', 'uppercase', 'lowercase'])(v.textTransform, f.textTransform),
        textDecoration: oneOf(['none', 'underline', 'overline', 'line-through', 'underline overline'])(v.textDecoration, f.textDecoration),
        lineHeight: pick('lineHeight', s => 'normal' === s || LEN.test(s)),
        letterSpace: pick('letterSpace', s => 'normal' === s || LEN.test(s)),
    };
};

// Element ids and indexes used in selectors
export const cssId = value => String(value ?? '').replace(/[^\w-]/g, '');
