import React, { useEffect, useRef, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useWebSocket } from '../../contexts/WebSocketContext';
import messageService, { MessageRequest } from '../../services/message';
import { FriendResponse } from '../../services/user';
import Avatar from '../atoms/Avatar';

interface NewMessageComponentProps {
  friend: FriendResponse;
  onClose: () => void;
}

const NewMessageComponent: React.FC<NewMessageComponentProps> = ({
  friend,
  onClose,
}) => {
  const { user } = useAuth();
  const { sendMessage: sendWebSocketMessage } = useWebSocket();
  const [chatMessage, setChatMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<boolean>(false);
  const chatPopupRef = useRef<HTMLDivElement>(null);

  // Auto-close after showing success message
  useEffect(() => {
    let timeoutId: NodeJS.Timeout;
    if (success) {
      timeoutId = setTimeout(() => {
        onClose();
      }, 1500); // Close after 1.5 seconds
    }
    return () => {
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [success, onClose]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!chatMessage.trim() || !user?.id) return;

    setSending(true);
    setError(null);

    try {
      const messageRequest: MessageRequest = {
        senderId: Number(user.id),
        receiverId: friend.id,
        content: chatMessage,
      };

      // Try to send via WebSocket first
      try {
        if (sendWebSocketMessage) {
          await sendWebSocketMessage('/app/sendMessage', {
            ...messageRequest,
            timestamp: new Date().toISOString(),
          });
        } else {
          // Fall back to REST API if WebSocket is not available
          throw new Error('WebSocket not available');
        }
      } catch (wsError) {
        console.log('WebSocket send failed, falling back to REST API');
        // Send message using REST API
        await messageService.sendMessage(messageRequest);
      }

      // Clear input and show success
      setChatMessage('');
      setSuccess(true);
    } catch (err) {
      console.error('Error sending message:', err);
      setError('Failed to send message. Please try again.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black bg-opacity-30">
      <div
        ref={chatPopupRef}
        className="w-96 rounded-lg border border-red-600 bg-gray-900 shadow-lg"
      >
        <div className="flex items-center justify-between rounded-t-lg border-b border-gray-700 bg-gray-800 p-3">
          <div className="flex items-center space-x-2">
            <Avatar
              src={friend?.avatarUrl || ''}
              alt={friend?.fullName || 'Friend'}
              size="sm"
            />
            <p className="text-sm font-medium text-white">{friend?.fullName}</p>
          </div>
          <div className="flex space-x-2">
            <button
              className="text-gray-400 hover:text-red-500"
              onClick={onClose}
            >
              <i className="fas fa-times"></i>
            </button>
          </div>
        </div>

        <div className="flex h-80 flex-col justify-between">
          {success ? (
            <div className="flex flex-1 items-center justify-center">
              <div className="rounded-md border border-green-900/30 bg-green-900/20 p-4 text-center text-green-500">
                <div className="mb-2 flex justify-center">
                  <i className="fas fa-check-circle text-3xl"></i>
                </div>
                <p>Message sent successfully!</p>
                <p className="mt-2 text-xs">Closing...</p>
              </div>
            </div>
          ) : (
            <>
              <div className="flex-1 overflow-y-auto p-3">
                {/* Empty chat for now */}
                <div className="flex h-full flex-col items-center justify-center text-gray-400">
                  <i className="fas fa-comment-dots mb-2 text-2xl text-gray-600"></i>
                  <p className="text-xs text-gray-500">
                    Send a new message to {friend?.fullName}
                  </p>
                  {error && (
                    <p className="mt-2 text-xs text-red-500">{error}</p>
                  )}
                </div>
              </div>

              <form
                onSubmit={handleSendMessage}
                className="border-t border-gray-700 p-3"
              >
                <div className="flex rounded-full border border-gray-700 bg-gray-800 transition-all focus-within:border-red-500/50 focus-within:ring-1 focus-within:ring-red-500/20">
                  <input
                    type="text"
                    value={chatMessage}
                    onChange={(e) => setChatMessage(e.target.value)}
                    placeholder="Type a message..."
                    className="w-full bg-transparent px-4 py-2 text-sm text-gray-200 placeholder-gray-500 outline-none"
                    autoFocus
                    disabled={sending}
                  />
                  <button
                    type="submit"
                    className="px-4 text-red-500 transition-colors hover:text-red-400"
                    disabled={!chatMessage.trim() || sending}
                  >
                    {sending ? (
                      <i className="fas fa-spinner fa-spin"></i>
                    ) : (
                      <i className="fas fa-paper-plane"></i>
                    )}
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default NewMessageComponent;
