import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Avatar from '../components/atoms/Avatar';
import { useAuth } from '../contexts/AuthContext';
import friendshipService from '../services/friendship';
import userService, { UserPublicResponse } from '../services/user';
import renderRoleBadge from '../utils/render';

const UserSearch: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [users, setUsers] = useState<UserPublicResponse[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState<'all' | 'friends' | 'pending'>('all');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch users from API
  useEffect(() => {
    const fetchUsers = async () => {
      if (!user?.id) return;

      setIsLoading(true);
      try {
        // Get all users with search keyword
        const usersData = await userService.getAllUsersPublic(searchTerm);
        setUsers(usersData);
        setError(null);
      } catch (err) {
        setError('Failed to load users. Please try again later.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchUsers();
  }, [user, searchTerm]);

  // Filter users based on filter
  const filteredUsers = users.filter((u) => {
    if (filter === 'friends') {
      return u.friendshipStatus === 'ACCEPTED';
    } else if (filter === 'pending') {
      return (
        u.friendshipStatus === 'PENDING' || u.friendshipStatus === 'REQUESTED'
      );
    } else {
      return true;
    }
  });

  // Handle navigation to user profile
  const navigateToUserProfile = (userId: number, e: React.MouseEvent) => {
    // Prevent navigation if clicking on buttons
    if ((e.target as HTMLElement).closest('button')) {
      return;
    }
    navigate(`/profile/${userId}`);
  };

  // Handle friend request
  const handleFriendRequest = async (userId: number) => {
    if (!user?.id) return;

    try {
      await friendshipService.sendFriendRequest(Number(user.id), userId);

      // Update local state
      setUsers(
        users.map((u) =>
          u.id === userId
            ? {
                ...u,
                friendshipStatus: 'PENDING',
              }
            : u,
        ),
      );
    } catch (err) {
      alert('Failed to send friend request. Please try again.');
    }
  };

  // Handle cancel friend request
  const handleCancelRequest = async (userId: number, friendshipId?: number) => {
    if (!friendshipId) return;

    try {
      await friendshipService.deleteFriendRequest(friendshipId);

      // Update local state
      setUsers(
        users.map((u) =>
          u.id === userId
            ? {
                ...u,
                friendshipStatus: undefined,
                friendshipId: undefined,
              }
            : u,
        ),
      );
    } catch (err) {
      alert('Failed to cancel friend request. Please try again.');
    }
  };

  // Handle unfriend
  const handleUnfriend = async (userId: number, friendshipId?: number) => {
    if (!friendshipId) return;

    try {
      await friendshipService.deleteFriendRequest(friendshipId);

      // Update local state
      setUsers(
        users.map((u) =>
          u.id === userId
            ? {
                ...u,
                friendshipStatus: undefined,
                friendshipId: undefined,
              }
            : u,
        ),
      );
    } catch (err) {
      alert('Failed to unfriend user. Please try again.');
    }
  };

  // Handle accept friend request
  const handleAcceptRequest = async (userId: number, friendshipId?: number) => {
    if (!friendshipId) return;

    try {
      await friendshipService.acceptFriendRequest(friendshipId);

      // Update local state
      setUsers(
        users.map((u) =>
          u.id === userId
            ? {
                ...u,
                friendshipStatus: 'ACCEPTED',
              }
            : u,
        ),
      );
    } catch (err) {
      alert('Failed to accept friend request. Please try again.');
    }
  };

  // Handle reject friend request
  const handleRejectRequest = async (userId: number, friendshipId?: number) => {
    if (!friendshipId) return;

    try {
      await friendshipService.deleteFriendRequest(friendshipId);

      // Update local state
      setUsers(
        users.map((u) =>
          u.id === userId
            ? {
                ...u,
                friendshipStatus: 'REJECTED',
              }
            : u,
        ),
      );
    } catch (err) {
      alert('Failed to reject friend request. Please try again.');
    }
  };

  // Effect for loading state
  useEffect(() => {
    if (filter !== 'all') {
      setIsLoading(true);
      const timer = setTimeout(() => {
        setIsLoading(false);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [filter]);

  return (
    <div className="min-h-screen bg-transparent">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8 text-center md:text-left">
          <h1 className="text-3xl font-bold text-white">Find Users</h1>
          <p className="mt-2 text-gray-400">
            Search and connect with other users on Social Hub
          </p>
        </div>

        <div className="mb-8 rounded-xl border border-gray-700 bg-gray-800 p-5 shadow-md transition-all duration-300 hover:shadow-lg">
          <div className="flex flex-col space-y-4 sm:flex-row sm:items-center sm:space-x-4 sm:space-y-0">
            <div className="relative flex-grow">
              <input
                type="text"
                placeholder="Search by name, username or bio..."
                className="w-full rounded-full border border-gray-600 bg-gray-900 px-5 py-3 pl-12 text-white placeholder-gray-500 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/40"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <i className="fas fa-search absolute left-5 top-1/2 -translate-y-1/2 text-gray-500"></i>
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm('')}
                  className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white"
                >
                  <i className="fas fa-times"></i>
                </button>
              )}
            </div>
            <div className="flex space-x-2">
              <button
                className={`rounded-full px-5 py-3 text-sm font-medium transition-all duration-200 ${
                  filter === 'all'
                    ? 'bg-red-600 text-white shadow-md shadow-red-600/20 hover:bg-red-700'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
                onClick={() => setFilter('all')}
              >
                <i className="fas fa-users mr-2"></i>
                All
              </button>
              <button
                className={`rounded-full px-5 py-3 text-sm font-medium transition-all duration-200 ${
                  filter === 'friends'
                    ? 'bg-red-600 text-white shadow-md shadow-red-600/20 hover:bg-red-700'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
                onClick={() => setFilter('friends')}
              >
                <i className="fas fa-user-friends mr-2"></i>
                Friends
              </button>
              <button
                className={`rounded-full px-5 py-3 text-sm font-medium transition-all duration-200 ${
                  filter === 'pending'
                    ? 'bg-red-600 text-white shadow-md shadow-red-600/20 hover:bg-red-700'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
                onClick={() => setFilter('pending')}
              >
                <i className="fas fa-clock mr-2"></i>
                Pending
              </button>
            </div>
          </div>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-red-900/30 bg-red-900/20 p-4 text-red-400 shadow-sm">
            <div className="flex items-center">
              <i className="fas fa-exclamation-circle mr-2 text-xl text-red-500"></i>
              <p>{error}</p>
            </div>
          </div>
        )}

        {isLoading ? (
          <div className="flex h-64 items-center justify-center">
            <div className="h-16 w-16 animate-spin rounded-full border-4 border-gray-700 border-t-red-500"></div>
          </div>
        ) : filteredUsers.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredUsers.map((user) => (
              <div
                key={user.id}
                className="group cursor-pointer overflow-hidden rounded-xl border border-gray-700 bg-gray-800 shadow-md transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
                onClick={(e) => navigateToUserProfile(user.id, e)}
              >
                <div className="relative h-32 bg-gradient-to-r from-gray-700 to-gray-600">
                  {user.coverPhoto && (
                    <img
                      src={user.coverPhoto}
                      alt="Cover"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  )}
                  <div className="absolute bottom-0 left-0 right-0 h-full bg-gradient-to-t from-gray-900/90 to-transparent"></div>
                  <div className="absolute -bottom-10 left-4">
                    <Avatar
                      src={user.avatarUrl || ''}
                      alt={user.fullName}
                      size="lg"
                      className="border-4 border-gray-800 ring-2 ring-gray-700 transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                </div>
                <div className="mt-14 p-4">
                  <h3 className="flex items-center gap-2 text-xl font-semibold text-white">
                    {user.fullName}
                    {renderRoleBadge(user)}
                  </h3>
                  <p className="text-sm text-gray-400">@{user.username}</p>
                  <p className="mt-2 line-clamp-2 min-h-[40px] text-sm text-gray-300">
                    {user.bio || 'No bio available'}
                  </p>
                  <div className="mt-4 flex justify-end">
                    {user.friendshipStatus === 'ACCEPTED' ? (
                      <button
                        className="flex items-center rounded-full bg-gray-700 px-4 py-2 text-sm font-medium text-white transition-all duration-200 hover:bg-gray-600"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleUnfriend(user.id, user.friendshipId);
                        }}
                      >
                        <i className="fas fa-user-minus mr-2"></i>
                        Friends
                      </button>
                    ) : user.friendshipStatus === 'REQUESTED' ? (
                      <div className="flex space-x-2">
                        <button
                          className="flex items-center rounded-full bg-red-600 px-4 py-2 text-sm font-medium text-white shadow-md shadow-red-600/20 transition-all duration-200 hover:bg-red-700"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleAcceptRequest(user.id, user.friendshipId);
                          }}
                        >
                          <i className="fas fa-check mr-2"></i>
                          Accept
                        </button>
                        <button
                          className="flex items-center rounded-full bg-gray-700 px-4 py-2 text-sm font-medium text-white transition-all duration-200 hover:bg-gray-600"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRejectRequest(user.id, user.friendshipId);
                          }}
                        >
                          <i className="fas fa-times mr-2"></i>
                          Decline
                        </button>
                      </div>
                    ) : user.friendshipStatus === 'PENDING' ? (
                      <button
                        className="flex items-center rounded-full bg-gray-700 px-4 py-2 text-sm font-medium text-white transition-all duration-200 hover:bg-gray-600"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCancelRequest(user.id, user.friendshipId);
                        }}
                      >
                        <i className="fas fa-clock mr-2"></i>
                        Pending
                      </button>
                    ) : (
                      <button
                        className="flex items-center rounded-full bg-red-600 px-4 py-2 text-sm font-medium text-white shadow-md shadow-red-600/20 transition-all duration-200 hover:bg-red-700"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleFriendRequest(user.id);
                        }}
                      >
                        <i className="fas fa-user-plus mr-2"></i>
                        Add Friend
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-gray-700 bg-gray-800 p-8 text-center shadow-md transition-all duration-300 hover:shadow-lg">
            <div className="mb-4 rounded-full bg-gray-700 p-5 text-gray-400">
              <i className="fas fa-search text-4xl"></i>
            </div>
            <h3 className="mb-2 text-xl font-semibold text-white">
              No results found
            </h3>
            <p className="text-gray-400">
              Try searching with different keywords or clear filters
            </p>
          </div>
        )}

        {filteredUsers.length > 0 && (
          <div className="mt-8 flex items-center justify-between">
            <div className="text-sm text-gray-400">
              Showing {filteredUsers.length} users
            </div>
            <div className="flex space-x-2">
              <button className="flex items-center rounded-full bg-gray-700 px-4 py-2 text-sm font-medium text-white transition-all duration-200 hover:bg-gray-600">
                <i className="fas fa-chevron-left mr-2"></i>
                Previous
              </button>
              <button className="flex items-center rounded-full bg-red-600 px-4 py-2 text-sm font-medium text-white shadow-md shadow-red-600/20 transition-all duration-200 hover:bg-red-700">
                Next
                <i className="fas fa-chevron-right ml-2"></i>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserSearch;
