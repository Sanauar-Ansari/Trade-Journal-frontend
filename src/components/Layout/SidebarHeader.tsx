import React from 'react';

const SidebarHeader = () => {

    const getUserData = () => {
        const userData = localStorage.getItem('userData') || sessionStorage.getItem('userData');
        return userData ? JSON.parse(userData) : null;
    }

    const userData = getUserData();

    return (
        <div className="p-4 border-b border-gray-200">
            <h1 className="text-lg font-medium">{userData?.userName || 'User'}</h1>
            <p className="text-sm text-gray-500">{userData?.email || 'user@example.com'}</p>
        </div>
    );
};

export default SidebarHeader;