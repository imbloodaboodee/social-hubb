import cn from 'classnames';
import { motion } from 'framer-motion';
import { Image, Smile } from 'lucide-react';
import React, { useState } from 'react';
import { useAuth } from '../../../../contexts/AuthContext';
import Avatar from '../../Avatar';
import CreatePostPopup from './CreatePostPopup';

const CreatePostBox: React.FC<{ className?: string }> = ({ className }) => {
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const { user } = useAuth();

  const handlePostCreated = () => {
    // Close the popup
    setIsPopupOpen(false);

    // Force a page reload to refresh the posts list
    window.location.reload();
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className={cn(
          'rounded-xl border border-gray-700 bg-gray-800 p-5 shadow-lg transition-all duration-300 hover:shadow-xl',
          className,
        )}
      >
        <div className="mb-4 flex items-center gap-3 sm:gap-4">
          <motion.div
            whileHover={{ scale: 1.05 }}
            transition={{ type: 'spring', stiffness: 400, damping: 10 }}
          >
            <Avatar
              src={user?.avatarUrl}
              alt={user?.fullName || 'User avatar'}
              size="md"
              className="h-11 w-11 shadow-md ring-2 ring-gray-600 sm:h-12"
            />
          </motion.div>

          <motion.div
            onClick={() => setIsPopupOpen(true)}
            whileHover={{
              scale: 1.01,
              backgroundColor: 'rgba(55, 65, 81, 1)', // gray-700
            }}
            whileTap={{ scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 400, damping: 17 }}
            className="flex-1 cursor-pointer rounded-full border border-gray-700 bg-gray-900 px-5 py-3 text-gray-400 shadow-sm transition-all duration-200 hover:shadow"
          >
            <p className="truncate text-sm font-medium sm:text-base">
              {user?.fullName
                ? `${user.fullName}, what's on your mind?`
                : "What's on your mind?"}
            </p>
          </motion.div>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-1 border-t border-gray-700 pt-3">
          <motion.button
            whileHover={{ y: -2, color: '#ef4444' }}
            whileTap={{ scale: 0.95 }}
            className="flex items-center justify-center rounded-lg py-2 transition-colors duration-200 hover:bg-gray-700"
            onClick={() => setIsPopupOpen(true)}
          >
            <Image size={20} className="mr-2 text-green-500" />
            <span className="text-sm font-medium text-gray-300">Photo</span>
          </motion.button>

          <motion.button
            whileHover={{ y: -2, color: '#ef4444' }}
            whileTap={{ scale: 0.95 }}
            className="flex items-center justify-center rounded-lg py-2 transition-colors duration-200 hover:bg-gray-700"
            onClick={() => setIsPopupOpen(true)}
          >
            <Smile size={20} className="mr-2 text-amber-500" />
            <span className="text-sm font-medium text-gray-300">Feeling</span>
          </motion.button>
        </div>
      </motion.div>

      <CreatePostPopup
        isOpen={isPopupOpen}
        onClose={() => setIsPopupOpen(false)}
        onPostCreated={handlePostCreated}
      />
    </>
  );
};

export default CreatePostBox;
