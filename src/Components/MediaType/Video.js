import { checkType, isCloudflareStream } from '../../utils/functions';
import CloudflareSupport from './Cloudflarestream/CloudflareSupport';
import CloudflarestreamNotSupport from './Cloudflarestream/CloudflarestreamNotSupport';


const Video = ({ type, content, mixAllData, id, caption, EVideo, lightboxType, thumbnail, galleryIcon, ButtonContent, index, altText }) => {

    const cloudProps = { type, mixAllData, id, caption, content, lightboxType, thumbnail, galleryIcon, ButtonContent, altText }

    const isVideo = checkType(lightboxType, type, 'video');

    return <>
        {
            isVideo && (isCloudflareStream(content) ? <CloudflareSupport {...cloudProps} index={index} /> : <CloudflarestreamNotSupport {...cloudProps} EVideo={EVideo} />)
        }
    </>
}
export default Video;