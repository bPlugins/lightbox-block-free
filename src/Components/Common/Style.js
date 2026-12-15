import { getTypoCSS, getColorsCSS } from '../../../../bpl-tools/utils/getCSS';
import { getBoxValue, sanitizeCSSValue as s } from '../../utils/functions';

const Style = ({ attributes, id, index = 0 }) => {
	const { columnGap, rowGap, imgBorder, btnTypo, btnWidth, btnHeight, btnAlign, btnColors, btnHovColors, btnPadding, btnBorder, btnRadius, btnSpaceBetween, popupTheme } = attributes;

	const mainSl = `#${s(id)}`;
	const lightboxSl = `${mainSl} #lightbox-${s(index)}`;

	const newStyles = `
	${getTypoCSS('', btnTypo)?.googleFontLink}
	${getTypoCSS(`${lightboxSl} button`, btnTypo)?.styles}

	${lightboxSl}{
		grid-gap: ${s(rowGap)} ${s(columnGap)};
		justify-content:${s(btnAlign)};
	}

	${lightboxSl} a{
		width:${s(btnWidth)};
		height:${s(btnHeight)};
	}

	${lightboxSl} .lbbContent_area {
		border:${s(getBoxValue(imgBorder))};
	}

	${lightboxSl}.llbButton .flex{
		justify-content: ${s(btnAlign)};
	}

	${lightboxSl} .lbbBtnDesign {
		${getColorsCSS(btnColors)};
		padding:${s(getBoxValue(btnPadding))};
		border:${s(getBoxValue(btnBorder))};
		column-gap:${s(btnSpaceBetween)};
		border-radius:${s(getBoxValue(btnRadius))};
		width:100%;
		height:100%;
	}

	${lightboxSl} .lbbBtnDesign:hover{
		${getColorsCSS(btnHovColors)};
	}

	#ghbModal-${s(id)} {
		background: ${s(popupTheme?.color)};
	}
`;

	return <style dangerouslySetInnerHTML={{
		__html: newStyles
	}} />;
}
export default Style;
