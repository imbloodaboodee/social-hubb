import { formatDistanceToNow } from 'date-fns';
import { enUS } from 'date-fns/locale';
import { Edit, Search, Trash2, Eye } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import userService, { UserRequest, UserResponse } from '../../services/user';
import Avatar from '../atoms/Avatar';
import EditUserModal from './EditUserModal';
const UserManagement: React.FC = () => {
  const [users, setUsers] = useState<UserResponse[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<
    'ALL' | 'ONLINE' | 'OFFLINE' | 'BANNED' | 'DELETED'
  >('ALL');
  const [roleFilter, setRoleFilter] = useState<
    'ALL' | 'USER' | 'MODERATOR' | 'ADMIN'
  >('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingUser, setEditingUser] = useState<UserResponse | null>(null);
  const { refreshUser } = useAuth();
  // Fetch users from API
  useEffect(() => {
    const fetchUsers = async () => {
      setLoading(true);
      try {
        const fetchedUsers = await userService.getAllUsers();
        setUsers(fetchedUsers);
        setError(null);
      } catch (err) {
        console.error('Error fetching users:', err);
        setError('Failed to load users. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  // Format date to relative time
  const formatTime = (dateString: string) => {
    try {
      return formatDistanceToNow(new Date(dateString), {
        addSuffix: true,
        locale: enUS,
      });
    } catch (error) {
      return 'Unknown date';
    }
  };

  // Filter users based on search term and filters
  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === 'ALL' || user.status === statusFilter;
    const matchesRole = roleFilter === 'ALL' || user.role === roleFilter;

    return matchesSearch && matchesStatus && matchesRole;
  });

  // Handle user status change

  // Handle user role change
  const handleRoleChange = async (
    userId: number,
    newRole: 'USER' | 'MODERATOR' | 'ADMIN',
  ) => {
    try {
      // Get the current user data
      const currentUser = users.find((user) => user.id === userId);
      if (!currentUser) return;

      // Create complete user data with updated role
      const completeUserData: UserRequest = {
        ...currentUser,
        role: newRole,
      };

      // Update user role in the backend with complete data
      await userService.updateUserProfile(userId, completeUserData);

      // Update local state
      setUsers(
        users.map((user) =>
          user.id === userId ? { ...user, ...completeUserData } : user,
        ),
      );
      refreshUser();
    } catch (err) {
      console.error('Error updating user role:', err);
      alert('Failed to update user role. Please try again.');
    }
  };

  // Handle user deletion
  const handleDeleteUser = async (userId: number) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        // Delete user from the backend
        await userService.deleteUser(userId);

        // Update local state
        setUsers(users.filter((user) => user.id !== userId));
      } catch (err) {
        console.error('Error deleting user:', err);
        alert('Failed to delete user. Please try again.');
      }
    }
  };

  // Handle user view
  const handleViewUser = (userId: number) => {
    // Navigate to user profile
    window.location.href = `/profile/${userId}`;
  };

  // Handle user edit
  const handleEditUser = (user: UserResponse) => {
    setEditingUser(user);
  };

  // Handle save user
  const handleSaveUser = async (userData: UserRequest) => {
    if (!userData.id) return;

    try {
      // Get the current user data
      const currentUser = users.find((user) => user.id === userData.id);
      if (!currentUser) return;

      // Merge the current user data with the updated fields
      const completeUserData: UserRequest = {
        ...currentUser,
        ...userData,
      };

      // Send the complete user data to the backend
      await userService.updateUserProfile(userData.id, completeUserData);

      // Update local state with the complete user data
      setUsers(
        users.map((user) =>
          user.id === userData.id ? { ...user, ...completeUserData } : user,
        ),
      );
      refreshUser();
      setEditingUser(null);
    } catch (err) {
      console.error('Error updating user:', err);
      throw new Error('Failed to update user. Please try again.');
    }
  };

  if (loading) {
    return (
      <div className="flex h-40 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg border border-red-900/30 bg-red-900/10 p-4 text-center text-red-500">
        {error}
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex flex-col space-y-4 sm:flex-row sm:items-center sm:justify-between sm:space-y-0">
        <h2 className="text-xl font-semibold text-gray-200">User Management</h2>
        <div className="flex flex-col space-y-2 sm:flex-row sm:space-x-2 sm:space-y-0">
          <div className="relative">
            <input
              type="text"
              placeholder="Search users..."
              className="w-full rounded-md border border-gray-700 bg-gray-800 px-4 py-2 pl-10 text-gray-200 focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
          </div>
          <select
            className="rounded-md border border-gray-700 bg-gray-800 px-4 py-2 text-gray-200 focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500"
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(
                e.target.value as
                  | 'ALL'
                  | 'ONLINE'
                  | 'OFFLINE'
                  | 'BANNED'
                  | 'DELETED',
              )
            }
          >
            <option value="ALL">All Statuses</option>
            <option value="ONLINE">Online</option>
            <option value="OFFLINE">Offline</option>
            <option value="BANNED">Banned</option>
            <option value="DELETED">Deleted</option>
          </select>
          <select
            className="rounded-md border border-gray-700 bg-gray-800 px-4 py-2 text-gray-200 focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500"
            value={roleFilter}
            onChange={(e) =>
              setRoleFilter(
                e.target.value as 'ALL' | 'USER' | 'MODERATOR' | 'ADMIN',
              )
            }
          >
            <option value="ALL">All Roles</option>
            <option value="USER">User</option>
            <option value="MODERATOR">Moderator</option>
            <option value="ADMIN">Admin</option>
          </select>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border border-gray-700">
        <table className="min-w-full divide-y divide-gray-700">
          <thead className="bg-gray-800">
            <tr>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-400"
              >
                User
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-400"
              >
                Role
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-400"
              >
                Status
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-400"
              >
                Joined
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-400"
              >
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-700 bg-gray-900">
            {filteredUsers.length > 0 ? (
              filteredUsers.map((user) => (
                <tr key={user.id} className="hover:bg-gray-800">
                  <td className="whitespace-nowrap px-6 py-4">
                    <div className="flex items-center">
                      <div className="h-10 w-10 flex-shrink-0">
                        <Avatar
                          src={user.avatarUrl}
                          alt={user.fullName}
                          size="sm"
                        />
                      </div>
                      <div className="ml-4">
                        <div className="font-medium text-gray-200">
                          {user.fullName}
                        </div>
                        <div className="text-sm text-gray-500">
                          {user.email}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-6 py-4">
                    <select
                      className={`rounded-md border px-2 py-1 text-sm focus:outline-none ${
                        user.role === 'ADMIN'
                          ? 'border-red-900/50 bg-red-900/20 text-red-400'
                          : user.role === 'MODERATOR'
                            ? 'border-blue-900/50 bg-blue-900/20 text-blue-400'
                            : 'border-gray-700 bg-gray-800 text-gray-300'
                      }`}
                      value={user.role}
                      onChange={(e) =>
                        handleRoleChange(
                          user.id,
                          e.target.value as 'USER' | 'MODERATOR' | 'ADMIN',
                        )
                      }
                    >
                      <option
                        value="USER"
                        className="bg-gray-800 text-gray-200"
                      >
                        User
                      </option>
                      <option
                        value="MODERATOR"
                        className="bg-gray-800 text-gray-200"
                      >
                        Moderator
                      </option>
                      <option
                        value="ADMIN"
                        className="bg-gray-800 text-gray-200"
                      >
                        Admin
                      </option>
                    </select>
                  </td>
                  <td className="whitespace-nowrap px-6 py-4">
                    <span
                      className={`inline-flex rounded-md px-2 py-1 text-sm font-medium ${
                        user.status === 'ONLINE'
                          ? 'bg-green-900/30 text-green-400'
                          : user.status === 'OFFLINE'
                            ? 'bg-gray-800 text-gray-400'
                            : user.status === 'BANNED'
                              ? 'bg-red-900/30 text-red-500'
                              : 'bg-gray-800 text-gray-400'
                      }`}
                    >
                      {user.status}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-400">
                    {formatTime(user.createdAt)}
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-right text-sm font-medium">
                    <button
                      className="mr-2 text-blue-500 hover:text-blue-400"
                      onClick={() => handleViewUser(user.id)}
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                    <button
                      className="mr-2 text-yellow-500 hover:text-yellow-400"
                      onClick={() => handleEditUser(user)}
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                    <button
                      className="text-red-500 hover:text-red-400"
                      onClick={() => handleDeleteUser(user.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="px-6 py-4 text-center text-gray-500">
                  No users found matching your criteria
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <div className="text-sm text-gray-400">
          Showing {filteredUsers.length} of {users.length} users
        </div>
        <div className="flex space-x-2">
          <button className="rounded-md bg-gray-800 px-4 py-2 text-sm font-medium text-gray-300 hover:bg-gray-700 disabled:opacity-50">
            Previous
          </button>
          <button className="rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50">
            Next
          </button>
        </div>
      </div>

      {/* Edit User Modal */}
      {editingUser && (
        <EditUserModal
          user={editingUser}
          onClose={() => setEditingUser(null)}
          onSave={handleSaveUser}
        />
      )}
    </div>
  );
};

export default UserManagement;
