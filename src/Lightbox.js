
import { useEffect, useState, useRef } from 'react';
import { openLightbox, registerBlock, GALLERY_ATTR } from './config';
import EImage from './assets/img/image.svg';
import EAudio from './assets/img/audio.svg';
import EVideo from './assets/img/video.svg';
import Default from './Components/layout/Default';
import MasonryLayout from './Components/layout/Masonry';
import { LazyLoadProvider } from './utils/responsiveImages';
import { localImg } from './utils/links';
import { checkType, isVideoSite, ITEM_TYPES, LIGHTBOX_TYPES } from './utils/functions';

const Lightbox = ({ ContentArea, attributes, isBackend = false, custom, id, Modal, index = 0 }) => {
	const { lightboxType, items, columns, button, galleryIcon, popupOptions, lazyLoad } = attributes;
	// Grid or Masonry; a block saved with Pro's Slider layout shows as the grid
	const layout = 'masonry' === attributes.layout ? 'masonry' : 'default';
	const { mixAllData } = popupOptions;
	const [isOpen, setOpen] = useState(false);
	const [activeIndex, setActiveIndex] = useState(0);
	const containerRef = useRef();

	// Only this plugin's item types; blocks saved with the old remote placeholder thumbnail show the bundled one
	const filteredItems = ('button' === lightboxType ? [items[0]] : items)
		?.filter(item => item && (!['gallery', 'button'].includes(lightboxType) || ITEM_TYPES.includes(item.type)) && !(checkType(lightboxType, item.type, 'video') && isVideoSite(item.content)))
		.map(item => (item?.thumbnail && localImg(item.thumbnail) !== item.thumbnail ? { ...item, thumbnail: localImg(item.thumbnail) } : item));

	const ButtonContent = () => <>
		{button.icon?.class && <i className={`icon ${button.icon?.class} `}></i>}
		<span>{button.text}</span>
	</>
	// check lightboxType (a gallery type of another plugin shows nothing)
	if (!LIGHTBOX_TYPES.includes(lightboxType)) {
		return false
	}

	// Lightbox (Peekbox): opened by hand on the front end and in the editor alike, where the block sits in an iframe
	useEffect(() => {
		if (!isBackend) return;
		const el = containerRef.current;
		if (!el) return;

		registerBlock(id, attributes, el.ownerDocument);

		const onClick = e => {
			const trigger = e.target.closest(`[${GALLERY_ATTR}]`);
			if (!trigger || !el.contains(trigger)) return;

			e.stopPropagation();
			e.preventDefault();
			openLightbox(trigger, el, attributes, id);
		};

		el.addEventListener('click', onClick, true);
		return () => el.removeEventListener('click', onClick, true);
	}, [isBackend, attributes, id]);

	useEffect(() => {
		if (layout === 'default') {
			const lightBoxElement = document.querySelector(`#${id} .lbbLightBox`);
			if (lightBoxElement) {
				lightBoxElement?.style.setProperty('height', 'auto');
			}
		}
	}, [layout, id]);

	const globalProps = {
		attributes, filteredItems, mixAllData, id, EImage, ButtonContent, EAudio, EVideo, galleryIcon, setActiveIndex, isOpen, custom, isBackend, activeIndex, ContentArea, Modal, setOpen
	}

	const masonryProps = {
		...globalProps,
		containerRef
	}

	return <div ref={containerRef} className={` ${lightboxType !== 'button' ? `lbbLightBox ${layout} columns-${columns.desktop} columns-tablet-${columns.tablet} columns-mobile-${columns.mobile}` : 'lbbLightBox llbButton'}`} id={`lightbox-${index}`}>
		<LazyLoadProvider lazyLoad={lazyLoad}>
			{layout === 'masonry' ? <MasonryLayout {...masonryProps} /> : <Default {...globalProps} />}
		</LazyLoadProvider>
	</div>
}
export default Lightbox;
