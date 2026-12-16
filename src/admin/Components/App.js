import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

// The free variant: no plan flag and no Pro ad panel in this bundle.
import Welcome from '../../../../bpl-tools/Admin/Welcome/Free';
import UninstallSettings from '../../../../bpl-tools/Admin/Settings';
import Demos from './Demos';
import Pricing from './Pricing';
import FeatureCompare from './FeatureCompare';

import Layout from './Layout';
import SettingsLayout from './Settings/SettingsLayout';
import AutoLightboxSettings from './AutoLightbox/AutoLightboxSettings';
import ProtectionSettings from './Protection/ProtectionSettings';
import LazyLoadProNotice from './LazyLoad/LazyLoadProNotice';
import { demoInfo, settingsInfo, welcomeInfo } from '../utils/data';

const App = (props) => {
    const { adminUrl } = props;

    return <Router>
        <Routes>
            <Route path='/' element={<Layout {...props} />}>
                <Route index element={<Welcome {...props} {...welcomeInfo(adminUrl)} />} />
                <Route path='welcome' element={<Welcome {...props} {...welcomeInfo(adminUrl)} />} />
                <Route path='demos' element={<Demos {...props} demoInfo={demoInfo} />} />
                {/* Site-wide settings: left tabs, the active tab on the right */}
                <Route path='settings' element={<SettingsLayout />}>
                    <Route index element={<Navigate to='auto-lightbox' replace />} />
                    <Route path='auto-lightbox' element={<AutoLightboxSettings {...props} />} />
                    <Route path='protection' element={<ProtectionSettings {...props} />} />
                    <Route path='lazy-load' element={<LazyLoadProNotice {...props} />} />
                    <Route path='uninstall' element={<UninstallSettings {...props} {...settingsInfo} />} />
                    <Route path='*' element={<Navigate to='/settings/auto-lightbox' replace />} />
                </Route>
                <Route path='lazy-load' element={<Navigate to='/settings/lazy-load' replace />} />
                <Route path='pricing' element={<Pricing />} />
                <Route path='feature-comparison' element={<FeatureCompare />} />
                <Route path='*' element={<Navigate to='/welcome' replace />} />
            </Route>
        </Routes>
    </Router>;
};
export default App;
