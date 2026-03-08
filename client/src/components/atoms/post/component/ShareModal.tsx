import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronDown,
  ChevronUp,
  Globe,
  Lock,
  Share2,
  Users,
  X,
} from 'lucide-react';
import React, { useState } from 'react';
import { useAuth } from '../../../../contexts/AuthContext';
import postService, { SharePostRequest } from '../../../../services/post';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  postId: number;
  postContent: string;
  postImage?: string;
  mediaUrls?: string[];
  onShareSuccess?: () => void;
}

type PrivacyType = 'PUBLIC' | 'FRIENDS' | 'PRIVATE';

const ShareModal: React.FC<ShareModalProps> = ({
  isOpen,
  onClose,
  postId,
  postContent,
  postImage,
  mediaUrls,
  onShareSuccess,
}) => {
  const [shareText, setShareText] = useState('');
  const [isSharing, setIsSharing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [privacy, setPrivacy] = useState<PrivacyType>('PUBLIC');
  const [showPrivacyOptions, setShowPrivacyOptions] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);
  const { user } = useAuth();

  if (!isOpen) return null;

  const handleShare = async () => {
    if (!user) {
      setError('You need to login to share this post.');
      return;
    }

    setIsSharing(true);
    setError(null);

    try {
      const shareData: SharePostRequest = {
        originalPostId: postId,
        content: shareText,
        mediaUrls: mediaUrls || (postImage ? [postImage] : undefined),
        privacy: privacy,
      };

      await postService.sharePost(Number(user.id), shareData);

      // Call the success callback if provided
      if (onShareSuccess) {
        onShareSuccess();
      }
      window.location.reload();

      // Close modal after successful share
      onClose();
    } catch (err: any) {
      console.error('Error sharing post:', err);
      setError(err.message || 'Failed to share post. Please try again later.');
    } finally {
      setIsSharing(false);
    }
  };

  const handleCopyLink = () => {
    // Create a shareable link for the post
    const postUrl = `${window.location.origin}/post/${postId}`;
    navigator.clipboard
      .writeText(postUrl)
      .then(() => {
        setCopySuccess(true);
        setTimeout(() => setCopySuccess(false), 2000);
      })
      .catch((err) => {
        console.error('Error copying link:', err);
        setError('Failed to copy link. Please try again.');
      });
  };

  const getPrivacyIcon = (type: PrivacyType) => {
    switch (type) {
      case 'PUBLIC':
        return <Globe size={18} />;
      case 'FRIENDS':
        return <Users size={18} />;
      case 'PRIVATE':
        return <Lock size={18} />;
      default:
        return <Globe size={18} />;
    }
  };

  const getPrivacyText = (type: PrivacyType) => {
    switch (type) {
      case 'PUBLIC':
        return 'Public';
      case 'FRIENDS':
        return 'Friends';
      case 'PRIVATE':
        return 'Only Me';
      default:
        return 'Public';
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ scale: 0.95, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.95, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="w-full max-w-md transform overflow-visible rounded-2xl border border-gray-700 bg-gray-900 p-5 shadow-[0_15px_40px_-15px_rgba(153,27,27,0.3)] transition-all duration-300"
          >
            <div className="mb-5 flex items-center justify-between border-b border-gray-800 pb-4">
              <h3 className="flex items-center text-xl font-bold text-white">
                <Share2 size={20} className="mr-2 text-red-500" />
                Share Post
              </h3>
              <motion.button
                whileHover={{ scale: 1.1, rotate: 90 }}
                whileTap={{ scale: 0.9 }}
                onClick={onClose}
                className="rounded-full p-2 text-gray-400 transition-colors hover:bg-red-900/20 hover:text-red-500"
              >
                <X size={20} />
              </motion.button>
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-4 flex items-center rounded-lg border border-red-900/30 bg-red-900/10 p-3 text-sm text-red-500 shadow-sm"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="mr-2 h-5 w-5 flex-shrink-0 text-red-500"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <span>{error}</span>
              </motion.div>
            )}

            <div className="mb-4">
              <textarea
                className="w-full resize-none rounded-xl border border-gray-700 bg-gray-800 p-4 text-gray-200 shadow-inner backdrop-blur-sm transition-colors focus:border-red-500 focus:outline-none focus:ring focus:ring-red-900/30"
                rows={4}
                placeholder="What's on your mind?"
                value={shareText}
                onChange={(e) => setShareText(e.target.value)}
              ></textarea>
            </div>

            {/* Display all media images */}
            {mediaUrls && mediaUrls.length > 0 ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.1 }}
                className="mb-5 overflow-hidden rounded-xl border border-gray-700 bg-gray-800 shadow-md"
              >
                <div
                  className={`grid ${
                    mediaUrls.length > 1
                      ? mediaUrls.length === 2
                        ? 'grid-cols-2'
                        : mediaUrls.length === 3
                          ? 'grid-cols-2'
                          : 'grid-cols-2 md:grid-cols-3'
                      : ''
                  } gap-2 p-2`}
                >
                  {mediaUrls.map((url, index) => (
                    <img
                      key={index}
                      src={url}
                      alt={`Shared post image ${index + 1}`}
                      className={`${
                        mediaUrls.length > 1
                          ? `h-32 rounded-lg ${mediaUrls.length === 3 && index === 2 ? 'col-span-2 md:col-span-1' : ''}`
                          : 'h-40'
                      } w-full object-cover transition-transform duration-300 hover:scale-105`}
                    />
                  ))}
                </div>
              </motion.div>
            ) : postImage ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.1 }}
                className="mb-5 overflow-hidden rounded-xl border border-blue-100/50 bg-gradient-to-br from-blue-50 to-white shadow-md"
              >
                <img
                  src={postImage}
                  alt="Shared post"
                  className="h-40 w-full object-cover transition-transform duration-300 hover:scale-105"
                />
              </motion.div>
            ) : null}

            <div className="mb-5">
              <div className="relative">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="flex w-full items-center justify-between rounded-xl border border-gray-700 bg-gray-800 p-3 text-left shadow-sm backdrop-blur-sm transition-all hover:border-gray-600"
                  onClick={() => setShowPrivacyOptions(!showPrivacyOptions)}
                >
                  <div className="flex items-center">
                    <span className="mr-2 flex h-8 w-8 items-center justify-center rounded-full bg-gray-700 text-red-500">
                      {getPrivacyIcon(privacy)}
                    </span>
                    <span className="font-medium text-gray-200">
                      {getPrivacyText(privacy)}
                    </span>
                  </div>
                  <span className="text-gray-400">
                    {showPrivacyOptions ? (
                      <ChevronUp size={18} />
                    ) : (
                      <ChevronDown size={18} />
                    )}
                  </span>
                </motion.button>

                <AnimatePresence>
                  {showPrivacyOptions && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.15 }}
                      className="absolute z-10 mt-2 w-full overflow-visible rounded-xl border border-gray-700 bg-gray-800 shadow-lg"
                    >
                      {(['PUBLIC', 'FRIENDS', 'PRIVATE'] as PrivacyType[]).map(
                        (option) => (
                          <motion.button
                            key={option}
                            whileHover={{
                              backgroundColor:
                                option === privacy
                                  ? 'rgba(153, 27, 27, 0.2)'
                                  : 'rgba(153, 27, 27, 0.1)',
                            }}
                            className={`flex w-full items-center p-3 text-left transition-colors ${
                              privacy === option
                                ? 'bg-red-900/30'
                                : 'hover:bg-gray-700'
                            }`}
                            onClick={() => {
                              setPrivacy(option);
                              setShowPrivacyOptions(false);
                            }}
                          >
                            <span className="mr-3 flex h-8 w-8 items-center justify-center rounded-full bg-gray-700 text-red-500">
                              {getPrivacyIcon(option)}
                            </span>
                            <div className="flex flex-col">
                              <span className="font-medium text-white">
                                {getPrivacyText(option)}
                              </span>
                              <span className="text-xs text-gray-400">
                                {option === 'PUBLIC' &&
                                  'Anyone on or off User can see this'}
                                {option === 'FRIENDS' && 'Your friends on User'}
                                {option === 'PRIVATE' && 'Only me'}
                              </span>
                            </div>
                          </motion.button>
                        ),
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="rounded-lg bg-gray-700 px-4 py-2.5 font-medium text-gray-300 shadow-sm transition-all hover:bg-gray-600"
                onClick={onClose}
                disabled={isSharing}
              >
                Cancel
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex items-center rounded-lg bg-red-600 px-5 py-2.5 font-medium text-white shadow-md transition-all hover:bg-red-700 hover:shadow-lg disabled:cursor-not-allowed disabled:bg-gray-700 disabled:text-gray-500 disabled:shadow-none"
                onClick={handleShare}
                disabled={isSharing}
              >
                {isSharing ? (
                  <>
                    <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                    Sharing...
                  </>
                ) : (
                  <>
                    <Share2 size={18} className="mr-2" />
                    Share
                  </>
                )}
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ShareModal;
