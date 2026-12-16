import { getAssetsUrl } from './assetsUrl';

// The placeholder thumbnail ships with the plugin. Older blocks saved the URL of a remote copy instead.
const assetsUrl = getAssetsUrl();
export const placeholderImg = assetsUrl ? `${assetsUrl}img/placeholder.svg` : '';
export const OLD_PLACEHOLDER_IMG = 'https://bblockswp.com/wp-content/demo/img/green-hill.jpg';

// Shows the bundled placeholder in place of the old remote one, so saved blocks never load it
export const localImg = url => (OLD_PLACEHOLDER_IMG === url ? placeholderImg : url);
export const isPlaceholderImg = url => !!url && (OLD_PLACEHOLDER_IMG === url || placeholderImg === url);
