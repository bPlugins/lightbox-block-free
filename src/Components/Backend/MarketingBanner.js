import { __ } from '@wordpress/i18n';

// A plain note: these item types come with the Pro plugin
const MarketingBanner = () => (
	<p className="marketing">
		{__('PDF, iFrame, YouTube and HTML items are available in Lightbox Block Pro, a separate plugin.', 'lightbox-block')}
	</p>
);

export default MarketingBanner;
