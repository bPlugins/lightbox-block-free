import { getTypoCSS, getColorsCSS } from '../../../../bpl-tools/utils/getCSS';
import { cssAlign, cssBorder, cssBox, cssColor, cssId, cssLen, defaultOf as d, safeColors, safeTypo } from '../../utils/css';

// Every attribute is checked before it reaches the <style>: a value its control could not produce uses the block.json default
const Style = ({ attributes, id, index = 0 }) => {
	const { columnGap, rowGap, imgBorder, btnTypo, btnWidth, btnHeight, btnAlign, btnColors, btnHovColors, btnPadding, btnBorder, btnRadius, btnSpaceBetween, popupTheme } = attributes;

	const mainSl = `#${cssId(id)}`;
	const lightboxSl = `${mainSl} #lightbox-${cssId(index)}`;
	const typo = safeTypo(btnTypo, d('btnTypo'));
	const align = cssAlign(btnAlign, d('btnAlign'));

	const newStyles = `
	${getTypoCSS('', typo)?.googleFontLink}
	${getTypoCSS(`${lightboxSl} button`, typo)?.styles}

	${lightboxSl}{
		grid-gap: ${cssLen(rowGap, d('rowGap'))} ${cssLen(columnGap, d('columnGap'))};
		justify-content:${align};
	}

	${lightboxSl} a{
		width:${cssLen(btnWidth, d('btnWidth'))};
		height:${cssLen(btnHeight, d('btnHeight'))};
	}

	${lightboxSl} .lbbContent_area {
		border:${cssBorder(imgBorder, d('imgBorder'))};
	}

	${lightboxSl}.llbButton .flex{
		justify-content: ${align};
	}

	${lightboxSl} .lbbBtnDesign {
		${getColorsCSS(safeColors(btnColors, d('btnColors')))};
		padding:${cssBox(btnPadding, d('btnPadding'))};
		border:${cssBorder(btnBorder, d('btnBorder'))};
		column-gap:${cssLen(btnSpaceBetween, d('btnSpaceBetween'))};
		border-radius:${cssBox(btnRadius, d('btnRadius'))};
		width:100%;
		height:100%;
	}

	${lightboxSl} .lbbBtnDesign:hover{
		${getColorsCSS(safeColors(btnHovColors, d('btnHovColors')))};
	}

	#lbbModal-${cssId(id)} {
		background: ${cssColor(popupTheme?.color, d('popupTheme')?.color)};
	}
`;

	return <style dangerouslySetInnerHTML={{
		__html: newStyles
	}} />;
}
export default Style;
