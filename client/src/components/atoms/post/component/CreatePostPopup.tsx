import EmojiPicker, { EmojiClickData, Theme } from 'emoji-picker-react';
import { AnimatePresence, motion } from 'framer-motion';
import { BadgePlus, Image, Loader2, Send, Smile, X } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { useAuth } from '../../../../contexts/AuthContext';
import mediaService from '../../../../services/media';
import postService from '../../../../services/post';

interface ICreatePostPopupProps {
  isOpen: boolean;
  onClose: () => void;
  onPostCreated?: () => void;
}

const CreatePostPopup: React.FC<ICreatePostPopupProps> = ({
  isOpen,
  onClose,
  onPostCreated,
}) => {
  const [content, setContent] = useState('');
  const [mediaFiles, setMediaFiles] = useState<File[]>([]);
  const [mediaUrls, setMediaUrls] = useState<string[]>([]);
  const [privacy, setPrivacy] = useState<'PUBLIC' | 'FRIENDS' | 'PRIVATE'>(
    'PUBLIC',
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [charCount, setCharCount] = useState(0);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textAreaRef = useRef<HTMLTextAreaElement>(null);
  const emojiPickerRef = useRef<HTMLDivElement>(null);
  const { user } = useAuth();

  // Animation effect when popup opens
  useEffect(() => {
    if (isOpen) {
      setIsVisible(true);
    } else {
      setIsVisible(false);
    }
  }, [isOpen]);

  // Close emoji picker when clicking outside of it
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        emojiPickerRef.current &&
        !emojiPickerRef.current.contains(event.target as Node)
      ) {
        setShowEmojiPicker(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setContent(e.target.value);
    setCharCount(e.target.value.length);
  };

  const handlePrivacyChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setPrivacy(e.target.value as 'PUBLIC' | 'FRIENDS' | 'PRIVATE');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    // Convert FileList to Array
    const newFiles = Array.from(files);

    // Check file types and sizes
    const validFiles = newFiles.filter((file) => {
      const isValidType =
        file.type.startsWith('image/') || file.type.startsWith('video/');
      const isValidSize = file.size <= 10 * 1024 * 1024; // 10MB limit

      if (!isValidType) {
        setError('Only image and video files are allowed');
      }

      if (!isValidSize) {
        setError('File size should not exceed 10MB');
      }

      return isValidType && isValidSize;
    });

    setMediaFiles((prev) => [...prev, ...validFiles]);
    setError(null);
  };

  const removeMedia = (index: number) => {
    setMediaFiles((prev) => prev.filter((_, i) => i !== index));
    setMediaUrls((prev) => prev.filter((_, i) => i !== index));
  };

  const uploadMedia = async (file: File): Promise<string> => {
    try {
      const responseUrl = await mediaService.uploadMedia(file);
      return responseUrl as string;
    } catch (error) {
      console.error('Error uploading media:', error);
      throw new Error('Failed to upload media');
    }
  };

  // Function to handle emoji click
  const handleEmojiClick = (emojiData: EmojiClickData) => {
    // Get current cursor position
    const cursorPosition = textAreaRef.current?.selectionStart || 0;

    // Insert emoji at cursor position
    const newContent =
      content.slice(0, cursorPosition) +
      emojiData.emoji +
      content.slice(cursorPosition);

    setContent(newContent);
    setCharCount(newContent.length);

    // Set focus back to textarea after small delay to allow state update
    setTimeout(() => {
      if (textAreaRef.current) {
        textAreaRef.current.focus();
        // Place cursor after inserted emoji
        const newPosition = cursorPosition + emojiData.emoji.length;
        textAreaRef.current.selectionStart = newPosition;
        textAreaRef.current.selectionEnd = newPosition;
      }
    }, 10);
  };

  // Toggle emoji picker
  const toggleEmojiPicker = () => {
    setShowEmojiPicker(!showEmojiPicker);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!content.trim() && mediaFiles.length === 0) {
      setError('Please add some content or media to your post');
      return;
    }

    if (!user || !('id' in user)) {
      setError('You must be logged in to create a post');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      // Upload media files if any
      const uploadedUrls: string[] = [];
      for (const file of mediaFiles) {
        const url = await uploadMedia(file);
        // Ensure we're getting a string, not an array
        const mediaUrl = Array.isArray(url) ? url[0] : url;
        uploadedUrls.push(mediaUrl);
      }

      // Create the post
      const postData = {
        userId: String(user.id), // Convert to string to fix type error
        content,
        mediaUrls: uploadedUrls,
        privacy,
      };

      await postService.createPost(postData);

      // Reset form
      setContent('');
      setMediaFiles([]);
      setMediaUrls([]);
      setPrivacy('PUBLIC');
      setCharCount(0);

      // Notify parent component
      if (onPostCreated) {
        onPostCreated();
      }

      // Close the popup
      onClose();
    } catch (err) {
      console.error('Error creating post:', err);
      setError('Failed to create post. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  if (!isOpen) return null;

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
            className="w-full max-w-2xl transform overflow-hidden rounded-2xl border border-gray-700 bg-gray-900 p-5 shadow-[0_15px_40px_-15px_rgba(153,27,27,0.3)] transition-all duration-300 sm:p-6"
            initial={{ scale: 0.95, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.95, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          >
            <div className="mb-5 flex items-center justify-between border-b border-gray-800 pb-4">
              <h2 className="flex items-center text-xl font-bold text-white">
                <BadgePlus className="mr-3 h-6 w-6 text-red-500" />
                Create Post
              </h2>
              <motion.button
                onClick={onClose}
                whileHover={{ scale: 1.1, rotate: 90 }}
                whileTap={{ scale: 0.9 }}
                className="rounded-full p-2 text-gray-400 transition-colors hover:bg-red-900/20 hover:text-red-500"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </motion.button>
            </div>

            <div className="mb-5 flex items-start gap-3">
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="h-12 w-12 flex-shrink-0 overflow-hidden rounded-full border border-gray-700 bg-gray-800 shadow-lg ring-2 ring-red-900/30"
              >
                {user?.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt={user.fullName || 'User'}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gray-800 text-gray-400">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-6 w-6"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                      />
                    </svg>
                  </div>
                )}
              </motion.div>
              <div className="flex-1">
                <p className="font-semibold text-white">
                  {user?.fullName || 'User'}
                </p>
                <div className="relative mt-1">
                  <select
                    className="appearance-none rounded-full border border-gray-700 bg-gray-800 px-3 py-1.5 pr-8 text-sm text-gray-300 shadow-sm transition-all hover:border-gray-600 focus:border-red-500 focus:outline-none focus:ring focus:ring-red-900/30"
                    value={privacy}
                    onChange={handlePrivacyChange}
                  >
                    <option value="PUBLIC">Public</option>
                    <option value="FRIENDS">Friends</option>
                    <option value="PRIVATE">Only Me</option>
                  </select>
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="relative mb-4">
                <textarea
                  autoFocus
                  ref={textAreaRef}
                  value={content}
                  onChange={handleContentChange}
                  placeholder="What's on your mind?"
                  className="min-h-[130px] w-full resize-none rounded-xl border border-gray-700 bg-gray-800 p-4 text-gray-200 shadow-inner backdrop-blur-sm transition-colors focus:border-red-500 focus:outline-none focus:ring focus:ring-red-900/30"
                  rows={4}
                  maxLength={5000}
                />
                <div className="absolute bottom-3 right-3 rounded-full bg-gray-700 px-2 py-0.5 text-xs font-medium text-gray-400 backdrop-blur-sm">
                  {charCount}/5000
                </div>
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

              {mediaFiles.length > 0 && (
                <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {mediaFiles.map((file, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: index * 0.1 }}
                      className="group relative h-40 overflow-hidden rounded-xl border border-gray-700 bg-gray-800 shadow-md"
                    >
                      {file.type.startsWith('image/') ? (
                        <img
                          src={URL.createObjectURL(file)}
                          alt={`Preview ${index}`}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-gray-800">
                          <Image className="h-12 w-12 text-gray-600" />
                        </div>
                      )}
                      <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-t from-black/60 to-transparent opacity-0 transition-all duration-300 group-hover:opacity-100">
                        <motion.button
                          type="button"
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          className="scale-90 transform rounded-full bg-red-600 p-2.5 text-white opacity-0 shadow-lg transition-all hover:bg-red-700 group-hover:scale-100 group-hover:opacity-100"
                          onClick={() => removeMedia(index)}
                          aria-label="Remove media"
                        >
                          <X className="h-5 w-5" />
                        </motion.button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}

              <div className="flex flex-col justify-between gap-3 border-t border-gray-800 pt-4 sm:flex-row sm:items-center sm:gap-4">
                <div className="flex items-center gap-3">
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    className="rounded-full bg-gray-800 p-3 text-red-500 shadow-sm transition-all hover:bg-gray-700 hover:text-red-400 hover:shadow-md"
                    onClick={triggerFileInput}
                    aria-label="Add media"
                    title="Add photos/videos"
                  >
                    <Image className="h-6 w-6" />
                  </motion.button>
                  <input
                    type="file"
                    ref={fileInputRef}
                    className="hidden"
                    accept="image/*,video/*"
                    multiple
                    onChange={handleFileChange}
                  />

                  <div className="relative">
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      className={`rounded-full p-3 text-red-500 shadow-sm transition-all ${
                        showEmojiPicker
                          ? 'bg-gray-700 text-red-400'
                          : 'bg-gray-800 hover:bg-gray-700 hover:text-red-400 hover:shadow-md'
                      }`}
                      aria-label="Add emoji"
                      title="Add emoji"
                      onClick={toggleEmojiPicker}
                    >
                      <Smile className="h-6 w-6" />
                    </motion.button>

                    <AnimatePresence>
                      {showEmojiPicker && (
                        <motion.div
                          initial={{ opacity: 0, y: 10, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 10, scale: 0.95 }}
                          transition={{ duration: 0.2 }}
                          className="absolute bottom-16 left-0 z-10 overflow-hidden rounded-lg shadow-[0_10px_40px_-5px_rgba(59,130,246,0.3)]"
                          ref={emojiPickerRef}
                        >
                          <EmojiPicker
                            onEmojiClick={handleEmojiClick}
                            searchDisabled={false}
                            skinTonesDisabled
                            width={300}
                            height={400}
                            theme={Theme.DARK}
                          />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                <motion.button
                  type="submit"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  className="rounded-lg bg-red-600 px-6 py-2.5 font-medium text-white shadow-md transition-all hover:bg-red-700 hover:shadow-lg disabled:cursor-not-allowed disabled:bg-gray-700 disabled:text-gray-500 disabled:shadow-none"
                  disabled={
                    isSubmitting || (!content.trim() && mediaFiles.length === 0)
                  }
                >
                  {isSubmitting ? (
                    <span className="flex items-center justify-center">
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Posting...
                    </span>
                  ) : (
                    <span className="flex items-center justify-center">
                      <Send className="mr-2 h-5 w-5" />
                      Post
                    </span>
                  )}
                </motion.button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CreatePostPopup;
