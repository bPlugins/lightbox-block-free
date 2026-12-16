import { __, sprintf } from '@wordpress/i18n';
import { useState } from 'react';

import '../../../../bpl-tools/Admin/Pricing/style.scss';

import { pricing, proOnlyFeatures, moneyBackDays, checkoutUrl, formatPrice, planLabels, checkIcon, chevronIcon, shieldIcon, refreshIcon, chatIcon, lockIcon } from '../utils/plans';

// The Pricing page, drawn from the data bundled with the plugin (no remote request).
const Pricing = () => {
	const [openFaq, setOpenFaq] = useState(0);

	const faqs = [
		{ q: __('Can I upgrade my plan later?', 'lightbox-block'), a: __('Yes - you can upgrade any time from your account. We prorate the difference automatically.', 'lightbox-block') },
		{ q: __('Will I receive updates if I purchase a lifetime license?', 'lightbox-block'), a: __('Yes, a lifetime license holds lifetime updates and never expires, ensuring you always have access to the latest features and bug fixes without recurring fees.', 'lightbox-block') },
		{
			q: __('Do you offer refunds?', 'lightbox-block'),
			/* translators: %d: Number of days. */
			a: sprintf(__('Absolutely. Every plan is backed by a %d days no-questions-asked money-back guarantee.', 'lightbox-block'), moneyBackDays)
		}
	];

	const trust = [
		/* translators: %d: Number of days. */
		{ icon: shieldIcon, title: sprintf(__('%d days money back', 'lightbox-block'), moneyBackDays), text: __('Risk-free purchase', 'lightbox-block') },
		{ icon: refreshIcon, title: __('Lifetime updates', 'lightbox-block'), text: __('On every plan', 'lightbox-block') },
		{ icon: chatIcon, title: __('Priority support', 'lightbox-block'), text: __('Get help when you need it', 'lightbox-block') },
		{ icon: lockIcon, title: __('Secure checkout', 'lightbox-block'), text: __('Powered by Freemius', 'lightbox-block') }
	];

	return <div className='bPlDashboardPricing'>
		<header className='pricingHero'>
			<span className='pricingEyebrow'>{__('Pricing', 'lightbox-block')}</span>
			<h1>{__('Pick the plan that fits your project', 'lightbox-block')}</h1>
			<p>{__('Same powerful features on every plan — just choose how many sites you need. Upgrade or downgrade any time.', 'lightbox-block')}</p>
		</header>

		<div className='pricingPlans'>
			{pricing.map(({ licenses, price, featured }) => {
				const { title, audience } = planLabels(licenses);

				return <div key={licenses || 'unlimited'} className={`pricingPlan ${featured ? 'isFeatured' : ''}`}>
					{featured && <div className='pricingBadge'>{__('Most Popular', 'lightbox-block')}</div>}
					<div className='pricingPlanHead'>
						<h3>{title}</h3>
						<p>{audience}</p>
					</div>
					<div className='pricingPriceWrap'>
						<div className='pricingPrice'>
							<span className='pricingCurrency'>$</span>
							<span className='pricingAmount'>{formatPrice(price)}</span>
						</div>
						<p className='pricingEquiv'>{licenses
							? sprintf(
								/* translators: %s: Price per site. */
								__('≈ $%s per site', 'lightbox-block'),
								formatPrice(price / licenses)
							)
							: __('Use on every site you build.', 'lightbox-block')}</p>
						<p className='pricingEquiv'>{__('One-time payment, pay once forever.', 'lightbox-block')}</p>
					</div>
					<a href={checkoutUrl(licenses)} target='_blank' rel='noopener noreferrer' className='bPlButton variant-primary pricingCta'>{__('Buy Now ➜', 'lightbox-block')}</a>
				</div>;
			})}
		</div>

		<section className='pricingIncluded'>
			<header className='pricingIncludedHead'>
				<span className='pricingIncludedTag'>{__('Same on every plan', 'lightbox-block')}</span>
				<h2>{__('Everything you get, on every license', 'lightbox-block')}</h2>
				<p>{__('Every feature is available on every license tier. The only difference is how many sites you can activate the plugin on.', 'lightbox-block')}</p>
			</header>
			<ul className='pricingIncludedGrid'>
				{proOnlyFeatures.map(title => <li key={title}>
					<span className='pricingIncludedCheck'>{checkIcon}</span>
					<span>{title}</span>
				</li>)}
			</ul>
		</section>

		<section className='pricingTrust'>
			{trust.map(({ icon, title, text }) => <div key={title} className='pricingTrustItem'>
				<span className='pricingTrustIcon'>{icon}</span>
				<div>
					<strong>{title}</strong>
					<span>{text}</span>
				</div>
			</div>)}
		</section>

		<section className='pricingFaq'>
			<h2>{__('Frequently asked questions', 'lightbox-block')}</h2>
			<div className='pricingFaqList'>
				{faqs.map(({ q, a }, i) => <div key={q} className={`pricingFaqItem ${openFaq === i ? 'isOpen' : ''}`}>
					<button type='button' className='pricingFaqQ' aria-expanded={openFaq === i} onClick={() => setOpenFaq(openFaq === i ? -1 : i)}>
						<span>{q}</span>
						{chevronIcon}
					</button>
					{openFaq === i && <div className='pricingFaqA'>{a}</div>}
				</div>)}
			</div>
		</section>
	</div>;
};

export default Pricing;
