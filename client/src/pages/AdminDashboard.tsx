import { motion } from 'framer-motion';
import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import PostManagement from '../components/admin/PostManagement';
import ReportManagement from '../components/admin/ReportManagement';
import UserManagement from '../components/admin/UserManagement';
import { useAuth } from '../contexts/AuthContext';
import postService from '../services/post';
import reportService from '../services/report';
import userService from '../services/user';

interface DashboardStats {
  userCount: number;
  postCount: number;
  reportCount: number;
}

const AdminDashboard: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'users' | 'posts' | 'reports'>(
    'users',
  );
  const [stats, setStats] = useState<DashboardStats>({
    userCount: 0,
    postCount: 0,
    reportCount: 0,
  });
  const [isLoading, setIsLoading] = useState(true);

  // Fetch dashboard stats
  useEffect(() => {
    const fetchStats = async () => {
      setIsLoading(true);
      try {
        // Get all users to count them
        const users = await userService.getAllUsers();
        const posts = await postService.getPosts();
        const allReports = await reportService.getReports();

        // Filter reports to only count those with PENDING status
        const pendingReports = allReports.filter(
          (report) => report.status === 'PENDING',
        );

        setStats({
          userCount: users.length,
          postCount: posts.length || 0,
          reportCount: pendingReports.length || 0,
        });
      } catch (error) {
        // console.error('Error fetching dashboard stats:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchStats();
  }, []);

  // Redirect if not admin
  if (!user || user.role !== 'ADMIN') {
    return <Navigate to="/" replace />;
  }

  // Tab animation variants
  const tabVariants = {
    inactive: { opacity: 0.7, y: 5 },
    active: {
      opacity: 1,
      y: 0,
      transition: { type: 'spring', stiffness: 300, damping: 20 },
    },
    hover: {
      scale: 1.05,
      opacity: 0.9,
      transition: { duration: 0.2 },
    },
  };

  // Content animation variants
  const contentVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        type: 'spring',
        stiffness: 300,
        damping: 30,
        delay: 0.2,
      },
    },
  };

  // Stats card variants
  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: (custom: number) => ({
      opacity: 1,
      y: 0,
      transition: {
        type: 'spring',
        stiffness: 300,
        damping: 30,
        delay: 0.1 * custom,
      },
    }),
  };

  return (
    <div className="min-h-screen bg-transparent">
      {/* Dashboard header */}
      <div className="border-b border-red-900/20 bg-gray-800/95 shadow-md backdrop-blur-md">
        <div className="container mx-auto px-4 py-4">
          <div className="flex flex-col items-center justify-between sm:flex-row">
            <div className="flex items-center space-x-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-900/20 text-red-500">
                <i className="fas fa-crown text-xl"></i>
              </div>
              <h1 className="bg-gradient-to-r from-red-500 to-red-600 bg-clip-text text-2xl font-bold text-transparent sm:text-3xl">
                Admin Dashboard
              </h1>
            </div>
            <div className="mt-3 flex items-center space-x-3 sm:mt-0">
              <span className="text-sm text-gray-400">Logged in as</span>
              <div className="flex items-center space-x-2 rounded-full border border-gray-600 bg-gray-700 px-3 py-1.5">
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-gray-600">
                  <i className="fas fa-user-shield text-xs text-red-400"></i>
                </div>
                <span className="font-medium text-gray-200">
                  {user.fullName}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Stats cards */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <motion.div
            custom={0}
            initial="hidden"
            animate="visible"
            variants={cardVariants}
            className="flex items-center rounded-xl border border-gray-700 bg-gray-800 p-5 shadow-sm transition-shadow hover:shadow-md"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gray-700 text-gray-400">
              <i className="fas fa-users text-xl"></i>
            </div>
            <div className="ml-4">
              <h2 className="text-sm font-medium text-gray-400">Total Users</h2>
              <p className="text-2xl font-bold text-white">
                {isLoading ? (
                  <span className="inline-block h-8 w-12 animate-pulse rounded bg-gray-700"></span>
                ) : (
                  stats.userCount
                )}
              </p>
            </div>
          </motion.div>

          <motion.div
            custom={1}
            initial="hidden"
            animate="visible"
            variants={cardVariants}
            className="flex items-center rounded-xl border border-gray-700 bg-gray-800 p-5 shadow-sm transition-shadow hover:shadow-md"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gray-700 text-gray-400">
              <i className="fas fa-newspaper text-xl"></i>
            </div>
            <div className="ml-4">
              <h2 className="text-sm font-medium text-gray-400">Total Posts</h2>
              <p className="text-2xl font-bold text-white">
                {isLoading ? (
                  <span className="inline-block h-8 w-12 animate-pulse rounded bg-gray-700"></span>
                ) : (
                  stats.postCount
                )}
              </p>
            </div>
          </motion.div>

          <motion.div
            custom={2}
            initial="hidden"
            animate="visible"
            variants={cardVariants}
            className="flex items-center rounded-xl border border-gray-700 bg-gray-800 p-5 shadow-sm transition-shadow hover:shadow-md"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-900/20 text-red-500">
              <i className="fas fa-flag text-xl"></i>
            </div>
            <div className="ml-4">
              <h2 className="text-sm font-medium text-gray-400">
                Pending Reports
              </h2>
              <p className="text-2xl font-bold text-red-500">
                {isLoading ? (
                  <span className="inline-block h-8 w-12 animate-pulse rounded bg-gray-700"></span>
                ) : (
                  stats.reportCount
                )}
              </p>
            </div>
          </motion.div>
        </div>

        {/* Tabs navigation */}
        <div className="mb-6 rounded-xl border border-gray-700 bg-gray-800 p-4 shadow-md">
          <div className="flex flex-wrap space-x-1 border-b border-gray-700 pb-1 sm:space-x-4">
            <motion.button
              initial={activeTab === 'users' ? 'active' : 'inactive'}
              animate={activeTab === 'users' ? 'active' : 'inactive'}
              whileHover="hover"
              variants={tabVariants}
              className={`rounded-t-lg px-4 py-2.5 text-sm font-medium transition-all duration-200 ${
                activeTab === 'users'
                  ? 'bg-red-600 text-white shadow-md'
                  : 'text-gray-400 hover:bg-gray-700'
              }`}
              onClick={() => setActiveTab('users')}
            >
              <i className="fas fa-users mr-2"></i>
              User Management
            </motion.button>
            <motion.button
              initial={activeTab === 'posts' ? 'active' : 'inactive'}
              animate={activeTab === 'posts' ? 'active' : 'inactive'}
              whileHover="hover"
              variants={tabVariants}
              className={`rounded-t-lg px-4 py-2.5 text-sm font-medium transition-all duration-200 ${
                activeTab === 'posts'
                  ? 'bg-red-600 text-white shadow-md'
                  : 'text-gray-400 hover:bg-gray-700'
              }`}
              onClick={() => setActiveTab('posts')}
            >
              <i className="fas fa-newspaper mr-2"></i>
              Post Management
            </motion.button>
            <motion.button
              initial={activeTab === 'reports' ? 'active' : 'inactive'}
              animate={activeTab === 'reports' ? 'active' : 'inactive'}
              whileHover="hover"
              variants={tabVariants}
              className={`rounded-t-lg px-4 py-2.5 text-sm font-medium transition-all duration-200 ${
                activeTab === 'reports'
                  ? 'bg-red-600 text-white shadow-md'
                  : 'text-gray-400 hover:bg-gray-700'
              }`}
              onClick={() => setActiveTab('reports')}
            >
              <i className="fas fa-flag mr-2"></i>
              Report Management
            </motion.button>
          </div>
        </div>

        {/* Content area */}
        <motion.div
          key={activeTab}
          initial="hidden"
          animate="visible"
          variants={contentVariants}
          className="rounded-xl border border-gray-700 bg-gray-800 p-6 shadow-md"
        >
          {activeTab === 'users' ? (
            <UserManagement />
          ) : activeTab === 'posts' ? (
            <PostManagement />
          ) : (
            <ReportManagement />
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default AdminDashboard;
