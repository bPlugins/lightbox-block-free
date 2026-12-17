import { useEffect, useRef, useState } from 'react';
import apiFetch from '@wordpress/api-fetch';
import { __ } from '@wordpress/i18n';

import { Toggle, PREVIEW_TILES } from '../AutoLightbox/AutoLightboxSettings';
import { checkIcon, layersIcon, shieldIcon } from '../LazyLoad/icons';
import '../AutoLightbox/settingsBase.scss';
import './protection.scss';

// Same as LBBImageProtection::defaults() in PHP; keep in sync with Pro's Protection page
const DEFAULTS = { enabled: false, rightClick: true, download: true };

const ROWS = [
    { key: 'rightClick', label: __('Disable Right-Click & Long-Press', 'lightbox-block'), help: __('No "Save image" menu on gallery images, the lightbox image, videos and audio: not with a right-click on computers, not with a long-press on phones and tablets.', 'lightbox-block') },
    { key: 'download', label: __('Hide Download Buttons', 'lightbox-block'), help: __('Hides the Download buttons that Lightbox Block Pro adds to the lightbox toolbar and the video / audio players.', 'lightbox-block') },
];

const COVERED = [
    { title: __('Lightbox Block galleries', 'lightbox-block'), text: __('Thumbnails and every media type.', 'lightbox-block') },
    { title: __('The lightbox itself', 'lightbox-block'), text: __('The full-size image, the one most worth taking.', 'lightbox-block') },
    { title: __('Auto Lightbox images', 'lightbox-block'), text: __('Image and Gallery block images it opens.', 'lightbox-block') },
];

const NOT_COVERED = [
    __('Screenshots', 'lightbox-block'),
    __('Browser developer tools and page source', 'lightbox-block'),
    __('Images outside Lightbox Block', 'lightbox-block'),
];

// A sample image that behaves as the settings say: try right-click, drag or long-press on it
const LivePreview = ({ settings }) => {
    const { enabled, rightClick } = settings;
    const [message, setMessage] = useState('');
    const timer = useRef();

    useEffect(() => () => clearTimeout(timer.current), []);

    const flash = text => {
        setMessage(text);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setMessage(''), 1800);
    };

    const on = key => enabled && settings[key];

    // Drag has no setting: always blocked while protection is on, as on the front end
    return <div className={`lbbProtectPreview${enabled ? ' isNoDrag' : ''}${enabled && rightClick ? ' isNoTouch' : ''}`}>
        <img
            src={PREVIEW_TILES[1]}
            alt={__('Sample photo', 'lightbox-block')}
            onContextMenu={e => {
                if (on('rightClick')) {
                    e.preventDefault();
                    flash(__('Right-click blocked', 'lightbox-block'));
                }
            }}
            onDragStart={e => {
                if (enabled) {
                    e.preventDefault();
                    flash(__('Drag blocked', 'lightbox-block'));
                }
            }}
        />
        <span className={`lbbProtectBadge${enabled ? ' isOn' : ''}`}>{shieldIcon} {enabled ? __('Protected', 'lightbox-block') : __('Not protected', 'lightbox-block')}</span>
        {message && <span className='lbbProtectToast' role='status'>{message}</span>}
        <p className='lbbHelp'>
            {enabled
                ? __('Right-click or drag the image to try it.', 'lightbox-block')
                : __('Right-click the image: the browser offers to save it.', 'lightbox-block')}
        </p>
    </div>;
};

// Lightbox → Settings → Protection (Free): right-click, drag and long-press saving off on our images, Download buttons hidden
const ProtectionSettings = ({ protection }) => {
    const initial = { ...DEFAULTS, ...(protection || {}) };
    const [settings, setSettings] = useState(initial);
    const [saved, setSaved] = useState(initial);
    const [status, setStatus] = useState('');
    const isDirty = JSON.stringify(settings) !== JSON.stringify(saved);
    const { enabled } = settings;
    const update = (key, value) => setSettings(prev => ({ ...prev, [key]: value }));

    const save = async () => {
        setStatus('saving');
        try {
            const res = await apiFetch({ path: '/wp/v2/settings', method: 'POST', data: { lbb_protection: settings } });
            const next = { ...DEFAULTS, ...(res?.lbb_protection || {}) };
            setSettings(next);
            setSaved(next);
            setStatus('saved');
            setTimeout(() => setStatus(''), 2500);
        } catch (e) {
            setStatus('error');
        }
    };

    useEffect(() => {
        const onLeave = e => {
            if (isDirty) {
                e.preventDefault();
                e.returnValue = '';
            }
        };
        window.addEventListener('beforeunload', onLeave);
        return () => window.removeEventListener('beforeunload', onLeave);
    }, [isDirty]);

    return <div className='lbbLazyPage lbbProtectPage'>
        <section className={`lbbHero${enabled ? ' isOn' : ''}`}>
            <div className='lbbHeroIcon'>{shieldIcon}</div>
            <div className='lbbHeroText'>
                <span className='lbbEyebrow'>{__('Site-wide', 'lightbox-block')}</span>
                <h1>{__('Image Protection', 'lightbox-block')}</h1>
                <p>{__('Stop visitors from saving your gallery and lightbox images with a right-click, a drag or a long-press.', 'lightbox-block')}</p>
            </div>
            <div className='lbbHeroSwitch'>
                <span className={`lbbStatus${enabled ? ' isOn' : ''}`}>{enabled ? __('Active', 'lightbox-block') : __('Off', 'lightbox-block')}</span>
                <Toggle checked={enabled} onChange={val => update('enabled', val)} label={__('Image Protection', 'lightbox-block')} />
            </div>
        </section>

        <section className='lbbCard lbbInfoCard isWide'>
            <span className='lbbInfoIcon'>{layersIcon}</span>
            <div>
                <h4>{__('Every gallery, or just some', 'lightbox-block')}</h4>
                <p>{__('These settings apply to all galleries and Auto Lightbox images. To change one gallery, use Lightbox block → General → Protection. Protection is a deterrent: it stops casual copying, but a screenshot or the browser\'s developer tools can still get an image.', 'lightbox-block')}</p>
            </div>
        </section>

        <div className='lbbLazyGrid'>
            <div className='lbbLazyMain'>
                <section className={`lbbCard${enabled ? '' : ' isMuted'}`}>
                    <div className='lbbCardHead'>
                        <div>
                            <h3>{__('Protection', 'lightbox-block')}</h3>
                            <p>{__('Choose what visitors can\'t do with your images.', 'lightbox-block')}</p>
                        </div>
                    </div>
                    {ROWS.map(row => <div key={row.key} className='lbbField lbbFieldRow'>
                        <div>
                            <div className='lbbFieldLabel'><label>{row.label}</label></div>
                            <p className='lbbHelp'>{row.help}</p>
                        </div>
                        <Toggle checked={!!settings[row.key]} onChange={val => update(row.key, val)} label={row.label} />
                    </div>)}
                </section>

                <section className='lbbCard'>
                    <div className='lbbCardHead'>
                        <div>
                            <h3>{__('Where It Works', 'lightbox-block')}</h3>
                            <p>{__('Scripts load only on pages that have one of these.', 'lightbox-block')}</p>
                        </div>
                    </div>
                    <ul className='lbbProtectList'>
                        {COVERED.map(item => <li key={item.title}>
                            <span className='lbbCheck'>{checkIcon}</span>
                            <div><strong>{item.title}</strong><small>{item.text}</small></div>
                        </li>)}
                    </ul>
                    <p className='lbbProtectLimits'>
                        <strong>{__('Not stopped:', 'lightbox-block')}</strong> {NOT_COVERED.join(' · ')}
                    </p>
                </section>
            </div>

            <aside className='lbbLazySide'>
                <div className='lbbCard'>
                    <div className='lbbCardHead'><div><h3>{__('Live Preview', 'lightbox-block')}</h3><p>{__('Uses the settings above, saved or not.', 'lightbox-block')}</p></div></div>
                    <LivePreview settings={settings} />
                </div>
            </aside>
        </div>

        <div className={`lbbSaveBar${isDirty ? ' isDirty' : ''}`}>
            <span className='lbbSaveStatus'>
                {'saving' === status ? __('Saving…', 'lightbox-block') :
                    'saved' === status ? <>{checkIcon} {__('Settings saved', 'lightbox-block')}</> :
                        'error' === status ? __('Could not save. Please try again.', 'lightbox-block') :
                            isDirty ? __('You have unsaved changes', 'lightbox-block') : __('All changes saved', 'lightbox-block')}
            </span>
            <div className='lbbSaveActions'>
                <button type='button' className='lbbGhostBtn' onClick={() => setSettings({ ...DEFAULTS })}>{__('Reset to defaults', 'lightbox-block')}</button>
                <button type='button' className='lbbPrimaryBtn' disabled={!isDirty || 'saving' === status} onClick={save}>{__('Save Changes', 'lightbox-block')}</button>
            </div>
        </div>
    </div>;
};
export default ProtectionSettings;
