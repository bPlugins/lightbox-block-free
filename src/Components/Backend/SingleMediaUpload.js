import { MediaUpload, MediaUploadCheck } from '@wordpress/block-editor'
import { Button, TextControl } from '@wordpress/components'
import { uploadIcon } from '../../utils/icons';
import { useState } from 'react';
import { placeholderImg } from '../../utils/links';
import { __ } from '@wordpress/i18n';

const SingleMediaUpload = ({ attributes, setAttributes }) => {
    const { lightboxType, items } = attributes;
    const [mediaUrl, setMediaUrl] = useState();

    // Audio Player and Video Player galleries start here (the other types add their first item themselves)
    const mediaType = 'video' === lightboxType ? 'video' : 'audio';

    // Handle "Apply" for manual URL entry
    const handleApply = () => {
        if (!mediaUrl) return;

        const newItem = { type: mediaType, id: null, content: mediaUrl, artist: "Morgan Wallen", isAudioThumbnails: true, thumbnail: placeholderImg, altText: null, thumbCaption: "", contentCaption: "", caption: "", importCaption: false };

        setAttributes({ items: [...items, newItem] });
    };

    // upload Image 
    const handleMeidaSelect = ({ id, url, alt, title, caption }) => {
        const newItem = { type: mediaType, id, content: url, title, caption, thumbnail: placeholderImg, artist: "Morgan Wallen", isAudioThumbnails: true, altText: alt, importCaption: false, thumbCaption: "" };

        const addItem = [...items, newItem];
        setAttributes({ items: addItem });
    };

    return <>
        {/* Apply button  */}
        <div className="textInput">
            <TextControl value={mediaUrl} onChange={value => setMediaUrl(value)} placeholder={"Enter Url"} />
            <Button onClick={handleApply}>{__('Apply', 'lightbox-block')}</Button>
        </div>

        {/* Upload Media Gallery */}
        <MediaUploadCheck>
            <MediaUpload
                allowedTypes={mediaType}
                onSelect={handleMeidaSelect}
                render={({ open }) => <Button className='button button-primary' onClick={open}>
                    {uploadIcon}{`Upload ${mediaType}`}</Button>}
            />
        </MediaUploadCheck>
    </>
}
export default SingleMediaUpload