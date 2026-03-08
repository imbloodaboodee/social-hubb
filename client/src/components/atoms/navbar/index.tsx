import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Tooltip } from 'react-tooltip';
import { useAuth } from '../../../contexts/AuthContext';
import { useNotification } from '../../../contexts/NotificationContext';
import MenuLogin from '../../menu/MenuLogin';
import MessageList from '../../messenger/MessageList';
import Avatar from '../Avatar';
import { HOME } from '../../../routes/routes';

const Navbar: React.FC = () => {
  const location = useLocation();
  const { user } = useAuth();
  const { unreadMessages, resetUnreadMessages, isMessageEditorOpen } =
    useNotification();
  const pathName = location?.pathname.split('/')[1];
  const [showMessages, setShowMessages] = useState<boolean>(false);
  const [showMenu, setShowMenu] = useState<boolean>(false);
  const [isMobile, setIsMobile] = useState<boolean>(window.innerWidth < 768);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };

    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const toggleMenuLogin = () => {
    setShowMenu((prev) => !prev);
  };

  const toggleMessageList = () => {
    setShowMessages((prev) => !prev);
    // Reset unread messages counter when opening the message list
    if (!showMessages) {
      resetUnreadMessages();
    }
  };

  return (
    <div>
      <MessageList
        isVisible={showMessages}
        onClose={() => setShowMessages(false)}
      />
      <MenuLogin isVisible={showMenu} onClose={() => setShowMenu(false)} />
      <div className="fixed z-50 w-full border-b border-red-900/20 bg-gray-900/95 shadow-lg backdrop-blur-md transition-all duration-300">
        <div className="mx-auto px-3 sm:px-4">
          <div className="flex h-16 justify-between">
            {/* Logo and Search - Left Section */}
            <div className="flex flex-shrink-0 items-center">
              <div className="flex items-center">
                <Link to={HOME} className="group flex items-center">
                  <span className="transform bg-gradient-to-r from-red-600 to-red-500 bg-clip-text text-[2.5rem] font-bold text-transparent transition-all duration-300 group-hover:scale-105">
                    Social Hub
                  </span>
                </Link>
              </div>
            </div>

            {/* User Actions - Right Section */}
            <div className="flex items-center justify-end space-x-4 pr-2">
              {/* Messages */}
              <div className="relative">
                <button
                  onClick={toggleMessageList}
                  className="group flex h-10 w-10 items-center justify-center rounded-full border border-gray-700 bg-gray-800 text-gray-300 shadow-md transition-all duration-200 hover:bg-gray-700 hover:text-red-500 active:scale-95"
                  id="messages"
                >
                  <i className="fab fa-facebook-messenger text-lg transition-transform group-hover:scale-110"></i>
                  {unreadMessages > 0 && !isMessageEditorOpen && (
                    <span className="absolute -right-1 -top-1 flex h-5 w-5 animate-pulse items-center justify-center rounded-full bg-red-600 text-[10px] font-bold text-white shadow-sm shadow-red-900/50">
                      {unreadMessages > 9 ? '9+' : unreadMessages}
                    </span>
                  )}
                </button>
                <Tooltip
                  place="bottom"
                  anchorSelect="#messages"
                  content="Tin nhắn"
                />
              </div>

              {/* User Profile */}
              <Link to="/profile" className="group relative">
                <button className="flex h-10 items-center justify-center space-x-2 rounded-full border border-gray-700 bg-gray-800 px-3 text-gray-300 shadow-md transition-all duration-200 hover:bg-gray-700 hover:text-white active:scale-95">
                  <div className="relative">
                    <Avatar
                      src={user?.avatarUrl}
                      alt={user?.fullName || 'User avatar'}
                      size="sm"
                      className="border-2 border-gray-700 transition-all duration-300 group-hover:scale-105 group-hover:border-red-500"
                    />
                    <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-gray-800 bg-green-500"></span>
                  </div>
                  {!isMobile && (
                    <div className="flex max-w-[120px] items-center overflow-hidden transition-all duration-200">
                      <p className="truncate text-sm font-semibold">
                        {user?.fullName || 'User'}
                      </p>
                    </div>
                  )}
                </button>
                <div className="absolute inset-0 rounded-full bg-red-500/10 opacity-0 transition-opacity duration-200 group-hover:opacity-100"></div>
              </Link>

              {/* Menu */}
              <button
                onClick={toggleMenuLogin}
                className="group flex h-10 w-10 items-center justify-center rounded-full border border-gray-700 bg-gray-800 text-gray-300 shadow-md transition-all duration-200 hover:bg-gray-700 hover:text-red-500 active:scale-95"
                id="menu"
              >
                <i className="fas fa-bars text-lg transition-transform group-hover:scale-110"></i>
              </button>
              <Tooltip place="bottom" anchorSelect="#menu" content="Menu" />
            </div>
          </div>

          {/* Mobile Navigation */}
          {isMobile && (
            <div className="flex justify-around border-t border-gray-800 bg-gray-900 pb-2 pt-2">
              <Link
                to={HOME}
                className={`px-3 pt-2 transition-all duration-200 ${pathName === 'newsfeed' || pathName === '' ? 'text-red-500' : 'text-gray-500'}`}
              >
                <div className="flex flex-col items-center">
                  <i
                    className={`fas fa-home text-xl ${pathName === 'newsfeed' || pathName === '' ? 'animate-pulse' : ''}`}
                  ></i>
                  <span className="mt-1 text-xs font-medium">Home</span>
                </div>
              </Link>
              <Link
                to="/users"
                className={`px-3 pt-2 transition-all duration-200 ${pathName === 'users' ? 'text-red-500' : 'text-gray-500'}`}
              >
                <div className="flex flex-col items-center">
                  <i
                    className={`fas fa-users text-xl ${pathName === 'users' ? 'animate-pulse' : ''}`}
                  ></i>
                  <span className="mt-1 text-xs font-medium">Users</span>
                </div>
              </Link>
              <button
                onClick={toggleMessageList}
                className={`px-3 pt-2 text-gray-500 transition-all duration-200 hover:text-gray-300`}
              >
                <div className="relative flex flex-col items-center">
                  <i className="fab fa-facebook-messenger text-xl"></i>
                  {unreadMessages > 0 && !isMessageEditorOpen && (
                    <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-600 text-[10px] font-bold text-white">
                      {unreadMessages > 9 ? '9+' : unreadMessages}
                    </span>
                  )}
                  <span className="mt-1 text-xs font-medium">Messages</span>
                </div>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Navbar;
