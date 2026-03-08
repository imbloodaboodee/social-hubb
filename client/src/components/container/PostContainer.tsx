import { AnimatePresence, motion } from 'framer-motion';
import { RefreshCw } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import postService, { PostResponse } from '../../services/post';
import { TPostView } from '../../types/post';
import { cn } from '../../utils';
import Post from '../atoms/post';
import CreatePostBox from '../atoms/post/component/CreatePostBox';
import EditPostPopup from '../atoms/post/component/EditPostPopup';

interface IProps {
  postsView?: TPostView;
  userId?: number;
}

const PostContainer: React.FC<IProps> = (props) => {
  const { postsView, userId } = props;
  const [posts, setPosts] = useState<PostResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();
  const [editingPost, setEditingPost] = useState<PostResponse | null>(null);
  const [refreshKey, setRefreshKey] = useState(0); // Used to trigger a refresh

  // Animation variants for posts
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
      },
    },
  };

  const postVariants = {
    hidden: { opacity: 0, y: 30, scale: 0.95 },
    show: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        type: 'spring',
        stiffness: 300,
        damping: 20,
      },
    },
  };

  const fetchPosts = async () => {
    try {
      setLoading(true);
      let fetchedPosts: PostResponse[];

      if (userId) {
        // Fetch user's posts
        fetchedPosts = await postService.getUserPosts(userId);
      } else {
        // Fetch all posts
        fetchedPosts = await postService.getPosts();
      }

      setPosts(fetchedPosts);
      setError(null);
    } catch (err) {
      setError('Cannot load posts. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId, refreshKey]);

  // Handle post edit
  const handleEditPost = (postId: number) => {
    const postToEdit = posts.find((post) => post.id === postId);
    if (postToEdit) {
      setEditingPost(postToEdit);
    }
  };

  // Handle post update
  const handlePostUpdated = () => {
    // Refresh posts after update
    setRefreshKey((prev) => prev + 1); // Trigger a refresh
  };

  // Handle post delete
  const handleDeletePost = async (postId: number) => {
    try {
      // Call API to delete the post
      await postService.deletePost(postId);

      // Remove the post from the state with animation
      setPosts(posts.filter((post) => post.id !== postId));
    } catch (err) {
      setError('Cannot delete post. Please try again later.');
    }
  };

  // Handle post report
  const handleReportPost = () => {
    // Implement report post functionality
    // This would typically open a report modal or navigate to a report page
  };

  // Reset error state
  const handleRetry = () => {
    setError(null);
    setRefreshKey((prev) => prev + 1);
  };

  if (loading) {
    return (
      <div className="relative mx-auto w-full max-w-3xl">
        {/* Add decorative background pattern */}
        <div className="absolute inset-0 -z-10 overflow-hidden bg-transparent">
          <div className="absolute inset-0 opacity-10">
            <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <pattern
                  id="smallGridLoading"
                  width="20"
                  height="20"
                  patternUnits="userSpaceOnUse"
                >
                  <path
                    d="M 20 0 L 0 0 0 20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="0.5"
                    className="text-gray-600"
                  />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#smallGridLoading)" />
            </svg>
          </div>
        </div>

        {/* Show the create post box at the top even during loading */}
        {!userId && user && (
          <div className="mx-auto flex w-full justify-center">
            <CreatePostBox className="mb-5 w-full max-w-3xl" />
          </div>
        )}

        <div className="mt-4 flex flex-col items-center justify-center px-4 py-8">
          <div className="flex flex-col items-center gap-3">
            <div className="h-16 w-16 animate-spin rounded-full border-4 border-gray-700 border-t-red-500 shadow-lg"></div>
            <p className="animate-pulse font-medium text-gray-400">
              Loading posts...
            </p>
          </div>

          {/* Loading skeleton for posts */}
          <div className="mt-8 w-full max-w-3xl space-y-6">
            {[...Array(3)].map((_, i) => (
              <div
                key={i}
                className="animate-pulse rounded-xl border border-gray-700 bg-gray-800 p-4 shadow-md"
              >
                <div className="flex items-center space-x-4">
                  <div className="h-12 w-12 rounded-full bg-gray-700"></div>
                  <div className="flex-1">
                    <div className="mb-2 h-4 w-1/3 rounded bg-gray-700"></div>
                    <div className="h-3 w-1/4 rounded bg-gray-700"></div>
                  </div>
                </div>
                <div className="mt-4 space-y-2">
                  <div className="h-4 w-full rounded bg-gray-700"></div>
                  <div className="h-4 w-5/6 rounded bg-gray-700"></div>
                </div>
                <div className="mt-4 h-48 rounded-lg bg-gray-900"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="relative mx-auto w-full max-w-3xl">
        {/* Add decorative background pattern */}
        <div className="absolute inset-0 -z-10 overflow-hidden bg-transparent">
          <div className="absolute inset-0 opacity-10">
            <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <pattern
                  id="smallGridError"
                  width="20"
                  height="20"
                  patternUnits="userSpaceOnUse"
                >
                  <path
                    d="M 20 0 L 0 0 0 20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="0.5"
                    className="text-gray-600"
                  />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#smallGridError)" />
            </svg>
          </div>
        </div>

        {/* Show the create post box at the top even during error */}
        {!userId && user && (
          <div className="mx-auto flex w-full justify-center">
            <CreatePostBox className="mb-5 w-full max-w-3xl" />
          </div>
        )}

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 rounded-xl border border-gray-700 bg-gray-800 p-6 text-center shadow-sm transition-all"
        >
          <div className="flex flex-col items-center">
            <div className="mb-4 text-4xl">😢</div>
            <p className="mb-2 font-medium text-red-400">{error}</p>
            <p className="mb-4 text-sm text-gray-400">
              An error occurred while loading posts. Please try again.
            </p>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleRetry}
              className="flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 font-medium text-white shadow-sm transition-colors hover:bg-red-700 hover:shadow"
            >
              <RefreshCw size={16} className="animate-spin-slow" />
              Retry
            </motion.button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="relative mx-auto w-full max-w-4xl px-2 sm:px-4">
      {/* Add a decorative background pattern */}
      <div className="absolute inset-0 -z-10 overflow-hidden bg-transparent">
        <div className="absolute inset-0 opacity-10">
          <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern
                id="smallGrid"
                width="20"
                height="20"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M 20 0 L 0 0 0 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="0.5"
                  className="text-gray-600"
                />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#smallGrid)" />
          </svg>
        </div>
      </div>

      {/* Add CreatePostBox at the top if viewing all posts (not user profile) */}
      {!userId && user && (
        <div className="mx-auto flex w-full justify-center">
          <CreatePostBox className="mb-5 w-full max-w-3xl" />
        </div>
      )}

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className={cn(
          'grid gap-5 transition-all sm:gap-6 md:gap-8',
          postsView === 'gridView'
            ? 'grid-cols-1 sm:grid-cols-2'
            : 'mx-auto max-w-3xl grid-cols-1',
        )}
      >
        {posts.length > 0 ? (
          <AnimatePresence>
            {posts.map((post) => (
              <motion.div
                key={post.id}
                variants={postVariants}
                layout
                exit={{ opacity: 0, y: -20 }}
                className="transform will-change-transform"
              >
                <Post
                  post={post}
                  onEditPost={handleEditPost}
                  onDeletePost={handleDeletePost}
                  onReportPost={handleReportPost}
                />
              </motion.div>
            ))}
          </AnimatePresence>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="col-span-full py-10 text-center"
          >
            <div className="rounded-xl border border-gray-700 bg-gray-800 p-8 shadow-lg backdrop-blur-sm">
              <div className="mb-6 text-6xl">📭</div>
              <p className="mb-3 text-xl font-medium text-gray-300">
                {userId ? 'User has no posts yet' : 'No posts available'}
              </p>
              <p className="text-base text-gray-500">
                {userId ? 'Check back later' : 'Create your first post'}
              </p>
            </div>
          </motion.div>
        )}
      </motion.div>

      {/* Edit Post Popup */}
      <AnimatePresence>
        {editingPost && (
          <EditPostPopup
            isOpen={!!editingPost}
            onClose={() => setEditingPost(null)}
            post={editingPost}
            onPostUpdated={handlePostUpdated}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default PostContainer;
