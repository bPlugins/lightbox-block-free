
import { checkType, safeUrl, sanitizeCaption } from '../../utils/functions';
import ChildImage from '../layout/Child/ChildImage';
import Icon from '../layout/Child/Icon';
import EAudio from '../../assets/img/audio.svg';

import PopUpArea from './AudioPlayer/PopUpArea';
import { useThumbLookup } from '../../utils/responsiveImages';

const Audio = ({ attributes, type, mixAllData, id, index, caption, content, lightboxType, thumbnail, galleryIcon, ButtonContent, altText, isAudioThumbnails }) => {
    const getThumb = useThumbLookup();

    const commonAudioProps = { id, index, isAudioThumbnails, thumbnail, altText, content, attributes };

    return checkType(lightboxType, type, 'audio') && (
        <>
            <a
                data-lbb-gallery={`${mixAllData ? `${id}-allDataGallery` : `${id}-audio-gallery`}`}
                data-caption={sanitizeCaption(caption)}
                className="lbbmodalbtn"
                href={safeUrl(content, EAudio)}
                data-src={`#lbb-dialog-audio-${id}-${index}`}
                data-thumb-src={thumbnail ? getThumb(thumbnail) : undefined}
            >
                {lightboxType === "button" ? (
                    <button className='lbbBtnDesign'><ButtonContent /></button>
                ) : (
                    <div className='contentArea'>
                        <ChildImage altText={altText} thumbnail={thumbnail} />
                        <Icon galleryIcon={galleryIcon} type={type} lightboxType={lightboxType} />
                    </div>
                )}
            </a>

            <PopUpArea id={id} commonAudioProps={commonAudioProps} />
        </>
    );
};

export default Audio;
