import { AnimatePresence, motion } from 'framer-motion';
import { Search, Trash2, X } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import Avatar from '../../components/atoms/Avatar';
import { useAuth } from '../../contexts/AuthContext';
import { useNotification } from '../../contexts/NotificationContext';
import { useWebSocket } from '../../contexts/WebSocketContext';
import conversationService, {
  ConversationResponse,
} from '../../services/conversation';
import MessageEditor from './MessageEditor';

// Add custom scrollbar styles
const scrollbarStyles = `
/* Custom scrollbar styles */
.custom-scrollbar::-webkit-scrollbar {
    width: 8px;
}

.custom-scrollbar::-webkit-scrollbar-track {
    background: transparent;
    border-radius: 10px;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
    background-color: rgba(220, 38, 38, 0.3);
    border-radius: 10px;
    transition: all 0.3s ease;
}

.custom-scrollbar::-webkit-scrollbar-thumb:hover {
    background-color: rgba(220, 38, 38, 0.5);
}

/* For Firefox */
.custom-scrollbar {
    scrollbar-width: thin;
    scrollbar-color: rgba(220, 38, 38, 0.3) transparent;
}

/* Hide scrollbar option */
.scrollbar-hidden::-webkit-scrollbar {
    display: none;
}
.scrollbar-hidden {
    -ms-overflow-style: none;
    scrollbar-width: none;
}
`;

interface MessageListProps {
  isVisible: boolean;
  onClose: () => void;
}

const MessageList: React.FC<MessageListProps> = ({ isVisible, onClose }) => {
  const { user } = useAuth();
  const { subscribe, unsubscribe } = useWebSocket();
  const { setMessageEditorOpen, resetUnreadMessages } = useNotification();
  const [selectedChat, setSelectedChat] = useState<string | null>(null);
  const [selectedConversation, setSelectedConversation] =
    useState<ConversationResponse | null>(null);
  const [conversations, setConversations] = useState<ConversationResponse[]>(
    [],
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  // Connect to WebSocket for real-time conversation updates
  useEffect(() => {
    if (!user?.id) return;

    // Subscribe to user's conversation updates
    const topic = `/topic/conversations/${user.id}`;
    subscribe(topic, () => {
      // Refresh conversations when receiving an update
      fetchConversations();
    });

    return () => {
      // Clean up subscription on unmount
      unsubscribe(topic);
    };
  }, [user, subscribe, unsubscribe]);

  // Fetch conversations from API
  const fetchConversations = async () => {
    if (!user?.id || !isVisible) return;

    setLoading(true);
    try {
      const data = await conversationService.getConversations(Number(user.id));
      setConversations(data);
      setError(null);
    } catch (err) {
      console.error('Error fetching conversations:', err);
      setError('Failed to load messages. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  // Fetch conversations when component mounts or becomes visible
  useEffect(() => {
    fetchConversations();
  }, [user, isVisible]);

  // Set message view status when component visibility changes
  useEffect(() => {
    if (isVisible) {
      // If the message list is visible, treat it as an active message viewer
      // and reset notifications
      setMessageEditorOpen(true);
      resetUnreadMessages();
    } else {
      // When closing, only set editor closed if we're not opening a chat
      if (!selectedChat) {
        setMessageEditorOpen(false);
      }
    }
  }, [isVisible, selectedChat, setMessageEditorOpen, resetUnreadMessages]);

  // Handle chat item click: open message editor
  const handleChatClick = (convo: ConversationResponse) => {
    setSelectedChat(convo.receiverName);
    setSelectedConversation(convo);
    onClose(); // Close the chat list
  };

  // Handle delete conversation
  const handleDeleteConversation = async (
    e: React.MouseEvent,
    conversationId: number,
  ) => {
    e.stopPropagation(); // Prevent opening the chat

    if (window.confirm('Are you sure you want to delete this conversation?')) {
      try {
        await conversationService.deleteConversation(conversationId);
        // Remove from local state
        setConversations(conversations.filter((c) => c.id !== conversationId));
      } catch (err) {
        console.error('Error deleting conversation:', err);
        alert('Failed to delete conversation. Please try again later.');
      }
    }
  };

  // Format time from timestamp
  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMinutes = Math.floor(diffMs / (1000 * 60));

    if (diffMinutes < 1) return 'Just now';
    if (diffMinutes < 60) return `${diffMinutes}m`;

    const diffHours = Math.floor(diffMinutes / 60);
    if (diffHours < 24) return `${diffHours}h`;

    const diffDays = Math.floor(diffHours / 24);
    if (diffDays < 7) return `${diffDays}d`;

    return date.toLocaleDateString('en-US');
  };

  // Filter conversations based on search term
  const filteredConversations = conversations.filter((convo) => {
    return (
      convo.receiverName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (convo.lastMessage?.toLowerCase().includes(searchTerm.toLowerCase()) ??
        false)
    );
  });

  return (
    <>
      {/* Add scrollbar styles to document */}
      <style dangerouslySetInnerHTML={{ __html: scrollbarStyles }} />

      <AnimatePresence>
        {isVisible && !selectedChat && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            className="fixed bottom-4 right-4 top-[4rem] z-50 flex max-h-[90vh] w-[25rem] flex-col rounded-xl border border-red-900/20 bg-gray-900 text-white shadow-xl shadow-red-900/10 backdrop-blur-sm"
          >
            {/* Header */}
            <div className="flex items-center justify-between rounded-t-xl border-b border-red-900/20 bg-gray-800/80 p-4 backdrop-blur-md">
              <span className="pl-1 text-lg font-semibold text-white">
                Chats
              </span>
              <button
                onClick={onClose}
                className="rounded-full p-1.5 text-gray-400 transition-colors hover:bg-red-900/10 hover:text-red-500"
              >
                <X size={20} />
              </button>
            </div>

            {/* Search Bar */}
            <div className="flex items-center border-b border-red-900/20 bg-gray-800/50 p-3">
              <div className="flex w-full items-center space-x-2 rounded-full border border-gray-700 bg-gray-900/70 px-3 py-1 shadow-sm transition-all focus-within:border-red-500/50 focus-within:ring-1 focus-within:ring-red-500/30">
                <Search size={18} className="text-gray-400" />
                <input
                  type="text"
                  placeholder="Search in Messenger"
                  className="w-full bg-transparent py-1.5 text-gray-200 placeholder-gray-500 focus:outline-none"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            {/* Message List with Enhanced Scrollbar */}
            <div className="custom-scrollbar scrollbar-thin scrollbar-thumb-red-900 scrollbar-track-transparent hover:scrollbar-thumb-red-800 scrollbar-thumb-rounded-full scrollbar-track-rounded-full flex-1 overflow-y-auto p-3 transition-all duration-300">
              {loading && (
                <div className="flex h-40 items-center justify-center">
                  <div className="flex flex-col items-center">
                    <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-t-2 border-red-500"></div>
                    <p className="mt-3 text-sm text-gray-400">
                      Loading chats...
                    </p>
                  </div>
                </div>
              )}

              {error && (
                <div className="mt-4 rounded-lg border border-red-900/30 bg-red-900/10 p-5 text-center text-red-400 shadow-sm backdrop-blur-sm">
                  <div className="mb-2 text-2xl">😕</div>
                  {error}
                  <button
                    onClick={fetchConversations}
                    className="mt-3 rounded-lg bg-red-600 px-4 py-2 text-sm text-white transition-colors hover:bg-red-700"
                  >
                    Retry
                  </button>
                </div>
              )}

              {!loading && filteredConversations.length === 0 && (
                <div className="mt-4 rounded-xl border border-gray-700 bg-gray-800/60 p-8 text-center text-gray-400 backdrop-blur-sm">
                  <div className="mb-3 text-4xl">💬</div>
                  <p className="font-medium">
                    {searchTerm ? 'No results found' : 'No conversations yet'}
                  </p>
                  <p className="mt-2 text-sm text-gray-500">
                    {searchTerm
                      ? 'Try a different keyword'
                      : 'Start chatting with someone'}
                  </p>
                </div>
              )}

              <ul className="mt-1 space-y-3">
                {filteredConversations.map((convo) => (
                  <motion.li
                    key={convo.id}
                    whileHover={{ scale: 1.03, x: 4 }}
                    whileTap={{ scale: 0.98 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 15 }}
                    onClick={() => handleChatClick(convo)}
                    className="group flex cursor-pointer items-center space-x-3 rounded-xl border border-transparent p-3 shadow-sm transition-all duration-200 hover:border-red-900/30 hover:bg-gray-800 hover:shadow-md hover:shadow-red-900/5"
                  >
                    <div className="relative">
                      <Avatar
                        src={convo.receiverAvatar}
                        alt={convo.receiverName}
                        size="md"
                        className="border-2 border-gray-600 shadow-sm transition-colors group-hover:border-red-500/50"
                      />
                      <div className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white bg-green-400"></div>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-gray-200 transition-colors group-hover:text-white">
                        {convo.receiverName}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-gray-400 transition-colors group-hover:text-gray-300">
                        {convo.lastMessage ? (
                          convo.lastMessage.length > 25 ? (
                            convo.lastMessage.substring(0, 25) + '...'
                          ) : (
                            convo.lastMessage
                          )
                        ) : (
                          <span className="italic">No messages yet</span>
                        )}
                      </p>
                    </div>
                    <div className="flex flex-col items-end space-y-2">
                      <div className="text-xs font-medium text-gray-500 group-hover:text-gray-400">
                        {formatTime(convo.updatedAt)}
                      </div>
                      <button
                        onClick={(e) => handleDeleteConversation(e, convo.id)}
                        className="rounded-full p-1.5 text-gray-500 opacity-0 transition-colors hover:bg-red-900/20 hover:text-red-500 group-hover:opacity-100"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </motion.li>
                ))}
              </ul>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Message Editor Popup */}
      {selectedChat && selectedConversation && (
        <MessageEditor
          chatName={selectedChat}
          onClose={() => {
            setSelectedChat(null);
            setSelectedConversation(null);
          }}
          conversationId={selectedConversation.id}
          receiverId={selectedConversation.receiverId}
        />
      )}
    </>
  );
};

export default MessageList;
