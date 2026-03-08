import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../contexts/AuthContext';
import userService, { FriendResponse } from '../../../services/user';
import Avatar from '../../atoms/Avatar';
import NewMessageComponent from '../../messenger/NewMessageComponent';
import renderRoleBadge from '../../../utils/render';

const LeftSidebar: React.FC<{ className?: string }> = ({ className }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [friends, setFriends] = useState<FriendResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeChatId, setActiveChatId] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const pathName = location?.pathname.split('/')[1];

  useEffect(() => {
    const fetchFriends = async () => {
      if (!user?.id) return;

      setLoading(true);
      try {
        const friendsData = await userService.getUserFriends(Number(user.id));
        setFriends(friendsData);
        setError(null);
      } catch (err) {
        setError('Failed to load friends');
      } finally {
        setLoading(false);
      }
    };

    fetchFriends();
  }, [user]);

  const handleNavigateToProfile = (userId: number) => {
    navigate(`/profile/${userId}`);
  };

  const handleChatClick = (e: React.MouseEvent, friendId: number) => {
    e.stopPropagation(); // Prevent navigating to profile
    setActiveChatId(activeChatId === friendId ? null : friendId);
  };

  const handleCloseChat = () => {
    setActiveChatId(null);
  };

  const getActiveFriend = () => {
    return friends.find((friend) => friend.id === activeChatId);
  };

  const filteredFriends = searchTerm
    ? friends.filter((friend) =>
        friend.fullName?.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    : friends;

  return (
    <div
      className={`scrollbar-thin scrollbar-thumb-red-900 scrollbar-track-transparent sticky top-[56px] h-[calc(100vh-56px)] w-[22.5rem] overflow-y-auto rounded-xl border border-red-900/20 bg-gray-800/95 px-4 py-5 shadow-md shadow-red-900/5 transition-all duration-300 ${className}`}
    >
      {/* Navigation Tabs */}
      <div className="mb-6 space-y-2">
        <div
          className={`flex cursor-pointer items-center space-x-3 rounded-xl p-3 transition-all duration-200 ${
            pathName === 'newsfeed' || !pathName
              ? 'border border-red-900/30 bg-gradient-to-r from-red-900/20 to-transparent shadow-md shadow-red-900/10'
              : 'border border-red-500/30 hover:bg-red-900/10'
          }`}
          onClick={() => navigate('/')}
        >
          <div
            className={`flex h-9 w-9 items-center justify-center rounded-full ${pathName === 'newsfeed' || !pathName ? 'bg-red-900/20' : 'bg-gray-800 group-hover:bg-red-900/20'}`}
          >
            <i
              className={`fas fa-home text-lg ${pathName === 'newsfeed' || !pathName ? 'text-red-500' : 'text-gray-400'}`}
            ></i>
          </div>
          <span
            className={`text-base font-medium ${pathName === 'newsfeed' || !pathName ? 'text-red-500' : 'text-gray-300 group-hover:text-red-400'}`}
          >
            Home
          </span>
        </div>

        <div
          className={`flex cursor-pointer items-center space-x-3 rounded-xl p-3 transition-all duration-200 ${
            pathName === 'users'
              ? 'border border-red-900/30 bg-gradient-to-r from-red-900/20 to-transparent shadow-md shadow-red-900/10'
              : 'border border-red-500/30 hover:bg-red-900/10'
          }`}
          onClick={() => navigate('/users')}
        >
          <div
            className={`flex h-9 w-9 items-center justify-center rounded-full ${pathName === 'users' ? 'bg-red-900/20' : 'bg-gray-800 group-hover:bg-red-900/20'}`}
          >
            <i
              className={`fas fa-users text-lg ${pathName === 'users' ? 'text-red-500' : 'text-gray-400'}`}
            ></i>
          </div>
          <span
            className={`text-base font-medium ${pathName === 'users' ? 'text-red-500' : 'text-gray-300 group-hover:text-red-400'}`}
          >
            Users
          </span>
        </div>

        <div
          className={`flex cursor-pointer items-center space-x-3 rounded-xl p-3 transition-all duration-200 ${
            pathName === 'profile'
              ? 'border border-red-900/30 bg-gradient-to-r from-red-900/20 to-transparent shadow-md shadow-red-900/10'
              : 'border border-red-500/30 hover:bg-red-900/10'
          }`}
          onClick={() => navigate('/profile')}
        >
          <div
            className={`flex h-9 w-9 items-center justify-center rounded-full ${pathName === 'profile' ? 'bg-red-900/20' : 'bg-gray-800 group-hover:bg-red-900/20'}`}
          >
            <i
              className={`fas fa-user text-lg ${pathName === 'profile' ? 'text-red-500' : 'text-gray-400'}`}
            ></i>
          </div>
          <span
            className={`text-base font-medium ${pathName === 'profile' ? 'text-red-500' : 'text-gray-300 group-hover:text-red-400'}`}
          >
            Profile
          </span>
        </div>
      </div>

      {/* Search bar */}
      <div className="relative mb-5">
        <input
          type="text"
          placeholder="Search friends..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full rounded-full border border-gray-700 bg-gray-900/50 px-4 py-2 pl-10 text-sm text-white placeholder-gray-500 transition-all focus:border-red-500/50 focus:outline-none focus:ring-2 focus:ring-red-500/20"
        />
        <i className="fas fa-search absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"></i>
        {searchTerm && (
          <button
            onClick={() => setSearchTerm('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white"
          >
            <i className="fas fa-times text-xs"></i>
          </button>
        )}
      </div>

      {/* Friends Section */}
      <div className="mb-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-white">Friends</h2>
          <span
            className="cursor-pointer text-sm text-red-500 hover:text-red-400 hover:underline"
            onClick={() => navigate('/users')}
          >
            Data
          </span>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center space-y-2 py-6">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-gray-700 border-t-red-500"></div>
            <p className="text-sm text-gray-400">Loading friends...</p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center rounded-lg border border-red-900/30 bg-red-900/20 py-6">
            <i className="fas fa-exclamation-circle mb-2 text-2xl text-red-500"></i>
            <p className="text-sm text-red-400">{error}</p>
            <button
              className="mt-3 rounded-full bg-gray-700 px-4 py-1 text-xs text-white hover:bg-gray-600"
              onClick={() => window.location.reload()}
            >
              Retry
            </button>
          </div>
        ) : filteredFriends.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-lg border border-gray-700 bg-gray-900 py-8">
            {searchTerm ? (
              <>
                <i className="fas fa-search mb-2 text-2xl text-gray-600"></i>
                <p className="text-sm text-gray-500">No friends found</p>
              </>
            ) : (
              <>
                <i className="fas fa-user-friends mb-2 text-2xl text-gray-600"></i>
                <p className="text-sm text-gray-500">You have no friends yet</p>
                <button
                  className="mt-3 rounded-full bg-gray-700 px-4 py-1 text-xs text-white hover:bg-gray-600"
                  onClick={() => navigate('/users')}
                >
                  Find Friends
                </button>
              </>
            )}
          </div>
        ) : (
          <ul className="space-y-1.5">
            {filteredFriends.map((friend, index) => (
              <li
                key={index}
                className="group relative flex cursor-pointer items-center space-x-3 rounded-lg p-2.5 transition-all duration-200 hover:bg-red-900/10"
                onClick={() => handleNavigateToProfile(friend.id)}
              >
                <div className="relative">
                  <Avatar
                    src={friend.avatarUrl}
                    alt={friend.fullName || 'User avatar'}
                    size="md"
                    className="border border-gray-600 transition-transform duration-300 group-hover:scale-105 group-hover:border-red-500/50"
                  />
                  <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-gray-800 bg-green-500"></span>
                </div>
                <div className="min-w-0 flex-1 transition-all duration-200 group-hover:translate-x-0.5">
                  <p className="flex items-center gap-2 truncate text-sm font-semibold text-gray-200">
                    {friend.fullName}
                    {renderRoleBadge(user)}
                  </p>
                </div>
                <button
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-red-900/20 bg-red-900/10 text-red-500 opacity-0 transition-all duration-200 hover:bg-red-900/30 group-hover:opacity-100"
                  onClick={(e) => handleChatClick(e, friend.id)}
                  aria-label="Chat with friend"
                >
                  <i className="fas fa-comment text-xs"></i>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Chat popup */}
      {activeChatId && getActiveFriend() && (
        <NewMessageComponent
          friend={getActiveFriend() as FriendResponse}
          onClose={handleCloseChat}
        />
      )}
    </div>
  );
};

export default LeftSidebar;
