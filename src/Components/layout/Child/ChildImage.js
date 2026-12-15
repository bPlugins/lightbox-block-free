import { placeholderImg } from '../../../utils/links';
import { useResponsiveImg } from '../../../utils/responsiveImages';

// Grid image, zoomed in on hover
const ChildImage = ({ thumbnail, altText }) => {
    const { src, imgProps, spinner } = useResponsiveImg(thumbnail, 'rounded');
    const imgSrc = src || thumbnail || placeholderImg;

    return <div className='img zoomIn'>
        <img className="rounded" src={imgSrc} alt={altText} {...imgProps} />
        {spinner}
    </div>
}
export default ChildImage;
