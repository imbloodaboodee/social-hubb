import { LogIn, LogOut, Settings } from 'lucide-react';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

interface MenuLoginProps {
  isVisible: boolean;
  onClose: () => void;
}

const MenuLogin: React.FC<MenuLoginProps> = ({ isVisible, onClose }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleAuth = () => {
    setIsAuthenticated(!isAuthenticated);
    logout();
    onClose(); // Close dropdown after action
    navigate('/login');
  };

  const handleAdminNavigation = () => {
    navigate('/admin');
    onClose(); // Close dropdown after action
  };

  // Check if user is an admin
  const isAdmin = user?.role === 'ADMIN';

  if (!isVisible) return null; // Hide component if not visible

  return (
    <div className="fixed right-4 top-[4rem] z-50 w-48 overflow-hidden rounded-lg border border-gray-700 bg-gray-900 shadow-xl ring-1 ring-red-900/10">
      {/* Admin option - only visible for admin users */}
      {isAdmin && (
        <button
          onClick={handleAdminNavigation}
          className="flex w-full items-center border-b border-gray-700 px-4 py-2.5 text-left font-medium text-gray-200 transition hover:bg-red-900/20 hover:text-red-500"
        >
          <Settings className="mr-2 h-4 w-4" />
          System Management
        </button>
      )}

      {/* Logout/Login button */}
      <button
        onClick={() => handleAuth()}
        className="flex w-full items-center px-4 py-2.5 text-left font-medium text-gray-200 transition hover:bg-red-900/20 hover:text-red-500"
      >
        {user ? (
          <>
            <LogOut className="mr-2 h-4 w-4" />
            Logout
          </>
        ) : (
          <>
            <LogIn className="mr-2 h-4 w-4" />
            Login
          </>
        )}
      </button>
    </div>
  );
};

export default MenuLogin;
