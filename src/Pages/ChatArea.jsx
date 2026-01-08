import { useEffect, useState, useRef } from 'react';
import { authService } from '../Service/authServices';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { Send, Users, Search, Circle, MessageSquare, Clock, Smile, ArrowLeft } from 'lucide-react';

function ChatArea({ onUserCountChange, onSidebarToggleReady }) {
  const [messages, setMessages] = useState([]);
  const [messageInput, setMessageInput] = useState('');
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [currentUser] = useState(() => authService.getCurrentUser());
  const [selectedUser, setSelectedUser] = useState(null);
  const [stompClient, setStompClient] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [unreadMessages, setUnreadMessages] = useState({});
  const [showSidebar, setShowSidebar] = useState(false);
  const messagesEndRef = useRef(null);

  // Expose sidebar toggle to parent (Navbar)
  useEffect(() => {
    if (onSidebarToggleReady) {
      onSidebarToggleReady(() => {
        setShowSidebar(prev => !prev);
      });
    }
  }, [onSidebarToggleReady]);

  // Update parent with online user count
  useEffect(() => {
    if (onUserCountChange) {
      onUserCountChange(onlineUsers.length);
    }
  }, [onlineUsers.length, onUserCountChange]);

  // Common emojis
  const emojis = ['😀', '😂', '😍', '🥰', '😎', '🤔', '👍', '👏', '🎉', '❤️', '🔥', '✨', '💯', '🚀', '😊', '😭', '🙏', '💪', '🎊', '🌟'];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (selectedUser) {
      setUnreadMessages((prev) => ({
        ...prev,
        [selectedUser.username]: 0,
      }));
    }
  }, [selectedUser]);

  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  // Initialize WebSocket
  useEffect(() => {
    const user = currentUser;
    if (!user) return;

    let isActive = true;
    let client = null;

    const initialFetch = async () => {
      try {
        const users = await authService.getOnlineUsers();
        const userList = users.users || [];
        if (isActive) {
          setTimeout(() => setOnlineUsers(userList), 0);
        }
      } catch (error) {
        // Silently handle error
      }
    };

    initialFetch();

    // Use environment variable for WebSocket URL
    const WS_URL = import.meta.env.VITE_WS_URL || 'http://localhost:8080/ws';
    const socket = new SockJS(WS_URL);
    
    client = new Client({
      webSocketFactory: () => socket,
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
      onConnect: () => {
        if (!isActive) return;
        setTimeout(() => setIsConnected(true), 0);
        
        client.subscribe('/topic/public', (message) => {
          if (!isActive) return;
          const receivedMessage = JSON.parse(message.body);
          
          if (receivedMessage.type !== 'PRIVATE_MESSAGE') {
            setMessages((prev) => [...prev, receivedMessage]);
          }
          
          if (receivedMessage.type === 'JOIN' || receivedMessage.type === 'LEAVE') {
            initialFetch();
          }
        });

        if (user) {
          client.subscribe(`/user/${user.username}/queue/private`, (message) => {
            if (!isActive) return;
            const receivedMessage = JSON.parse(message.body);
            
            setMessages((prev) => {
              const isDuplicate = prev.some(
                (msg) => 
                  msg.id === receivedMessage.id ||
                  (msg.sender === receivedMessage.sender &&
                   msg.recipient === receivedMessage.recipient &&
                   msg.content === receivedMessage.content &&
                   msg.timestamp === receivedMessage.timestamp)
              );
              
              if (isDuplicate) {
                return prev;
              }
              
              return [...prev, receivedMessage];
            });
            
            if (receivedMessage.sender !== user.username) {
              setUnreadMessages((prev) => ({
                ...prev,
                [receivedMessage.sender]: (prev[receivedMessage.sender] || 0) + 1,
              }));
              
              if ('Notification' in window && Notification.permission === 'granted') {
                new Notification('New Private Message', {
                  body: `${receivedMessage.sender}: ${receivedMessage.content}`,
                  icon: '/favicon.ico',
                });
              }
            }
          });
        }

        if (user && isActive) {
          client.publish({
            destination: '/app/chat.addUser',
            body: JSON.stringify({
              sender: user.username,
              content: `${user.username} joined the chat`,
              type: 'JOIN',
            }),
          });
        }
      },
      onStompError: (frame) => {
        if (isActive) {
          setTimeout(() => setIsConnected(false), 0);
        }
      },
      onDisconnect: () => {
        if (isActive) {
          setTimeout(() => setIsConnected(false), 0);
        }
      }
    });

    client.activate();
    setTimeout(() => setStompClient(client), 0);

    return () => {
      isActive = false;
      
      if (client && client.connected) {
        try {
          if (user) {
            client.publish({
              destination: '/app/chat.sendMessage',
              body: JSON.stringify({
                sender: user.username,
                content: `${user.username} left the chat`,
                type: 'LEAVE',
              }),
            });
          }
        } catch (error) {
          // Silently handle error
        }
        
        try {
          client.deactivate();
        } catch (error) {
          // Silently handle error
        }
      }
    };
  }, [currentUser]);

  const sendMessage = (e) => {
    e.preventDefault();
    if (messageInput.trim() && stompClient && isConnected) {
      const chatMessage = {
        sender: currentUser.username,
        content: messageInput,
        type: selectedUser ? 'PRIVATE_MESSAGE' : 'CHAT',
        recipient: selectedUser?.username || null,
        timestamp: new Date().toISOString(),
      };

      const destination = selectedUser 
        ? '/app/chat.sendPrivateMessage'
        : '/app/chat.sendMessage';

      stompClient.publish({
        destination: destination,
        body: JSON.stringify(chatMessage),
      });

      setMessageInput('');
      setShowEmojiPicker(false);
    }
  };

  const addEmoji = (emoji) => {
    setMessageInput(prev => prev + emoji);
  };

  const getUserColor = (username) => {
    const colors = [
      '#ef4444', '#f59e0b', '#10b981', '#3b82f6', 
      '#8b5cf6', '#ec4899', '#14b8a6', '#f97316'
    ];
    let hash = 0;
    for (let i = 0; i < username.length; i++) {
      hash = username.charCodeAt(i) + ((hash << 5) - hash);
    }
    return colors[Math.abs(hash) % colors.length];
  };

  const getInitials = (username) => {
    return username.charAt(0).toUpperCase();
  };

  const formatTime = (timestamp) => {
    if (!timestamp) return '';
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };

  // Filter messages based on selected user
  const displayMessages = selectedUser
    ? messages.filter(
        (msg) =>
          msg.type === 'PRIVATE_MESSAGE' &&
          ((msg.sender === currentUser?.username && msg.recipient === selectedUser.username) ||
           (msg.sender === selectedUser.username && msg.recipient === currentUser?.username))
      )
    : messages.filter((msg) => msg.type !== 'PRIVATE_MESSAGE');

  // Filter users based on search
  const filteredUsers = onlineUsers.filter(user =>
    user.username.toLowerCase().includes(searchQuery.toLowerCase()) &&
    user.username !== currentUser?.username
  );

  return (
    <div className="h-screen pt-16 bg-gradient-to-br from-gray-900 via-slate-800 to-gray-900 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl"></div>
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl"></div>

      <div className="relative h-full max-w-7xl mx-auto p-2 sm:p-4 flex gap-2 sm:gap-4">
        {/* Backdrop for mobile sidebar */}
        {showSidebar && (
          <div 
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-30 md:hidden"
            onClick={() => setShowSidebar(false)}
          ></div>
        )}

        {/* Sidebar - Online Users */}
        <div 
          className={`
            fixed md:relative 
            top-0 left-0 
            w-80 
            h-full md:h-auto 
            bg-slate-800/50 
            backdrop-blur-xl 
            rounded-none md:rounded-3xl 
            border-r md:border 
            border-blue-500/30 
            shadow-2xl shadow-blue-500/10 
            flex flex-col 
            overflow-hidden 
            transition-transform duration-300 ease-in-out 
            z-40
            ${showSidebar ? 'translate-x-0' : '-translate-x-full'}
            md:translate-x-0
          `}
        >
          {/* Sidebar Header */}
          <div className="p-4 sm:p-6 border-b border-blue-500/20">
            <div className="flex items-center gap-2 mb-3 sm:mb-4">
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/30 flex-shrink-0">
                <Users className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
              </div>
              <h2 className="text-base sm:text-xl font-bold text-white">Online Users</h2>
              <span className="ml-auto bg-gradient-to-r from-blue-500/20 to-cyan-500/20 text-blue-400 px-2 sm:px-3 py-0.5 sm:py-1 rounded-full text-xs sm:text-sm font-semibold border border-blue-500/30 flex-shrink-0">
                {onlineUsers.length}
              </span>
            </div>
            
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500" />
              <input
                type="text"
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 sm:py-2.5 bg-slate-900/50 border border-blue-500/30 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-sm transition-all duration-200"
              />
            </div>
          </div>

          {/* Users List */}
          <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-2 scrollbar-thin scrollbar-thumb-blue-500/20 scrollbar-track-transparent">
            {filteredUsers.length > 0 ? (
              filteredUsers.map((user, index) => (
                <button
                  key={index}
                  onClick={() => {
                    setSelectedUser(selectedUser?.username === user.username ? null : user);
                    setShowSidebar(false);
                  }}
                  className={`w-full flex items-center gap-2 sm:gap-3 p-2 sm:p-3 rounded-xl transition-all duration-200 relative ${
                    selectedUser?.username === user.username
                      ? 'bg-gradient-to-r from-blue-500/20 to-cyan-500/20 border border-blue-500/50 shadow-lg shadow-blue-500/20'
                      : 'bg-slate-700/30 hover:bg-slate-700/50 border border-transparent hover:border-blue-500/20'
                  }`}
                >
                  <div className="relative flex-shrink-0">
                    <div
                      className="w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center text-white font-semibold shadow-lg transition-transform duration-200 hover:scale-110 text-sm sm:text-base"
                      style={{ backgroundColor: getUserColor(user.username) }}
                    >
                      {getInitials(user.username)}
                    </div>
                    <div className="absolute bottom-0 right-0 w-2.5 h-2.5 sm:w-3 sm:h-3 bg-green-400 rounded-full border-2 border-slate-800 animate-pulse"></div>
                    {unreadMessages[user.username] > 0 && (
                      <div className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-r from-red-500 to-pink-500 rounded-full flex items-center justify-center text-white text-xs font-bold shadow-lg shadow-red-500/50 animate-bounce">
                        {unreadMessages[user.username]}
                      </div>
                    )}
                  </div>
                  <div className="flex-1 text-left min-w-0">
                    <p className="text-white font-medium text-sm sm:text-base truncate">{user.username}</p>
                    <p className="text-gray-400 text-xs flex items-center gap-1">
                      <Circle className="w-2 h-2 fill-green-400 text-green-400 flex-shrink-0" />
                      <span className="truncate">Active now</span>
                    </p>
                  </div>
                </button>
              ))
            ) : (
              <div className="text-center text-gray-500 py-8">
                <Users className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No users found</p>
              </div>
            )}
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 bg-slate-800/50 backdrop-blur-xl rounded-3xl border border-blue-500/30 shadow-2xl shadow-blue-500/10 flex flex-col overflow-hidden">
          {/* Chat Header */}
          <div className="p-4 sm:p-6 border-b border-blue-500/20 bg-gradient-to-r from-slate-800/50 to-slate-800/30">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
                {selectedUser && (
                  <button
                    onClick={() => setSelectedUser(null)}
                    className="md:hidden w-8 h-8 bg-slate-700/50 rounded-lg flex items-center justify-center hover:bg-slate-600/50 transition-all duration-200 flex-shrink-0"
                  >
                    <ArrowLeft className="w-5 h-5 text-white" />
                  </button>
                )}
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/30 flex-shrink-0">
                  <MessageSquare className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                </div>
                <div className="min-w-0 flex-1">
                  <h2 className="text-lg sm:text-2xl font-bold text-white truncate">
                    {selectedUser ? `${selectedUser.username}` : 'Public Chat Room'}
                  </h2>
                  <p className="text-gray-400 text-xs sm:text-sm flex items-center gap-2">
                    <Circle className={`w-2 h-2 ${isConnected ? 'fill-green-400 text-green-400' : 'fill-red-400 text-red-400'} flex-shrink-0`} />
                    {isConnected ? (selectedUser ? 'Active now' : `${onlineUsers.length} users online`) : 'Connecting...'}
                  </p>
                </div>
              </div>
              {selectedUser && (
                <button
                  onClick={() => setSelectedUser(null)}
                  className="hidden md:flex items-center gap-2 px-4 py-2 bg-slate-700/50 text-white rounded-xl hover:bg-slate-600/50 transition-all duration-200 text-sm whitespace-nowrap border border-blue-500/20 hover:border-blue-500/40"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back
                </button>
              )}
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-3 sm:p-6 space-y-3 sm:space-y-4 scrollbar-thin scrollbar-thumb-blue-500/20 scrollbar-track-transparent">
            {displayMessages.length > 0 ? (
              displayMessages.map((msg, index) => {
                const isCurrentUser = msg.sender === currentUser?.username;
                const isSystemMessage = msg.type === 'JOIN' || msg.type === 'LEAVE';

                if (isSystemMessage) {
                  return (
                    <div key={index} className="flex justify-center animate-fade-in">
                      <div className="bg-slate-700/30 text-gray-400 px-4 py-2 rounded-full text-xs sm:text-sm border border-slate-600/30">
                        {msg.content}
                      </div>
                    </div>
                  );
                }

                return (
                  <div
                    key={index}
                    className={`flex ${isCurrentUser ? 'justify-end' : 'justify-start'} animate-fade-in`}
                  >
                    <div className={`flex gap-2 sm:gap-3 max-w-[85%] sm:max-w-md ${isCurrentUser ? 'flex-row-reverse' : 'flex-row'}`}>
                      <div
                        className="w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-white font-semibold flex-shrink-0 shadow-lg text-sm"
                        style={{ backgroundColor: getUserColor(msg.sender) }}
                      >
                        {getInitials(msg.sender)}
                      </div>

                      <div className="min-w-0">
                        <div className={`mb-1 text-xs ${isCurrentUser ? 'text-right' : 'text-left'} flex items-center gap-1 sm:gap-2 ${isCurrentUser ? 'justify-end' : 'justify-start'} flex-wrap`}>
                          <span className="text-gray-400 font-medium">{msg.sender}</span>
                          {msg.timestamp && (
                            <>
                              <span className="text-gray-600 hidden sm:inline">•</span>
                              <span className="text-gray-500 flex items-center gap-1 text-[10px] sm:text-xs">
                                <Clock className="w-3 h-3" />
                                {formatTime(msg.timestamp)}
                              </span>
                            </>
                          )}
                        </div>
                        <div
                          className={`px-3 py-2 sm:px-4 sm:py-3 rounded-2xl transition-all duration-200 ${
                            isCurrentUser
                              ? 'bg-gradient-to-r from-blue-500 to-cyan-600 text-white shadow-lg shadow-blue-500/30 rounded-tr-sm'
                              : 'bg-slate-700/50 text-white border border-blue-500/20 rounded-tl-sm backdrop-blur-sm'
                          }`}
                        >
                          <p className="break-words leading-relaxed text-sm sm:text-base">{msg.content}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="h-full flex items-center justify-center">
                <div className="text-center text-gray-500">
                  <MessageSquare className="w-16 h-16 mx-auto mb-4 opacity-30" />
                  <p className="text-lg font-medium mb-2">No messages yet</p>
                  <p className="text-sm">Start the conversation!</p>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Message Input */}
          <div className="p-3 sm:p-6 pb-8 border-t border-blue-500/20 bg-gradient-to-r from-slate-800/50 to-slate-800/30">
            <form onSubmit={sendMessage} className="flex gap-2 sm:gap-3 relative">
              <input
                type="text"
                value={messageInput}
                onChange={(e) => setMessageInput(e.target.value)}
                placeholder={selectedUser ? `Message ${selectedUser.username}...` : "Type your message..."}
                disabled={!isConnected}
                className="flex-1 px-4 sm:px-6 py-2 sm:py-3 bg-slate-900/50 border border-blue-500/30 rounded-full text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base"
              />
              
              <button
                type="button"
                onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                disabled={!isConnected}
                className="px-3 sm:px-4 py-2 sm:py-3 bg-slate-700/50 text-white rounded-full hover:bg-slate-600/50 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0"
              >
                <Smile className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>

              <button
                type="submit"
                disabled={!messageInput.trim() || !isConnected}
                className="px-4 sm:px-6 py-2 sm:py-3 bg-gradient-to-r from-blue-500 to-cyan-600 text-white rounded-full font-semibold shadow-lg shadow-blue-500/40 hover:shadow-xl hover:shadow-blue-500/50 transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center gap-2 flex-shrink-0"
              >
                <Send className="w-4 h-4 sm:w-5 sm:h-5" />
                <span className="hidden sm:inline text-sm">Send</span>
              </button>

              {showEmojiPicker && (
                <div className="absolute bottom-full right-0 mb-2 bg-slate-800/95 backdrop-blur-xl border border-blue-500/30 rounded-2xl p-3 sm:p-4 shadow-2xl shadow-blue-500/20 animate-fade-in max-w-[280px] sm:max-w-none z-10">
                  <div className="grid grid-cols-5 gap-1 sm:gap-2">
                    {emojis.map((emoji, index) => (
                      <button
                        key={index}
                        type="button"
                        onClick={() => addEmoji(emoji)}
                        className="text-xl sm:text-2xl hover:bg-slate-700/50 rounded-lg p-1 sm:p-2 transition-all duration-200 hover:scale-125"
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </form>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-fade-in {
          animation: fade-in 0.3s ease-out;
        }

        .scrollbar-thin::-webkit-scrollbar {
          width: 6px;
          height: 6px;
        }

        .scrollbar-thumb-blue-500/20::-webkit-scrollbar-thumb {
          background-color: rgba(59, 130, 246, 0.2);
          border-radius: 3px;
        }

        .scrollbar-thumb-blue-500/20::-webkit-scrollbar-thumb:hover {
          background-color: rgba(59, 130, 246, 0.3);
        }

        .scrollbar-track-transparent::-webkit-scrollbar-track {
          background-color: transparent;
        }
      `}</style>
    </div>
  );
}

export default ChatArea;
