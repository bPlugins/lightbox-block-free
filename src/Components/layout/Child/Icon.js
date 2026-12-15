import { checkType } from '../../../utils/functions';
import { audio, newspaper, video } from '../../../utils/icons';


const Icon = ({ galleryIcon, type, lightboxType }) => {
    let iconClass = "";
    let iconName = "";

    let effectiveType = "";
    if (checkType(lightboxType, type, "audio")) effectiveType = "audio";
    else if (checkType(lightboxType, type, "video")) effectiveType = "video";
    else if (checkType(lightboxType, type, "content")) effectiveType = "content";

    switch (effectiveType) {
        case "audio":
            iconClass = "music_icon audio_icon";
            iconName = audio;
            break;
        case "video":
            iconClass = "music_icon video_icon";
            iconName = video;
            break;
        case "content":
            iconClass = "contnet-svgImage";
            iconName = newspaper;
            break;
        default:
            return null;
    }

    return galleryIcon && <div className={iconClass}>{iconName}</div>;
};


export default Icon;
