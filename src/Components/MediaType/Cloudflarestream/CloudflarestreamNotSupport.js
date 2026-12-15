
import ChildImage from '../../layout/Child/ChildImage';
import Icon from '../../layout/Child/Icon';
import EVideo from '../../../assets/img/video.svg';
import { useThumbLookup } from '../../../utils/responsiveImages';
import { safeUrl, sanitizeCaption } from '../../../utils/functions';

const CloudflarestreamNotSupport = ({ type, mixAllData, id, caption, content, lightboxType, thumbnail, galleryIcon, ButtonContent, altText }) => {
    const getThumb = useThumbLookup();

    return <a data-lbb-gallery={`${mixAllData ? `${id}-allDataGallery` : `${id}-video-gallery`}`} data-caption={sanitizeCaption(caption)} className="lbbmodalbtn" href={safeUrl(content, EVideo)} data-type={`${content === '' ? '' : 'html5video'}`} data-thumb-src={thumbnail ? getThumb(thumbnail) : undefined}>
        {"button" === lightboxType ? <button className='lbbBtnDesign'><ButtonContent /></button>
            : <div className='contentArea'>
                <ChildImage altText={altText} thumbnail={thumbnail} />
                <Icon type={type} galleryIcon={galleryIcon} lightboxType={lightboxType} />
            </div>
        }
    </a>
}
export default CloudflarestreamNotSupport;
