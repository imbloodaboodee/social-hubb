// Post.tsx
import { formatDistanceToNow } from 'date-fns';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Globe,
  Heart,
  ImageIcon,
  Lock,
  Maximize,
  MessageCircle,
  Share2,
  Users,
  X,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import ReactDOM from 'react-dom';
import { Link } from 'react-router-dom';
import { useAuth } from '../../../contexts/AuthContext';
import postService, { PostResponse } from '../../../services/post';
import reactionService from '../../../services/reaction';
import Avatar from '../Avatar';
import DropdownMenu from '../DropdownMenu';
import CommentPopup from './component/CommentPopup';
import ReportModal from './component/ReportModal';
import ShareModal from './component/ShareModal';
import renderRoleBadge from '../../../utils/render';

interface IProps {
  post: PostResponse;
  className?: string;
  onEditPost?: (postId: number) => void;
  onDeletePost?: (postId: number) => void;
  onReportPost?: (postId: number) => void;
  onShareSuccess?: () => void;
  onCommentCountChange?: (postId: number, newCount: number) => void;
  isCommenting?: boolean;
}

// Popup Portal Component để render các popup vào root DOM
const PopupPortal: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const portalRoot = document.getElementById('portal-root') || document.body;
  return ReactDOM.createPortal(children, portalRoot);
};

const Post: React.FC<IProps> = (props) => {
  const {
    post,
    className = '',
    onEditPost,
    onDeletePost,
    onReportPost,
    onShareSuccess,
    onCommentCountChange,
    isCommenting = false,
  } = props;
  const { user } = useAuth();

  // State to control comment popup visibility
  const [isCommentPopupOpen, setIsCommentPopupOpen] = useState(false);
  const [postState, setPostState] = useState<PostResponse>(post);
  const {
    author,
    content,
    mediaUrls,
    likeCount,
    commentCount,
    shareCount,
    likedByUser,
    createdAt,
    id,
    originalPost,
    privacy,
  } = postState;

  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);

  const [isLiked, setIsLiked] = useState(likedByUser);
  const [likesCount, setLikesCount] = useState(likeCount);
  const [commentsCount, setCommentsCount] = useState(commentCount);
  const [sharesCount, setSharesCount] = useState(shareCount);
  const [isLikeLoading, setIsLikeLoading] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [originalPostDetails, setOriginalPostDetails] =
    useState<PostResponse | null>(null);
  const [isLoadingOriginalPost, setIsLoadingOriginalPost] = useState(false);

  // New state for image gallery
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const hasMultipleImages = mediaUrls && mediaUrls.length > 1;

  // Cập nhật state commentsCount khi props thay đổi
  useEffect(() => {
    if (post.commentCount !== commentsCount) {
      setCommentsCount(post.commentCount);
    }
  }, [post.commentCount, commentsCount]);

  // Fetch original post details if needed
  useEffect(() => {
    const fetchOriginalPostDetails = async () => {
      if (originalPost && originalPost.id && !originalPostDetails) {
        setIsLoadingOriginalPost(true);
        try {
          // Fetch all posts and find the one that matches the originalPost.id
          const allPosts = await postService.getPosts();
          const foundPost = allPosts.find((p) => p.id === originalPost.id);
          if (foundPost) {
            setOriginalPostDetails(foundPost);
          }
        } catch (error) {
          // console.error('Error fetching original post details:', error);
        } finally {
          setIsLoadingOriginalPost(false);
        }
      }
    };

    fetchOriginalPostDetails();
  }, [originalPost, originalPostDetails]);

  // Function to toggle comment popup visibility
  const toggleCommentPopup = () => {
    if (!isCommenting) setIsCommentPopupOpen(!isCommentPopupOpen);
  };

  // Function to toggle share modal visibility
  const toggleShareModal = () => {
    setIsShareModalOpen(!isShareModalOpen);
  };

  // Function to toggle report modal visibility
  const toggleReportModal = () => {
    setIsReportModalOpen(!isReportModalOpen);
  };

  // Function to handle like/unlike
  const handleLike = async () => {
    if (!user || isLikeLoading) return;

    setIsLikeLoading(true);
    try {
      await reactionService.toggleReaction(Number(user.id), Number(id));
      setIsLiked(!isLiked);
      setLikesCount((prev) => (isLiked ? prev - 1 : prev + 1));
    } catch (error) {
      // console.error('Error toggling like:', error);
      // Revert the optimistic update if the API call fails
      setIsLiked(isLiked);
      setLikesCount(likeCount);
    } finally {
      setIsLikeLoading(false);
    }
  };

  // Handle share success
  const handleShareSuccess = () => {
    // Increment share count
    setSharesCount((prev) => prev + 1);

    // Call the parent component's callback if provided
    if (onShareSuccess) {
      onShareSuccess();
    }
  };

  // Handle comment success - Được sửa để đảm bảo callback được gọi đúng
  const handleCommentSuccess = () => {
    // Tăng số lượng bình luận
    const newCommentCount = commentsCount + 1;
    setCommentsCount(newCommentCount);

    // Thông báo cho component cha biết số lượng bình luận đã thay đổi
    if (onCommentCountChange) {
      onCommentCountChange(id, newCommentCount);
    }
  };

  // Format the date to a relative time (e.g., "2 giờ trước")
  const formatTime = (dateString: string) => {
    try {
      // Tách các phần từ chuỗi gốc
      const [timePart, datePart] = dateString.split(' '); // timePart = "13:27:53", datePart = "10/04/2025"
      const [day, month, year] = datePart.split('/');

      // Chuyển về dạng ISO
      const isoString = `${year}-${month}-${day}T${timePart}`;

      // Trả về khoảng cách đến hiện tại
      return formatDistanceToNow(new Date(isoString), {
        addSuffix: true,
      });
    } catch (error) {
      return 'Just now';
    }
  };

  // Handle dropdown menu actions
  const handleEdit = () => {
    if (onEditPost) {
      onEditPost(id);
    }
    setIsDropdownOpen(false);
  };

  const handleDelete = () => {
    if (onDeletePost) {
      onDeletePost(id);
    }
    setIsDropdownOpen(false);
  };

  const handleReport = () => {
    // Open the report modal instead of just calling the callback
    toggleReportModal();
    setIsDropdownOpen(false);
  };

  // Image gallery functions
  const showNextImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (mediaUrls && mediaUrls.length > 0) {
      setCurrentImageIndex((prevIndex) => (prevIndex + 1) % mediaUrls.length);
    }
  };

  const showPrevImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (mediaUrls && mediaUrls.length > 0) {
      setCurrentImageIndex(
        (prevIndex) => (prevIndex - 1 + mediaUrls.length) % mediaUrls.length,
      );
    }
  };

  const toggleLightbox = () => {
    setIsLightboxOpen(!isLightboxOpen);
  };

  const closeLightbox = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsLightboxOpen(false);
  };

  // Get privacy icon based on privacy setting
  const getPrivacyIcon = () => {
    switch (privacy) {
      case 'PUBLIC':
        return (
          <div className="group relative">
            <div className="flex items-center space-x-1 rounded-full bg-gray-700 px-1.5 py-0.5">
              <Globe size={11} className="text-gray-300" />
              <span className="text-[10px] font-medium text-gray-300">
                Public
              </span>
            </div>
            <div className="absolute -bottom-8 left-1/2 z-10 w-16 -translate-x-1/2 transform rounded bg-black/80 px-2 py-1 text-center text-xs text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100">
              Public post
            </div>
          </div>
        );
      case 'FRIENDS':
        return (
          <div className="group relative">
            <div className="flex items-center space-x-1 rounded-full bg-gray-700 px-1.5 py-0.5">
              <Users size={11} className="text-gray-300" />
              <span className="text-[10px] font-medium text-gray-300">
                Friends
              </span>
            </div>
            <div className="absolute -bottom-8 left-1/2 z-10 w-16 -translate-x-1/2 transform rounded bg-black/80 px-2 py-1 text-center text-xs text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100">
              Friends only
            </div>
          </div>
        );
      case 'PRIVATE':
        return (
          <div className="group relative">
            <div className="flex items-center space-x-1 rounded-full bg-gray-700 px-1.5 py-0.5">
              <Lock size={11} className="text-gray-300" />
              <span className="text-[10px] font-medium text-gray-300">
                Only me
              </span>
            </div>
            <div className="absolute -bottom-8 left-1/2 z-10 w-16 -translate-x-1/2 transform rounded bg-black/80 px-2 py-1 text-center text-xs text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100">
              Only me
            </div>
          </div>
        );
      default:
        return (
          <div className="group relative">
            <div className="flex items-center space-x-1 rounded-full bg-gray-700 px-1.5 py-0.5">
              <Globe size={11} className="text-gray-300" />
              <span className="text-[10px] font-medium text-gray-300">
                Public
              </span>
            </div>
            <div className="absolute -bottom-8 left-1/2 z-10 w-16 -translate-x-1/2 transform rounded bg-black/80 px-2 py-1 text-center text-xs text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100">
              Public post
            </div>
          </div>
        );
    }
  };

  // Render popup components
  const renderPopups = () => {
    return (
      <>
        {isCommentPopupOpen && (
          <PopupPortal>
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
              <CommentPopup
                isOpen={isCommentPopupOpen}
                setPost={setPostState}
                onClose={toggleCommentPopup}
                post={postState}
                onFinishAddComment={handleCommentSuccess}
                onEditPost={onEditPost}
                onDeletePost={onDeletePost}
                onReportPost={onReportPost}
              />
            </div>
          </PopupPortal>
        )}

        {isShareModalOpen && (
          <PopupPortal>
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
              <ShareModal
                isOpen={isShareModalOpen}
                onClose={toggleShareModal}
                postId={id}
                postContent={content || ''}
                postImage={
                  mediaUrls && mediaUrls.length > 0 ? mediaUrls[0] : undefined
                }
                mediaUrls={mediaUrls}
                onShareSuccess={handleShareSuccess}
              />
            </div>
          </PopupPortal>
        )}

        {isReportModalOpen && (
          <PopupPortal>
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
              <ReportModal
                isOpen={isReportModalOpen}
                onClose={toggleReportModal}
                postId={id}
                authorId={author?.id || 0}
              />
            </div>
          </PopupPortal>
        )}

        {/* Lightbox for enlarged image view */}
        <AnimatePresence>
          {isLightboxOpen && mediaUrls && mediaUrls.length > 0 && (
            <PopupPortal>
              <motion.div
                className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-90"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={closeLightbox}
              >
                <motion.div
                  className="relative max-h-[90vh] max-w-[90vw] px-2"
                  initial={{ scale: 0.9 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0.9 }}
                >
                  {/* Close button */}
                  <button
                    className="absolute -top-12 right-2 z-50 rounded-full p-2 text-white hover:bg-white/10"
                    onClick={closeLightbox}
                  >
                    <X size={24} />
                  </button>

                  <img
                    src={mediaUrls[currentImageIndex]}
                    alt={`Post image ${currentImageIndex + 1}`}
                    className="mx-2 max-h-[85vh] max-w-full rounded-lg object-contain"
                  />

                  {/* Image counter */}
                  {hasMultipleImages && (
                    <div className="absolute bottom-4 left-0 right-0 text-center text-white">
                      <span className="rounded-full bg-black/50 px-3 py-1 text-sm font-medium">
                        {currentImageIndex + 1} / {mediaUrls.length}
                      </span>
                    </div>
                  )}

                  {/* Navigation buttons for lightbox */}
                  {hasMultipleImages && (
                    <>
                      <button
                        className="absolute left-4 top-1/2 -translate-y-1/2 transform rounded-full bg-black/50 p-2 text-white hover:bg-black/70"
                        onClick={showPrevImage}
                      >
                        <ChevronLeft size={24} />
                      </button>
                      <button
                        className="absolute right-4 top-1/2 -translate-y-1/2 transform rounded-full bg-black/50 p-2 text-white hover:bg-black/70"
                        onClick={showNextImage}
                      >
                        <ChevronRight size={24} />
                      </button>
                    </>
                  )}
                </motion.div>
              </motion.div>
            </PopupPortal>
          )}
        </AnimatePresence>
      </>
    );
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0.8, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className={`h-auto w-full rounded-xl bg-gray-800 shadow-md ${className} border border-gray-700/50 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:scale-[1.01] hover:border-red-500/30 hover:shadow-xl hover:shadow-red-900/10`}
      >
        <div className="flex items-center space-x-2 border-b border-gray-700/50 p-3 px-4">
          <Link to={`/profile/${author?.id}`} className="group relative">
            <motion.div
              whileHover={{ scale: 1.08 }}
              transition={{ type: 'spring', stiffness: 400, damping: 10 }}
            >
              <Avatar
                src={author?.avatarUrl}
                alt={author?.fullName || 'User avatar'}
                size="sm"
                className="border-2 border-gray-600 shadow-sm group-hover:border-red-500/50"
              />
              <span className="absolute inset-0 rounded-full bg-red-400 opacity-0 transition-opacity duration-200 group-hover:opacity-10"></span>
            </motion.div>
          </Link>

          <div className="flex flex-grow flex-col">
            <div className="flex items-center space-x-2">
              <Link
                to={`/profile/${author?.id}`}
                className="inline-block transition-colors duration-200 hover:text-red-500"
              >
                <p className="text-sm font-semibold text-white">
                  {author?.fullName || 'Anonymous'}
                </p>
              </Link>
              {renderRoleBadge(author)}
            </div>
            <div className="flex items-center space-x-1">
              <span className="text-xs font-thin text-gray-400">
                {formatTime(createdAt)}
              </span>
              <motion.div
                initial={{ opacity: 0.6, y: 3 }}
                animate={{ opacity: 1, y: 0 }}
                className="ml-1.5"
              >
                {getPrivacyIcon()}
              </motion.div>
            </div>
          </div>
          <div className="relative">
            <div className="flex items-center space-x-2">
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                className="h-8 w-8 rounded-full text-gray-400 hover:bg-red-900/20 hover:text-red-500 focus:outline-none"
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              >
                <i className="fas fa-ellipsis-h"></i>
              </motion.button>
            </div>

            <DropdownMenu
              isOpen={isDropdownOpen}
              onClose={() => setIsDropdownOpen(false)}
              postAuthorId={author?.id ? String(author.id) : ''}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onReport={handleReport}
            />
          </div>
        </div>

        {content && (
          <div className="px-5 py-4">
            <p className="whitespace-pre-line leading-relaxed text-gray-200">
              {content}
            </p>
          </div>
        )}

        {originalPost && (
          <div className="mx-4 mb-4 rounded-lg border border-red-900/20 bg-gray-900/80 p-4 shadow-sm backdrop-blur-sm transition-colors hover:border-red-500/30">
            <div className="mb-2 flex items-center space-x-2">
              {isLoadingOriginalPost ? (
                <div className="h-8 w-8 animate-pulse rounded-full bg-gray-700"></div>
              ) : originalPostDetails?.author ? (
                <Link
                  to={`/profile/${originalPostDetails.author.id}`}
                  className="group relative"
                >
                  <Avatar
                    src={originalPostDetails.author.avatarUrl}
                    alt={
                      originalPostDetails.author.fullName ||
                      'Original post author'
                    }
                    size="sm"
                    className="border-2 border-gray-600 transition-transform duration-200 group-hover:scale-105"
                  />
                  <span className="absolute inset-0 rounded-full bg-red-400 opacity-0 transition-opacity duration-200 group-hover:opacity-10"></span>
                </Link>
              ) : (
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-red-900/20 text-red-500">
                  <i className="fas fa-retweet"></i>
                </div>
              )}

              <div className="flex flex-col">
                {isLoadingOriginalPost ? (
                  <div className="h-4 w-32 animate-pulse rounded bg-gray-700"></div>
                ) : originalPostDetails?.author ? (
                  <Link
                    to={`/profile/${originalPostDetails.author.id}`}
                    className="inline-block transition-colors duration-200 hover:text-red-500"
                  >
                    <p className="text-sm font-semibold text-gray-200">
                      {originalPostDetails.author.fullName || 'Anonymous'}
                    </p>
                  </Link>
                ) : (
                  <p className="text-sm font-semibold text-gray-200">
                    Shared post
                  </p>
                )}
                <span className="text-xs text-gray-400">
                  {formatTime(originalPost.createdAt)}
                </span>
              </div>
            </div>

            {originalPostDetails ? (
              <>
                {originalPostDetails.content && (
                  <p className="mb-2 text-sm text-gray-300">
                    {originalPostDetails.content}
                  </p>
                )}
              </>
            ) : isLoadingOriginalPost ? (
              <div className="space-y-2">
                <div className="h-4 w-full animate-pulse rounded bg-gray-700"></div>
                <div className="h-4 w-3/4 animate-pulse rounded bg-gray-700"></div>
              </div>
            ) : null}
          </div>
        )}

        {/* Enhanced Image Display */}
        {mediaUrls && mediaUrls.length > 0 && (
          <div className="relative mx-4 mb-2 overflow-hidden rounded-xl shadow-inner">
            <motion.div
              className={`w-full ${hasMultipleImages ? 'aspect-[4/3]' : 'max-h-[500px]'} relative overflow-hidden bg-gray-900`}
              whileHover={{ scale: 1.01 }}
              transition={{ duration: 0.2 }}
              onClick={toggleLightbox}
            >
              {/* Main image with smooth transition */}
              <motion.img
                key={currentImageIndex}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                src={mediaUrls[currentImageIndex]}
                alt={`Post image ${currentImageIndex + 1}`}
                className="h-full w-full cursor-pointer object-cover"
              />

              {/* Image count badge with glass effect */}
              {hasMultipleImages && (
                <div className="absolute right-3 top-3 flex items-center rounded-full bg-black/40 px-2.5 py-1.5 text-xs font-medium text-white shadow-md backdrop-blur-md">
                  <ImageIcon size={14} className="mr-1.5" />
                  {currentImageIndex + 1}/{mediaUrls.length}
                </div>
              )}

              {/* Lightbox button with improved styling */}
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                className="absolute bottom-3 right-3 rounded-full bg-black/40 p-2 text-white shadow-md backdrop-blur-md transition-colors hover:bg-black/60"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleLightbox();
                }}
              >
                <Maximize size={16} />
              </motion.button>

              {/* Navigation buttons with improved styling */}
              {hasMultipleImages && (
                <>
                  <motion.button
                    whileHover={{ scale: 1.1, x: -2 }}
                    whileTap={{ scale: 0.9 }}
                    className="absolute left-2 top-1/2 -translate-y-1/2 transform rounded-full bg-black/30 p-2 text-white shadow-md backdrop-blur-md transition-colors hover:bg-black/50"
                    onClick={showPrevImage}
                  >
                    <ChevronLeft size={20} />
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.1, x: 2 }}
                    whileTap={{ scale: 0.9 }}
                    className="absolute right-2 top-1/2 -translate-y-1/2 transform rounded-full bg-black/30 p-2 text-white shadow-md backdrop-blur-md transition-colors hover:bg-black/50"
                    onClick={showNextImage}
                  >
                    <ChevronRight size={20} />
                  </motion.button>
                </>
              )}
            </motion.div>

            {/* Image thumbnails with improved styling */}
            {mediaUrls.length > 2 && (
              <div className="hide-scrollbar mt-2 flex space-x-1.5 overflow-x-auto px-1 pb-1">
                {mediaUrls.map((url, index) => (
                  <motion.div
                    key={index}
                    className={`h-16 w-16 flex-shrink-0 cursor-pointer overflow-hidden rounded-lg ${
                      index === currentImageIndex
                        ? 'shadow-md ring-2 ring-red-500'
                        : 'opacity-70 ring-1 ring-gray-600'
                    }`}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      setCurrentImageIndex(index);
                    }}
                  >
                    <img
                      src={url}
                      alt={`Thumbnail ${index + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="flex w-full flex-col space-y-2 p-3 px-4">
          <div className="flex items-center justify-between border-b border-gray-700/50 pb-2 text-sm">
            <div className="flex items-center">
              <div className="flex items-center">
                <motion.span
                  whileHover={{ scale: 1.1 }}
                  className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-r from-red-600 to-red-500 text-white shadow-sm focus:outline-none"
                >
                  <Heart size={14} fill="white" />
                </motion.span>
                <div className="ml-1.5">
                  <p className="font-medium text-gray-400">{likesCount}</p>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-5">
              <button
                className="flex items-center text-gray-400 transition-colors duration-200 hover:text-white"
                onClick={toggleCommentPopup}
              >
                <MessageCircle size={14} className="mr-1 opacity-70" />
                {commentsCount} Comments
              </button>
              <button
                className="flex items-center text-gray-400 transition-colors duration-200 hover:text-white"
                onClick={toggleShareModal}
              >
                <Share2 size={14} className="mr-1 opacity-70" />
                {sharesCount} Shares
              </button>
            </div>
          </div>
          {!isCommenting && (
            <div className="flex space-x-3 pt-1 text-sm font-medium">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="flex h-10 flex-1 items-center justify-center space-x-2 rounded-lg bg-gray-700 transition-all duration-200 hover:bg-gray-600 hover:shadow-md focus:outline-none"
                onClick={handleLike}
                disabled={isLikeLoading}
              >
                <div>
                  <Heart
                    size={16}
                    className={`${isLiked ? 'fill-red-500 text-red-500' : 'text-gray-400'}`}
                  />
                </div>
                <div>
                  <p
                    className={`${isLiked ? 'font-semibold text-red-500' : 'text-red-500'}`}
                  >
                    Like
                  </p>
                </div>
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={toggleCommentPopup}
                className="flex h-10 flex-1 items-center justify-center space-x-2 rounded-lg bg-gray-700 transition-all duration-200 hover:bg-gray-600 hover:shadow-md focus:outline-none"
              >
                <div>
                  <MessageCircle size={16} className="text-red-500" />
                </div>
                <div>
                  <p className="text-red-500">Comment</p>
                </div>
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="flex h-10 flex-1 items-center justify-center space-x-2 rounded-lg bg-gray-700 transition-all duration-200 hover:bg-gray-600 hover:shadow-md focus:outline-none"
                onClick={toggleShareModal}
              >
                <div>
                  <Share2 size={16} className="text-red-500" />
                </div>
                <div>
                  <p className="text-red-500">Share</p>
                </div>
              </motion.button>
            </div>
          )}
        </div>
      </motion.div>

      {/* Render popups using React Portal */}
      {renderPopups()}
    </>
  );
};

export default Post;

// Add this to your global CSS
const styleEl = document.createElement('style');
styleEl.textContent = `
.hide-scrollbar::-webkit-scrollbar {
  display: none; /* Safari and Chrome */
}

.hide-scrollbar {
  -ms-overflow-style: none;  /* IE and Edge */
  scrollbar-width: none;  /* Firefox */
}

.animate-spin-slow {
  animation: spin 3s linear infinite;
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

/* Add smooth transitions for dark mode */
.dark *, .dark *::before, .dark *::after {
  transition-property: background-color, border-color, color, fill, stroke;
  transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
  transition-duration: 150ms;
}
`;
document.head.appendChild(styleEl);
