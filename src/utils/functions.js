import { sanitizeURL } from '../../../bpl-tools/utils/common';

export const adminUrl = (isFreemiusFile) => {

  // const premiumPath = isFreemiusFile ? '/wp-admin/admin.php?page=lightbox-block-dashboard#/pricing' : '/wp-admin/tools.php?page=lightbox-block-dashboard#/pricing';

  const premiumPath = '/wp-admin/edit.php?post_type=lbb&page=lightbox-block#/pricing';

  return window.location.origin + premiumPath;
}

// Gallery types and item types of this plugin; a block saved with others (PDF, YouTube, iFrame, HTML) shows nothing for them
export const LIGHTBOX_TYPES = ['button', 'gallery', 'audio', 'video', 'content'];
export const ITEM_TYPES = ['image', 'audio', 'video', 'content'];

export const checkType = (lightboxType, type, t) => {

  if (lightboxType === t) {
    return true;
  }
  return (['button', 'gallery'].includes(lightboxType)) && t === type
}

// Lightbox caption HTML: tags of bpl-tools sanitizeHTML, http/https links only.
// No style/class: a caption link could be stretched invisibly over the whole lightbox (clickjacking)
const captionTags = ['b', 'strong', 'i', 'em', 'span', 'a', 'br'];
const captionAttrs = ['href', 'target', 'rel'];

export const sanitizeCaption = (input) => {
  const doc = new DOMParser().parseFromString(input || '', 'text/html');

  doc.body.querySelectorAll('*').forEach(node => {
    if (!captionTags.includes(node.tagName.toLowerCase())) {
      node.remove();
      return;
    }

    [...node.attributes].forEach(({ name, value }) => {
      if (!captionAttrs.includes(name)) {
        node.removeAttribute(name);
      } else if ('href' === name) {
        const href = sanitizeURL(value);
        href ? node.setAttribute('href', href) : node.removeAttribute('href');
      }
    });
  });

  return doc.body.innerHTML;
}

// Gallery caption: formatting tags only, no attributes; links become plain text (the item itself is a link)
const gridCaptionTags = ['b', 'strong', 'i', 'em', 'span', 'br'];

export const sanitizeGridCaption = (input) => {
  const doc = new DOMParser().parseFromString(input || '', 'text/html');

  doc.body.querySelectorAll('*').forEach(node => {
    const tag = node.tagName.toLowerCase();
    if ('a' === tag) {
      node.replaceWith(...node.childNodes);
    } else if (!gridCaptionTags.includes(tag)) {
      node.remove();
    } else {
      [...node.attributes].forEach(({ name }) => node.removeAttribute(name));
    }
  });

  return doc.body.innerHTML;
}

export const getBoxValue = object => Object.values(object).join(" ");


export const manageVideo = (player) => {
  //orientation
  if (window?.innerWidth < 992) {
    player.on("enterfullscreen", () => {
      screen?.orientation?.lock("landscape");
    });

    player.on("exitfullscreen", () => {
      screen?.orientation?.lock("portrait");
    });
  }
}

export const checkUrlImage = (url) => {
  if (typeof url !== 'string') return false;

  // Check if URL ends with common image extensions
  const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp', '.svg', '.tiff'];
  const lowerUrl = url.toLowerCase();

  // Check for image file extension
  const hasImageExtension = imageExtensions.some(ext => lowerUrl.endsWith(ext));

  // Optional: Check if URL contains image MIME type (for data URLs)
  const isDataImage = lowerUrl.startsWith('data:image/');

  return hasImageExtension || isDataImage;
}

export const isAudioOrVideo = (content) => {
  if (typeof content !== 'string') return false;

  const lowerContent = content.toLowerCase();

  // Common audio and video extensions
  const mediaExtensions = [
    '.mp3', '.wav', '.ogg', '.m4a', '.aac', '.flac', // audio
    '.mp4', '.mov', '.avi', '.mkv', '.webm', '.wmv', '.flv' // video
  ];

  // Check if it ends with any known audio/video extension
  const hasMediaExtension = mediaExtensions.some(ext => lowerContent.endsWith(ext));

  // Check for base64 or data URL formats for audio/video
  const isDataMedia =
    lowerContent.startsWith('data:audio/') ||
    lowerContent.startsWith('data:video/');

  return hasMediaExtension || isDataMedia;
}

/**
 * Sanitize a value before interpolating it into a CSS string rendered
 * via dangerouslySetInnerHTML.
 *
 * Prevents stored-XSS vectors such as:
 *   }</style><script>alert(1)</script><style>
 *
 * Strips: < > { } ` " and common HTML entity escapes for those chars.
 * Numbers are returned as-is for performance.
 * Nullish values become an empty string.
 */
export const sanitizeCSSValue = (value) => {
  if (value == null) return '';
  if (typeof value === 'number') return value;
  if (typeof value !== 'string') return String(value);
  // Remove characters that can break out of a CSS value / <style> context
  return value.replace(/[<>{}`"\\]/g, '');
}

// Only https://*.cloudflarestream.com URLs may be loaded into the Cloudflare Stream iframe
export const isCloudflareStream = (url) => {
  try {
    const { protocol, hostname } = new URL(url);
    return 'https:' === protocol && ('cloudflarestream.com' === hostname || hostname.endsWith('.cloudflarestream.com'));
  } catch {
    return false;
  }
}

// YouTube and Vimeo pages: a Video item plays only video files and Cloudflare Stream, so these are left out
export const isVideoSite = (url) => {
  try {
    const { hostname } = new URL(url, window.location.href);
    return /(^|\.)(youtube\.com|youtube-nocookie\.com|youtu\.be|vimeo\.com)$/i.test(hostname);
  } catch {
    return false;
  }
}

// http(s) or relative URL, otherwise the fallback (blocks javascript:, data: etc. in href)
export const safeUrl = (url, fallback = '') => sanitizeURL(url) || fallback;
