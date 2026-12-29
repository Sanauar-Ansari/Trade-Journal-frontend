import { LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const SidebarFooter = () => {
    const navigate = useNavigate();

    const handleSignOut = () => {
        localStorage.removeItem('isAuthenticated');
        localStorage.removeItem('authExpiry');
        localStorage.removeItem('userData');
        sessionStorage.removeItem('isAuthenticated');
        sessionStorage.removeItem('userData');
        navigate('/signin', { replace: true });
    };

    return (
        <div className="p-4 border-t border-slate-800">
               <button
          onClick={handleSignOut}
          className="w-full mt-2 flex items-center space-x-3 px-4 py-3 rounded-lg text-gray-600 hover:bg-red-50 hover:text-red-600 transition-all duration-200 group"
        >
          <LogOut className="w-5 h-5" />
          <span className="font-medium">Sign Out</span>
        </button>
        </div>
    );
};

export default SidebarFooter;