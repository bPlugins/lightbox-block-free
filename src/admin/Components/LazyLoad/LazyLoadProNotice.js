import { __ } from '@wordpress/i18n';

import { checkIcon, layersIcon } from './icons';
import './lazyLoadProNotice.scss';

const PRO_FEATURES = [
    __('Site-wide Lazy Load settings for every gallery, with a live preview', 'lightbox-block'),
    __('Ten loading icons or your own GIF / SVG loader, with icon size and color', 'lightbox-block'),
    __('Blur placeholder (LQIP)', 'lightbox-block'),
    __('Convert every gallery image to WebP at once, with your own quality setting', 'lightbox-block'),
    __('Load More, Infinite Scroll and numbered pages for big galleries', 'lightbox-block'),
];

const FREE_FEATURES = [
    __('Lazy Load', 'lightbox-block'),
    __('Load Distance', 'lightbox-block'),
    __('Load Delay', 'lightbox-block'),
    __('Responsive srcset', 'lightbox-block'),
    __('Thumbnail Size', 'lightbox-block'),
    __('Loaded Effect', 'lightbox-block'),
    __('Loading Icon', 'lightbox-block'),
    __('Color Placeholder', 'lightbox-block'),
    __('Crop Position', 'lightbox-block'),
    __('WebP Images', 'lightbox-block'),
    __('Lazy-load Plugin Conflict Notice', 'lightbox-block'),
];

// Video tutorial on YouTube
const LAZY_TUTORIAL_URL = 'https://www.youtube.com/watch?v=XZCoyDO768M';

// New page with a Lightbox gallery block already inserted (filled by AdminMenu::starterContent)
const tryItUrl = adminUrl => `${adminUrl}post-new.php?post_type=page&bpllb_starter=1`;

// Lazy Load is set per gallery in the block; this tab explains where
const LazyLoadProNotice = ({ adminUrl = '' }) => <div className='lbbLazyNotice'>
    <section className='lbbLazyNoticeFreeBar'>
        <span className='lbbLazyNoticeFreeIcon'>{checkIcon}</span>
        <p>
            <strong>{__('Lazy Load is free in the Lightbox block.', 'lightbox-block')}</strong>{' '}
            {__('Set it for each gallery in the Gutenberg editor: Lightbox block → General → Lazy Load.', 'lightbox-block')}
        </p>
        <div className='lbbLazyNoticeBarActions'>
            <a href={LAZY_TUTORIAL_URL} target='_blank' rel='noreferrer' className='lbbLazyNoticeVideo'>
                <svg viewBox='0 0 24 24' aria-hidden='true'><path d='M8 5.5v13l10.5-6.5z' fill='currentColor' /></svg>
                {__('Watch tutorial', 'lightbox-block')}
            </a>
            <a href={tryItUrl(adminUrl)} target='_blank' rel='noreferrer' className='lbbLazyNoticeTry'>{__('Try it in a new page', 'lightbox-block')} ↗</a>
        </div>
    </section>

    <section className='lbbLazyNoticeFree'>
        <span className='lbbLazyNoticeFreeIcon'>{layersIcon}</span>
        <div>
            <h3>{__('Already in your free version — per gallery', 'lightbox-block')}</h3>
            <p>{__('Open any Lightbox block → General → Lazy Load.', 'lightbox-block')}</p>
            <ul>
                {FREE_FEATURES.map(name => <li key={name}>{checkIcon} {name}</li>)}
            </ul>
        </div>
    </section>

    <section className='lbbLazyNoticePro'>
        <h3>{__('In Lightbox Block Pro', 'lightbox-block')}</h3>
        <p>
            {__('Lightbox Block Pro is a separate plugin. It adds:', 'lightbox-block')}{' '}
            <a href='https://bplugins.com/products/lightbox-block/' target='_blank' rel='noopener noreferrer'>{__('Learn more', 'lightbox-block')}</a>
        </p>
        <ul>
            {PRO_FEATURES.map(name => <li key={name}>{name}</li>)}
        </ul>
    </section>
</div>;
export default LazyLoadProNotice;
