import { __ } from '@wordpress/i18n';
import { imageIcon, videoIcon } from '../../utils/icons';
import { elementorTabIcon, gutenbergTabIcon, phpTabIcon, shortcodeTabIcon } from './icons';

const slug = 'lightbox-block';

export const dashboardInfo = (info) => {
    const { version, adminUrl, imagesUrl = '', autoLightbox = {}, protection = {}, wooActive = false, deleteDataOnUninstall = false, uninstallNonce = '' } = info;

    return {
        name: 'Lightbox Block',
        displayName: 'Lightbox Block - All In One Lightbox – Display Images, Audio, and Video in Popups',
        description: 'Lightbox Block lets you display images, audio, video, and custom content in responsive lightbox galleries or media popups.',
        slug,
        version,
        autoLightbox,
        protection,
        wooActive,
        deleteDataOnUninstall,
        uninstallNonce,
        displayOurPlugins: false,
        media: {
            logo: `${imagesUrl}dashboard-icon.png`,
            banner: `${imagesUrl}dashboard-banner.png`,
            thumbnail: `${imagesUrl}dashboard-thumbnail.png`,
            video: 'https://www.youtube.com/watch?v=wgwfteRLQcc'
        },
        pages: {
            org: `https://wordpress.org/plugins/${slug}/`,
            docs: `https://bplugins.com/docs/${slug}/`,
            pricing: `https://bplugins.com/products/${slug}/pricing`,
        },
        freemius: {
            product_id: 13492,
            plan_id: 22600
        },
        adminUrl,
        startButton: {
            label: 'Start Now',
            url: `${adminUrl}post-new.php?post_type=lbb`
        }
    }
}

// Settings → Uninstall: "Delete data on uninstall" (saved by inc/AdminMenu.php, used by uninstall.php)
export const settingsInfo = {
    ajaxAction: 'bpllb_save_uninstall_option',
    cleanupItems: [
        __('All lightboxes saved under Lightbox → All Lightboxes (their shortcodes stop showing anything)', 'lightbox-block'),
        __('Plugin settings: Auto Lightbox, Image Protection and this setting', 'lightbox-block'),
        __('The WebP copies made for gallery images (the original images stay)', 'lightbox-block')
    ]
};

// Each demo opens on the demo site in a new tab. "(Pro)" demos need Lightbox Block Pro.
export const demoInfo = {
    allInOneLabel: 'See All Demos',
    allInOneLink: 'https://bplugins.com/products/lightbox-block/#demos',
    demos: [
        {
            icon: imageIcon(24),
            title: 'Gallery Layouts',
            children: [
                { title: 'Grid + Lightbox', url: 'https://bblockswp.com/demo/lightbox-block-grid-lightbox/' },
                { title: 'Modern Lightbox', url: 'https://bblockswp.com/demo/lightbox-block-modern-lightbox/' },
                { title: 'Album', url: 'https://bblockswp.com/demo/lightbox-block-album/' },
                { title: 'Masonry', url: 'https://bblockswp.com/demo/lightbox-block-masonry/' },
                { title: 'Slider Layout (Pro)', url: 'https://bblockswp.com/demo/lightbox-block-slider-layout/' }
            ]
        },
        {
            icon: videoIcon(24),
            title: 'Media Types',
            children: [
                { title: 'Video Gallery', url: 'https://bblockswp.com/demo/lightbox-block-video-gallery/' },
                { title: 'YouTube Video Album (Pro)', url: 'https://bblockswp.com/demo/lightbox-block-youtube-video-album/' },
                { title: 'Vimeo Video Album (Pro)', url: 'https://bblockswp.com/demo/lightbox-block-vimeo-video-album/' },
                { title: 'PDF (Pro)', url: 'https://bblockswp.com/demo/lightbox-block-pdf/' },
                { title: 'Iframe (Pro)', url: 'https://bblockswp.com/demo/lightbox-block-iframe/' },
                { title: 'HTML Table (Pro)', url: 'https://bblockswp.com/demo/lightbox-block-html-table' }
            ]
        }
    ]
}

export const welcomeInfo = (adminUrl) => ({
    keywords: ['Image', 'Audio', 'Video', 'Content'],
    keywordsLabel: 'Select Media Type',
    gettingStarted: {
        tabs: [
            {
                key: 'gutenberg',
                label: 'Gutenberg',
                icon: gutenbergTabIcon,
                steps: [
                    {
                        num: 1,
                        title: 'Add the Lightbox Block',
                        body: 'Open the block editor on any post or page. Click the <strong>+</strong> icon in the top-left corner or type <strong>Lightbox</strong> to find and insert the Lightbox block.',
                        link: { url: `${adminUrl}post-new.php`, label: 'Open Editor' }
                    },
                    {
                        num: 2,
                        title: 'Select Lightbox Type',
                        body: 'Choose <strong>Gallery</strong>, <strong>Button</strong>, <strong>Audio</strong>, <strong>Video</strong> or <strong>Content</strong>. PDF, iframe, YouTube and HTML items are available in Lightbox Block Pro, a separate plugin.'
                    },
                    {
                        num: 3,
                        title: 'Add Your Items',
                        body: 'Upload images, audio or video files, or add your own content, and give each item a caption.'
                    },
                    {
                        num: 4,
                        title: 'Adjust and Publish',
                        body: 'Pick the <strong>Default</strong> grid or <strong>Masonry</strong> layout, set columns, gaps, lazy load and the popup toolbar from the block sidebar, then publish.'
                    }
                ]
            },
            {
                key: 'shortcode',
                label: 'ShortCode',
                icon: shortcodeTabIcon,
                steps: [
                    {
                        num: 1,
                        title: 'Add a New Lightbox',
                        body: 'Go to <strong>Lightbox &rsaquo; All Lightboxes</strong> in your WordPress admin and click <strong>Add New</strong>.',
                        link: { url: `${adminUrl}edit.php?post_type=lbb`, label: 'All Lightboxes' }
                    },
                    {
                        num: 2,
                        title: 'Select Lightbox Type',
                        body: 'Choose Gallery, Button, Audio, Video or Content, and add your items.'
                    },
                    {
                        num: 3,
                        title: 'Publish & Copy the Shortcode',
                        body: 'Publish the post. Return to the All Lightboxes list — the shortcode <code>[lbb-lightbox-block id=POST_ID]</code> is shown in the list table. Click it to copy to clipboard.'
                    },
                    {
                        num: 4,
                        title: 'Paste Anywhere',
                        body: 'Paste the copied shortcode (e.g. <code>[lbb-lightbox-block id=3128]</code>) into any post, page, widget area, or block using the <strong>Shortcode</strong> block.'
                    }
                ]
            },
            {
                key: 'elementor',
                label: 'Elementor',
                icon: elementorTabIcon,
                steps: [
                    {
                        num: 1,
                        title: 'Create a Lightbox',
                        body: 'Go to <strong>Lightbox &rsaquo; All Lightboxes</strong>, click <strong>Add New</strong>, add your items, then publish. Note the shortcode from the list table.',
                        link: { url: `${adminUrl}edit.php?post_type=lbb`, label: 'All Lightboxes' }
                    },
                    {
                        num: 2,
                        title: 'Add a Shortcode Widget',
                        body: 'Open the Elementor editor on any page. Search for the <strong>Shortcode</strong> widget and drag it to your desired location on the canvas.'
                    },
                    {
                        num: 3,
                        title: 'Enter & Preview',
                        body: 'Type <code>[lbb-lightbox-block id=YOUR_ID]</code> into the widget\'s Shortcode field (replace <em>YOUR_ID</em> with your actual post ID) and click <strong>Preview</strong>.'
                    }
                ]
            },
            {
                key: 'php',
                label: 'Theme / PHP',
                icon: phpTabIcon,
                steps: [
                    {
                        num: 1,
                        title: 'Create a Lightbox',
                        body: 'Go to <strong>Lightbox &rsaquo; All Lightboxes</strong>, click <strong>Add New</strong>, add your items, then publish. Note the post ID shown in the list table.',
                        link: { url: `${adminUrl}edit.php?post_type=lbb`, label: 'All Lightboxes' }
                    },
                    {
                        num: 2,
                        title: 'Open Your Template',
                        body: 'Open the theme template file where you want to show the lightbox — for example <code>single.php</code>, <code>page.php</code>, or a custom template part.'
                    },
                    {
                        num: 3,
                        title: 'Render via do_shortcode',
                        body: 'Add <code>&lt;?php echo do_shortcode(\'[lbb-lightbox-block id=YOUR_ID]\'); ?&gt;</code> in your template (replace <em>YOUR_ID</em> with your actual post ID) to render the block on the front end.'
                    }
                ]
            }
        ]
    },
    changelogs: [
        {
            version: '1.4.0 - 15 December, 2026',
            type: 'new',
            list: [
                '<strong>New</strong> Image Protection: turn off right-click, long-press and image dragging, and hide download buttons.',
                '<strong>New</strong> Settings → Uninstall can delete the plugin data when the plugin is deleted (off by default).',
                '<strong>Update</strong> The lightbox popup now uses Peekbox, and Plyr is updated to 3.8.5.',
                '<strong>Update</strong> Removed the Freemius Lite SDK and the temporary deal page.',
                '<strong>Update</strong> The dashboard and the player load nothing from other sites.'
            ]
        },
        {
            version: '1.3.0 - 14 Nov, 2026',
            type: 'new',
            list: [
                '<strong>New</strong> Auto Lightbox opens Image and Gallery block images, Classic editor images and WooCommerce description images in the lightbox, site-wide.'
            ]
        },
        {
            version: '1.2.2 - 27 Oct, 2026',
            type: 'update',
            list: [
                '<strong>Fix</strong> Portrait images are no longer cropped in the lightbox, and captions with HTML or links display correctly.'
            ]
        },
        {
            version: '1.2.1 - 26 Oct, 2026',
            type: 'update',
            list: [
                '<strong>Security</strong> Item URLs only allow http and https; Cloudflare Stream videos play again.'
            ]
        },
        {
            version: '1.2.0 - 19 Oct, 2026',
            type: 'new',
            list: [
                '<strong>New</strong> Lazy Load, responsive srcset, WebP images and Crop Position for gallery images.'
            ]
        },
        {
            version: '1.1.45 - 17 July, 2026',
            type: 'update',
            list: [
                '<strong>Fix</strong> CSS and JS were missing when the block was added from the block editor search.'
            ]
        },
        {
            version: '1.1.44 - 23 June, 2026',
            type: 'new',
            list: [
                '<strong>New</strong> Added a new, modern dashboard.'
            ]
        }
    ],
    changelogsLimit: 6,
    changelogsReadMoreLabel: 'View More Changelogs',
});
