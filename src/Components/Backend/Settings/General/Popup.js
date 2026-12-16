import { __ } from '@wordpress/i18n';
import { PanelBody, ToggleControl } from '@wordpress/components';
import { ColorControl, Notice } from '../../../../../../bpl-tools/Components';

const Popup = ({ attributes, setAttributes, updateAttr }) => {
    const { lightboxType, popupOptions, popupIconMiddle, popupIconRight, controls, popupTheme, items } = attributes;

    return <>
        {/* Slideshows */}
        {(lightboxType === 'gallery') && <PanelBody title={__("Options", "lightbox-block")} className="bPlPanelBody" initialOpen={false} >

            <ToggleControl className='mt20' label={__('Mixed All Content', 'lightbox-block')} checked={popupOptions?.mixAllData} onChange={(val) => { setAttributes({ popupOptions: { ...popupOptions, mixAllData: val } }); }} />

            <Notice status='premium' isIcon={true}>{__('Slideshow autostart and duration, mouse wheel and slide effect settings are available in Lightbox Block Pro, a separate plugin.', 'lightbox-block')}</Notice>
        </PanelBody>}

        {
            (lightboxType === 'gallery' && items.some(item => item.type === "image")) && <PanelBody title={__('Top Bar', 'lightbox-block')} className="bPlPanelBody" initialOpen={false}>
                <div className="lbbNotice">{__('Only the image gallery will work.', 'lightbox-block')}</div>

                <PanelBody title={__('Middle ', 'lightbox-block')} className="bPlPanelBody" initialOpen={false} >
                    <ToggleControl className='mt10' label={__('Zoom In', 'lightbox-block')} checked={popupIconMiddle?.zoomIn} onChange={val => updateAttr('popupIconMiddle', 'zoomIn', val)} />

                    <ToggleControl className='mt10' label={__('Zoom Out', 'lightbox-block')} checked={popupIconMiddle?.zoomOut} onChange={val => updateAttr('popupIconMiddle', 'zoomOut', val)} />

                    <Notice status='premium' isIcon={true}>{__('Actual size, rotate and flip buttons, and hiding the counter or the full screen button, are available in Lightbox Block Pro, a separate plugin.', 'lightbox-block')}</Notice>
                </PanelBody>

                <PanelBody title={__('Right ', 'lightbox-block')} className="bPlPanelBody" initialOpen={false}>
                    <ToggleControl className='mt10' label={__('SlideShows', 'lightbox-block')} checked={popupIconRight?.slideshow} onChange={val => updateAttr('popupIconRight', 'slideshow', val)} />

                    <ToggleControl className='mt10' label={__('Thumbnails', 'lightbox-block')} checked={popupIconRight?.thumbs} onChange={val => updateAttr('popupIconRight', 'thumbs', val)} />

                    <ToggleControl className='mt10' label={__('Close', 'lightbox-block')} checked={popupIconRight?.close} onChange={val => updateAttr('popupIconRight', 'close', val)} />

                    <Notice status='premium' isIcon={true}>{__('Facebook and X share buttons, the Download button and thumbnail settings are available in Lightbox Block Pro, a separate plugin.', 'lightbox-block')}</Notice>
                </PanelBody>
            </PanelBody>
        }

        {/* Player Controls */}
        {((lightboxType === 'gallery' && (items.some(item => item.type === "video") || items.some(item => item.type === "audio"))) || (lightboxType === 'video' || lightboxType === 'audio')) && (() => {
            const PlyrControls = () => <>
                <ToggleControl className='mt10' label={__('Restart', 'lightbox-block')} checked={controls?.restart} onChange={val => { updateAttr('controls', 'restart', val); }} />
                <ToggleControl className='mt10' label={__('Play', 'lightbox-block')} checked={controls?.play} onChange={val => { updateAttr('controls', 'play', val); }} />
                <ToggleControl className='mt10' label={__('Rewind', 'lightbox-block')} checked={controls?.rewind} onChange={val => { updateAttr('controls', 'rewind', val); }} />
                <ToggleControl className='mt10' label={__('Fast-forward', 'lightbox-block')} checked={controls["fast-forward"]} onChange={val => { updateAttr('controls', 'fast-forward', val); }} />
                <ToggleControl className='mt10' label={__('Progress', 'lightbox-block')} checked={controls?.progress} onChange={val => { updateAttr('controls', 'progress', val); }} />
            </>;


            return <PanelBody title={__("Player Controls", "lightbox-block")} className="bPlPanelBody" initialOpen={false}>
                <PlyrControls />
                <Notice status='premium' isIcon={true}>{__('More player controls (mute, settings, download, current time, duration, PiP and AirPlay), hiding volume, full screen or the large play button, and more audio player designs are available in Lightbox Block Pro, a separate plugin.', 'lightbox-block')}</Notice>
            </PanelBody>
        })()}

        <PanelBody title={__("Popup", "lightbox-block")} className="bPlPanelBody" initialOpen={false}>
            <ColorControl className='mb20' label={__('Color', 'lightbox-block')} value={popupTheme?.color} defaultColor="#000" onChange={val => { updateAttr('popupTheme', 'color', val); }} />
            <Notice status='premium' isIcon={true}>{__('Popup size is available in Lightbox Block Pro, a separate plugin.', 'lightbox-block')}</Notice>
        </PanelBody>
    </>
}
export default Popup;