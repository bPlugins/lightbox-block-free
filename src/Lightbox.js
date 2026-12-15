
import { useEffect, useState, useRef } from 'react';
import { openLightbox, registerBlock, GALLERY_ATTR } from './config';
import EImage from './assets/img/image.svg';
import EAudio from './assets/img/audio.svg';
import EPdf from './assets/img/pdf.svg';
import EVideo from './assets/img/video.svg';
import Default from './Components/layout/Default';
import MasonryLayout from './Components/layout/Masonry';
import Slider from './Components/layout/Slider';
import { LazyLoadProvider } from './utils/responsiveImages';

const Lightbox = ({ ContentArea, attributes, isBackend = false, custom, id, Modal, index = 0 }) => {
	const { lightboxType, items, layout, columns, button, galleryIcon, popupOptions, lazyLoad } = attributes;
	const { mixAllData } = popupOptions;
	const [isOpen, setOpen] = useState(false);
	const [activeIndex, setActiveIndex] = useState(0);
	const containerRef = useRef();

	const filteredItems = 'button' === lightboxType ? [items[0]] : items;

	const ButtonContent = () => <>
		{button.icon?.class && <i className={`icon ${button.icon?.class} `}></i>}
		<span>{button.text}</span>
	</>
	// check lightboxType
	if (!lightboxType) {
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

	useEffect(() => {
		if (layout === 'default' || layout === 'masonry') {
			const Elements = document.querySelector(`#${id} .f-thumbs`);

			if (Elements) {
				Elements.style.display = 'none';
			}
		}
	}, [layout]);


	const globalProps = {
		attributes, filteredItems, mixAllData, id, EImage, ButtonContent, EAudio, EVideo, EPdf, galleryIcon, setActiveIndex, isOpen, custom, isBackend, activeIndex, ContentArea, Modal, setOpen
	}

	const masonryProps = {
		...globalProps,
		containerRef
	}

	return <div ref={containerRef} className={` ${lightboxType !== 'button' ? `lbbLightBox ${layout} columns-${columns.desktop} columns-tablet-${columns.tablet} columns-mobile-${columns.mobile}` : 'lbbLightBox llbButton'}`} id={`lightbox-${index}`}>
		<LazyLoadProvider lazyLoad={lazyLoad}>
			{layout === 'masonry' ? <MasonryLayout {...masonryProps} /> : layout === 'slider' ? <Slider {...globalProps} /> : <Default {...globalProps} />}
		</LazyLoadProvider>
	</div>
}
export default Lightbox;
