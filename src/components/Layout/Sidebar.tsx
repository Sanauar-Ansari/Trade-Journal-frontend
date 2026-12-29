
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, FileBarChart, Store, type LucideIcon } from 'lucide-react';
import SidebarHeader from './SidebarHeader';
import SidebarFooter from './SidebarFooter';
import React from 'react';

interface NavItem {
    id: string;
    label: string;
    icon: LucideIcon;
    path: string;
}

const navItems: NavItem[] = [
    { id: '1', label: 'Dashboard', icon: LayoutDashboard, path: '/' },
    // { id: '2', label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
    { id: '3', label: 'Reports', icon: FileBarChart, path: '/reports' },
    { id: '4', label: 'Vendor', icon: Store, path: '/vendor' },
    // { id: '5', label: 'Sign In', icon: Home, path: '/signin' },
];

const Sidebar = () => {
    return (
        <div className="w-50 bg-white border-r border-gray-200 h-screen flex flex-col">
            <SidebarHeader />
            <nav className="flex-1 p-4 space-y-2">
                {navItems.map((item) => {
                    const Icon = item.icon;
                    return (
                        <NavLink
                            key={item.id}
                            to={item.path}
                            end={item.path === '/'}
                            className={({ isActive }) =>
                                `flex items-center gap-3 p-2 mb-2 rounded transition-colors ${
                                    isActive
                                        ? 'bg-gray-100 text-gray-900 font-medium'
                                        : 'text-gray-700 hover:bg-gray-100'
                                }`
                            }
                        >
                            <Icon size={18} />
                            <span>{item.label}</span>
                        </NavLink>
                    );
                })}
            </nav>

            <SidebarFooter />
        </div>
    );
};

export default Sidebar;