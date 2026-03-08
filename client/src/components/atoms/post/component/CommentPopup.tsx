import { formatDistanceToNow } from 'date-fns';
import { vi } from 'date-fns/locale';
import React, { useEffect, useRef, useState } from 'react';
import Post from '..';
import { useAuth } from '../../../../contexts/AuthContext';
import commentService, {
  CommentRequest,
  CommentResponse,
} from '../../../../services/comment';
import postService, { PostResponse } from '../../../../services/post';
import Avatar from '../../Avatar';
import renderRoleBadge from '../../../../utils/render';

interface ICommentPopupProps {
  isOpen: boolean;
  setPost: (post: PostResponse) => void;
  onClose: () => void;
  post: PostResponse;
  onFinishAddComment: () => void;
  onEditPost?: (postId: number) => void;
  onDeletePost?: (postId: number) => void;
  onReportPost?: (postId: number) => void;
}

const CommentPopup: React.FC<ICommentPopupProps> = ({
  isOpen,
  setPost,
  onClose,
  post,
  onFinishAddComment,
  onEditPost,
  onDeletePost,
  onReportPost,
}) => {
  const { user } = useAuth();
  const [comments, setComments] = useState<CommentResponse[]>(
    post.commentResponses.map((comment) => ({
      ...comment,
      replies: [],
      parentCommentId: null,
    })),
  );
  const [newComment, setNewComment] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const commentInputRef = useRef<HTMLInputElement>(null);
  const commentsEndRef = useRef<HTMLDivElement>(null);

  // State for comment editing
  const [editingCommentId, setEditingCommentId] = useState<number | null>(null);
  const [editCommentContent, setEditCommentContent] = useState<string>('');

  // State for tracking active dropdown menu
  const [activeDropdown, setActiveDropdown] = useState<number | null>(null);

  // Tạo một bản sao của post với số lượng bình luận cập nhật
  const [updatedPost, setUpdatedPost] = useState<PostResponse>({
    ...post,
    commentCount: comments.length,
  });

  // Click outside handler for dropdowns
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        activeDropdown !== null &&
        !(event.target as Element).closest('.comment-dropdown')
      ) {
        setActiveDropdown(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [activeDropdown]);

  // Cập nhật lại updatedPost khi comments thay đổi
  useEffect(() => {
    setUpdatedPost((prev) => ({
      ...prev,
      commentCount: comments.length,
    }));
  }, [comments]);

  // Focus input on modal open
  useEffect(() => {
    if (isOpen && commentInputRef.current) {
      setTimeout(() => {
        commentInputRef.current?.focus();
      }, 100);
    }
  }, [isOpen]);

  // Scroll to bottom of comments when new comment is added
  useEffect(() => {
    commentsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [comments]);

  const handleAddComment = async () => {
    if (!user || newComment.trim() === '' || isLoading) return;

    setIsLoading(true);
    setError(null);

    try {
      const newCommentData: CommentRequest = {
        postId: Number(post.id),
        userId: Number(user.id),
        content: newComment.trim(),
        parentCommentId: null,
      };
      console.log(newCommentData);
      const createdComment = await commentService.createComment(newCommentData);
      const newPost = await postService.getPostById(Number(post.id));
      setPost(newPost);
      // Add the new comment to the state
      setComments(
        newPost.commentResponses.map((comment) => ({
          ...comment,
          replies: [],
          parentCommentId: null,
        })),
      );
      setNewComment(''); // Clear input

      // Gọi onFinishAddComment sau khi thêm bình luận thành công
      onFinishAddComment();
    } catch (err) {
      setError('Failed to add comment. Please try again later.');
      console.error('Error adding comment:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditComment = async (commentId: number) => {
    if (!user || editCommentContent.trim() === '' || isLoading) return;

    setIsLoading(true);
    setError(null);

    try {
      // Call API to update comment
      const updatedComment = await commentService.updateComment(
        commentId,
        editCommentContent.trim(),
      );

      // Update the comment in state
      setComments((prevComments) =>
        prevComments.map((comment) =>
          comment.id === commentId
            ? { ...comment, content: updatedComment.content }
            : comment,
        ),
      );

      // Clear editing state
      setEditingCommentId(null);
      setEditCommentContent('');
      setActiveDropdown(null);
    } catch (err) {
      setError('Failed to update comment. Please try again later.');
      console.error('Error updating comment:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteComment = async (commentId: number) => {
    if (!user || isLoading) return;

    setIsLoading(true);
    setError(null);

    try {
      // Call API to delete comment
      await commentService.deleteComment(commentId);

      // Remove comment from state
      setComments((prevComments) =>
        prevComments.filter((comment) => comment.id !== commentId),
      );

      setActiveDropdown(null);
    } catch (err) {
      setError('Failed to delete comment. Please try again later.');
      console.error('Error deleting comment:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const startEditComment = (comment: CommentResponse) => {
    setEditingCommentId(comment.id);
    setEditCommentContent(comment.content);
    setActiveDropdown(null);
  };

  const cancelEditComment = () => {
    setEditingCommentId(null);
    setEditCommentContent('');
  };

  // Check if user can edit/delete comment
  const canManageComment = (comment: CommentResponse) => {
    if (!user) return false;
    // Check if user is the author or has admin role
    return comment.author?.id === user.id || user.role === 'ADMIN';
  };

  const toggleDropdown = (commentId: number) => {
    setActiveDropdown(activeDropdown === commentId ? null : commentId);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleAddComment();
    }
  };

  const onEditKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    commentId: number,
  ) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleEditComment(commentId);
    } else if (e.key === 'Escape') {
      cancelEditComment();
    }
  };

  const formatTime = (dateString: string) => {
    try {
      return formatDistanceToNow(new Date(dateString), {
        addSuffix: true,
        locale: vi,
      });
    } catch (error) {
      return 'Just now';
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="animate-fadeIn fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="animate-scaleIn flex h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-red-900/30 bg-gray-900 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Section */}
        <div className="flex items-center justify-between rounded-t-2xl border-b border-red-900/20 bg-gray-800 p-4">
          <div className="flex items-center space-x-2">
            <Avatar
              src={post.author?.avatarUrl}
              alt={post.author?.fullName || 'User avatar'}
              size="sm"
              className="border-2 border-white/70"
            />
            <h2 className="text-xl font-semibold text-white">
              Post by {post.author?.fullName}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="group flex h-10 w-10 items-center justify-center rounded-full bg-gray-700 text-gray-400 backdrop-blur-sm transition-all duration-200 hover:bg-red-900/20 hover:text-red-500"
            aria-label="Close"
          >
            <i className="fas fa-times text-lg transition-transform duration-200 group-hover:rotate-90" />
          </button>
        </div>

        {/* Post content */}
        <div className="custom-scrollbar flex-1 overflow-y-auto bg-gray-900">
          <div className="p-4">
            <Post
              post={updatedPost}
              onEditPost={onEditPost}
              onDeletePost={onDeletePost}
              onReportPost={onReportPost}
              className="shadow-md"
              isCommenting={true}
            />
          </div>

          {/* Comments section */}
          <div className="mx-4 mb-3 mt-2 rounded-xl border border-gray-700 bg-gray-800 p-4 shadow-sm">
            <h3 className="mb-4 flex items-center text-lg font-semibold text-white">
              <i className="fas fa-comments mr-2 text-red-500"></i>
              Comments ({comments.length})
            </h3>

            {error && (
              <div className="mb-4 rounded-lg border border-red-900/30 bg-red-900/10 p-3 text-center text-sm text-red-500">
                <i className="fas fa-exclamation-circle mr-1"></i>
                {error}
              </div>
            )}

            <div className="custom-scrollbar max-h-[40vh] space-y-4 overflow-y-auto p-2 pb-3">
              {comments.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-6 text-center">
                  <i className="fas fa-comment-slash mb-2 text-3xl text-gray-700"></i>
                  <p className="text-gray-500">
                    No comments yet. Be the first to comment!
                  </p>
                </div>
              ) : (
                comments.map((comment) => (
                  <div
                    key={comment.id}
                    className="group flex items-start space-x-3 rounded-xl p-2 transition-all duration-200 hover:bg-gray-700/50"
                  >
                    <Avatar
                      src={comment.author?.avatarUrl}
                      alt={comment.author?.fullName || 'User avatar'}
                      size="sm"
                      className="mt-1 border border-gray-600"
                    />
                    <div className="flex-1">
                      {editingCommentId === comment.id ? (
                        <div className="inline-block w-full rounded-2xl border border-gray-600 bg-gray-700 px-4 py-2">
                          <div className="mb-2 flex items-center justify-between">
                            <p className="text-sm font-semibold text-white">
                              {comment.author?.fullName}
                            </p>
                            <div className="flex space-x-2">
                              <button
                                onClick={() => handleEditComment(comment.id)}
                                className="rounded-md bg-red-600 px-2 py-1 text-xs text-white transition-colors hover:bg-red-700"
                                disabled={isLoading}
                              >
                                {isLoading ? (
                                  <i className="fas fa-spinner fa-spin"></i>
                                ) : (
                                  'Save'
                                )}
                              </button>
                              <button
                                onClick={cancelEditComment}
                                className="rounded-md bg-gray-600 px-2 py-1 text-xs text-gray-300 transition-colors hover:bg-gray-500"
                                disabled={isLoading}
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                          <input
                            type="text"
                            value={editCommentContent}
                            onChange={(e) =>
                              setEditCommentContent(e.target.value)
                            }
                            onKeyDown={(e) => onEditKeyDown(e, comment.id)}
                            className="w-full rounded-lg border border-gray-600 bg-gray-800 p-2 text-sm text-gray-200 focus:outline-none focus:ring-2 focus:ring-red-500"
                            autoFocus
                            disabled={isLoading}
                          />
                        </div>
                      ) : (
                        <div className="inline-block rounded-2xl border border-blue-900/20 bg-gray-700 px-4 py-2">
                          <p className="flex items-center gap-2 text-sm font-semibold text-white">
                            {comment.author?.fullName}
                            {renderRoleBadge(comment.author)}
                          </p>
                          <p className="whitespace-pre-line text-sm text-gray-300">
                            {comment.content}
                          </p>
                        </div>
                      )}
                      <div className="mt-1 flex items-center justify-between px-2">
                        <span className="text-xs text-gray-500 transition-colors group-hover:text-gray-400">
                          {formatTime(comment.createdAt)}
                        </span>

                        {/* Action menu for comment */}
                        {canManageComment(comment) &&
                          editingCommentId !== comment.id && (
                            <div className="comment-dropdown relative bottom-8">
                              <button
                                onClick={() => toggleDropdown(comment.id)}
                                className={`text-gray-500 hover:text-red-500 ${activeDropdown === comment.id ? 'text-red-500' : ''}`}
                                aria-label="Comment options"
                              >
                                <i className="fas fa-ellipsis-v"></i>
                              </button>

                              {/* Dropdown menu - Fixed position */}
                              {activeDropdown === comment.id && (
                                <div className="absolute right-0 z-10 mt-1 w-28 rounded-lg border border-gray-600 bg-gray-800 py-1 shadow-lg">
                                  <button
                                    onClick={() => startEditComment(comment)}
                                    className="flex w-full items-center px-3 py-2 text-left text-sm text-gray-300 hover:bg-gray-700"
                                  >
                                    <i className="fas fa-pencil-alt w-5 text-gray-400"></i>
                                    Edit
                                  </button>
                                  <button
                                    onClick={() =>
                                      handleDeleteComment(comment.id)
                                    }
                                    className="flex w-full items-center px-3 py-2 text-left text-sm text-gray-300 hover:bg-gray-700"
                                  >
                                    <i className="fas fa-trash-alt w-5 text-red-500"></i>
                                    Delete
                                  </button>
                                </div>
                              )}
                            </div>
                          )}
                      </div>
                    </div>
                  </div>
                ))
              )}
              <div ref={commentsEndRef} />
            </div>
          </div>
        </div>

        {/* Footer Section (Comment Input) */}
        <div className="border-t border-gray-700 bg-gray-800 p-4">
          <div className="flex items-center space-x-3 rounded-full border border-gray-700 bg-gray-900 p-1 pl-3 shadow-sm transition-all focus-within:border-red-500/50 focus-within:ring-1 focus-within:ring-red-500/20">
            <Avatar
              src={user?.avatarUrl}
              alt={user?.fullName || 'User avatar'}
              size="sm"
              className="border border-gray-600"
            />
            <input
              ref={commentInputRef}
              type="text"
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              onKeyDown={onKeyDown}
              placeholder={`Comment as ${user?.fullName || 'User'}...`}
              className="flex-1 bg-transparent py-2 text-sm text-gray-200 placeholder-gray-500 focus:outline-none"
              disabled={isLoading}
            />
            <button
              onClick={handleAddComment}
              className={`flex h-10 w-10 items-center justify-center rounded-full ${
                newComment.trim()
                  ? 'bg-red-600 text-white hover:bg-red-700'
                  : 'bg-gray-700 text-gray-500'
              } transition-colors duration-200 ${isLoading ? 'cursor-not-allowed opacity-50' : ''}`}
              disabled={isLoading || !newComment.trim()}
              aria-label="Send comment"
            >
              {isLoading ? (
                <i className="fas fa-spinner fa-spin text-lg"></i>
              ) : (
                <i className="fas fa-paper-plane text-lg"></i>
              )}
            </button>
          </div>
          <div className="mt-2 flex justify-between px-2 text-xs text-gray-500">
            <span>Press Enter to send</span>
            <span>{newComment.length}/1000</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CommentPopup;
