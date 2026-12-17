import { __ } from '@wordpress/i18n';
import { PanelBody, ToggleControl, Button } from '@wordpress/components';

import { Badge, HelpTooltip } from '../../../../../../bpl-tools/Components';

const helpLabel = (label, text) => <>{label}<HelpTooltip text={text} /></>;

// block.json default {} reaches the editor as [] (PHP JSON), so arrays count as "no overrides"
const overridesOf = value => (value && 'object' === typeof value && !Array.isArray(value)) ? value : {};

// Same as BPLLB_Image_Protection::defaults() in PHP
const PROTECT_DEFAULTS = { enabled: false, rightClick: true, download: true };

// Image Protection (Free): site values (Lightbox → Settings → Protection) + this block's overrides; a change stores only that key
const ProtectionPanel = ({ attributes, setAttributes }) => {
    const own = overridesOf(attributes.protection);
    const value = { ...PROTECT_DEFAULTS, ...(window.bpllbProtectionDefaults || {}), ...own };
    const hasOwn = !!Object.keys(own).length;
    const set = (key, val) => setAttributes({ protection: { ...own, [key]: val } });

    return <PanelBody className='bPlPanelBody lbbLazyPanel' title={<>{__('Protection', 'lightbox-block')} <Badge className='ml5' /></>} initialOpen={false}>
        <p className='lbbLazyNote'>
            {hasOwn ? __('This gallery uses its own settings.', 'lightbox-block') : __('Using global settings.', 'lightbox-block')}{' '}
            {hasOwn ?
                <Button variant='link' onClick={() => setAttributes({ protection: {} })}>{__('Reset to global', 'lightbox-block')}</Button> :
                <a href={window.bpllbProtectionSettingsUrl} target='_blank' rel='noreferrer'>{__('Edit defaults', 'lightbox-block')}</a>}
        </p>

        <ToggleControl
            label={helpLabel(__('Protect Images', 'lightbox-block'), __('Stops casual saving of this gallery\'s images. Screenshots and browser developer tools still work.', 'lightbox-block'))}
            checked={!!value.enabled}
            onChange={val => set('enabled', val)}
        />

        {value.enabled && <>
            <ToggleControl
                className='mt10'
                label={helpLabel(__('Disable Right-Click & Long-Press', 'lightbox-block'), __('No "Save image" menu on computers (right-click) or on phones and tablets (long-press).', 'lightbox-block'))}
                checked={!!value.rightClick}
                onChange={val => set('rightClick', val)}
            />
            <ToggleControl
                className='mt10'
                label={helpLabel(__('Hide Download Buttons', 'lightbox-block'), __('Hides the Download buttons that Lightbox Block Pro adds to the lightbox toolbar and the video / audio players.', 'lightbox-block'))}
                checked={!!value.download}
                onChange={val => set('download', val)}
            />
        </>}
    </PanelBody>;
};
export default ProtectionPanel;
