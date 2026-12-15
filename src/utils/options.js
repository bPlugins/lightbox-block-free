import { __ } from '@wordpress/i18n';
import { audio, buttonIcon, image, newspaper, video } from './icons';

export const layoutOpt = [
	{ label: __('Default', 'lightbox-block'), value: 'default' },
	{ label: __('Masonry', 'lightbox-block'), value: 'masonry' }
]

export const generalStyleTabs = [
	{ name: 'general', title: __('General', 'lightbox-block') },
	{ name: 'popup', title: __('Popup', 'lightbox-block') },
	{ name: 'style', title: __('Style', 'lightbox-block') },
]

export const lbType = [
	{ label: __('Button', 'lightbox-block'), value: 'button', icon: buttonIcon(17) },
	{ label: __('Gallery', 'lightbox-block'), value: 'gallery', icon: image },
	{ label: __('Audio Player', 'lightbox-block'), value: 'audio', icon: audio },
	{ label: __('Video Player', 'lightbox-block'), value: 'video', icon: video },
	{ label: __('Content', 'lightbox-block'), value: 'content', icon: newspaper }
]

export const contentType = [
	{ label: __('Image', 'lightbox-block'), value: 'image' },
	{ label: __('Audio', 'lightbox-block'), value: 'audio' },
	{ label: __('Video', 'lightbox-block'), value: 'video' },
	{ label: __('Content', 'lightbox-block'), value: 'content' },
]

export const btnTypeOpt = [
	{ label: __('Default', 'lightbox-block'), value: 'default' },
	{ label: __('Circle', 'lightbox-block'), value: 'circle' },
	{ label: __('Full Width', 'lightbox-block'), value: 'fullWidth' },
	{ label: __('Pill', 'lightbox-block'), value: 'pill' },
]

export const pxUnit = (def = 0) => ({ value: 'px', label: 'px', default: def });
export const perUnit = (def = 0) => ({ value: '%', label: '%', default: def });
export const emUnit = (def = 0) => ({ value: 'em', label: 'em', default: def });
export const remUnit = (def = 0) => ({ value: 'rem', label: 'rem', default: def });
export const vwUnit = (def = 0) => ({ value: 'vw', label: 'vw', default: def });
export const vhUnit = (def = 0) => ({ value: 'vh', label: 'vh', default: def });

export const aligns = [
	{ label: __('Left', 'lightbox-block'), value: 'left', class: 'false', icon: 'editor-alignleft' },
	{ label: __('Center', 'lightbox-block'), value: 'center', icon: 'editor-aligncenter' },
	{ label: __('Right', 'lightbox-block'), value: 'right', icon: 'editor-alignright' }
]

export const btnSopt = [
	{ label: __('Fill', 'lightbox-block'), value: 'fill' },
	{ label: __('Outline', 'lightbox-block'), value: 'outline' }
]

export const thumbSizeOpt = [
	{ label: __('Thumbnail (150px)', 'lightbox-block'), value: 'thumbnail' },
	{ label: __('Medium (300px)', 'lightbox-block'), value: 'medium' },
	{ label: __('Medium Large (768px)', 'lightbox-block'), value: 'medium_large' },
	{ label: __('Large (1024px)', 'lightbox-block'), value: 'large' },
	{ label: __('Full Size', 'lightbox-block'), value: 'full' },
]

export const placeholderOpt = [
	{ label: __('None', 'lightbox-block'), value: 'none' },
	{ label: __('Color', 'lightbox-block'), value: 'color' },
]

export const loadedEffectOpt = [
	{ label: __('None', 'lightbox-block'), value: 'none' },
	{ label: __('Fade In', 'lightbox-block'), value: 'fadeIn' },
	{ label: __('Zoom In', 'lightbox-block'), value: 'zoomIn' },
	{ label: __('Slide Up', 'lightbox-block'), value: 'slideUp' },
	{ label: __('Blur In', 'lightbox-block'), value: 'blurIn' },
]
