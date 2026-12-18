import { createRoot } from 'react-dom';
import { useEffect } from 'react';

import './style.scss';
import Lightbox from './Lightbox';
import { GALLERY_ATTR } from './config';

import Style from './Components/Common/Style';
import { loadCopiedImages, parseResponsive, ResponsiveProvider } from './utils/responsiveImages';

// Lightbox Block
document.addEventListener('DOMContentLoaded', () => {
    const lightboxEls = document.querySelectorAll('.wp-block-lbb-lightbox');
    lightboxEls.forEach((lightboxEl, index) => {
        const attributes = JSON.parse(lightboxEl.dataset.attributes);
        // First row may skip lazy only when the block starts inside the first screen (LCP); lower galleries stay fully lazy
        const responsive = { ...parseResponsive(lightboxEl.dataset.responsive), aboveFold: lightboxEl.getBoundingClientRect().top < window.innerHeight };
        // The lightbox opens from Lightbox.js (src/config.js)
        createRoot(lightboxEl).render(<>
            <Style attributes={attributes} id={lightboxEl.id} index={index} />
            <ResponsiveProvider value={responsive}>
                <RenderLayout attributes={attributes} id={lightboxEl.id} index={index} />
            </ResponsiveProvider>
        </>);
        lightboxEl?.removeAttribute('data-attributes');
        lightboxEl?.removeAttribute('data-responsive');
    });
});


const RenderLayout = ({ attributes, id, contentBlock, index }) => {



    const updateItem = (type, index, someting, nothin = false) => {
    }

    const Modal = ({ onRequestClose, activeIndex, id: clientId, children }) => {
        const dom = document.querySelector(`#${id + '-content-' + activeIndex}`);

        if (!dom) {
            return <></>
        }

        // Modal create Element Modal
        useEffect(() => {

            const modalWrapper = document.createElement('div');
            modalWrapper.classList.add('lbbModalMainSection');

            modalWrapper.setAttribute('id', `lbbModal-${clientId}`);

            const modal = document.createElement('div');
            modal.classList.add('lbbChildSection');

            const closeBtn = document.createElement('div');
            closeBtn.classList.add('closeBtn');

            closeBtn.innerHTML = "<svg xmlns='http://www.w3.org/2000/svg' fill='#000000' width='30px' height='30px' viewBox='-6 -6 24 24' preserveAspectRatio='xMinYMin' class='jam jam-close'><path d='M7.314 5.9l3.535-3.536A1 1 0 1 0 9.435.95L5.899 4.485 2.364.95A1 1 0 1 0 .95 2.364l3.535 3.535L.95 9.435a1 1 0 1 0 1.414 1.414l3.535-3.535 3.536 3.535a1 1 0 1 0 1.414-1.414L7.314 5.899z' /></svg>";

            modalWrapper.appendChild(modal);

            // A gallery among the inner blocks: its triggers move to the copy shown here (config.js registerBlock opens them)
            const images = dom.querySelectorAll(`[${GALLERY_ATTR}]`);
            let id = dom.getAttribute('data-lbb-group');
            const cloneDom = dom.cloneNode(true);
            if (!id) {
                images.forEach(img => id = img.getAttribute(GALLERY_ATTR));
                if (id) dom.setAttribute('data-lbb-group', id);
                images.forEach(img => img.removeAttribute(GALLERY_ATTR));
            } else {
                const cloneImages = cloneDom.querySelectorAll('a');
                cloneImages.forEach(img => img.setAttribute(GALLERY_ATTR, id));
            }
            modal.innerHTML = cloneDom.innerHTML;
            loadCopiedImages(modal);

            modal.append(closeBtn);


            document.body.appendChild(modalWrapper);
            closeBtn.addEventListener('click', () => {
                document.body.removeChild(modalWrapper);
                onRequestClose();
            });

            // modal outside click modal remove 
            modalWrapper.addEventListener('click', function (e) {
                if (e.target.classList.contains('lbbModalMainSection')) {
                    document.body.removeChild(modalWrapper);
                    onRequestClose();
                }
            });
        }, []);

        return <>
        </>
    }

    const ContentArea = ({ id, item, index, isBackend, custom, setOpen }) => {
        return <></>
    }

    return <Lightbox ContentArea={ContentArea} Modal={Modal} attributes={attributes} id={id} isSelected={true} isBackend={true} custom={{ updateItem }} index={index} />
}
