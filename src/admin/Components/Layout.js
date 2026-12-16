import { Outlet, Link, useLocation } from 'react-router-dom';
import { __ } from '@wordpress/i18n';

// The free variant: no plan flag in this bundle.
import Header from '../../../../bpl-tools/Admin/Header/Free';

const navigation = () => [
    { name: __('Welcome', 'lightbox-block'), href: '/welcome' },
    { name: __('Demos', 'lightbox-block'), href: '/demos' },
    { name: __('Settings', 'lightbox-block'), href: '/settings/auto-lightbox', base: '/settings' },
    { name: __('Pricing', 'lightbox-block'), href: '/pricing' },
    { name: __('Feature Comparison', 'lightbox-block'), href: '/feature-comparison' }
];

const Layout = (props) => {
    const location = useLocation();

    return <div className='bPlDashboard'>
        <Header {...props}>
            <nav className='bPlDashboardNav'>
                {navigation()
                    .map((item, index) => <Link
                        key={index}
                        to={item.href}
                        className={`navLink ${location.pathname === item.href || (item.base && location.pathname.startsWith(item.base)) ? 'active' : ''}`}
                    >
                        {item.name}
                    </Link>)}
            </nav>
        </Header>

        <main className='bPlDashboardMain'>
            <Outlet />
        </main>
    </div>
}
export default Layout;
