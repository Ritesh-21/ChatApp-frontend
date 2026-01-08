import { Link, useNavigate, useLocation } from "react-router-dom";
import { authService } from "../Service/authServices";
import { MessageCircle, Users, LogOut, ArrowLeft } from 'lucide-react';
import { useState } from 'react';

const Navbar = ({ onlineUserCount = 0, onToggleSidebar }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const isAuthenticated = authService.isAuthenticated();
  const currentUser = authService.getCurrentUser();
  const [showProfileModal, setShowProfileModal] = useState(false);

  const handleLogout = async () => {
    try {
      await authService.logout();
      navigate('/login');
    } catch (error) {
      console.error('Logout failed', error);
      localStorage.clear();
      navigate('/login');
    }
  };

  const getUserColor = (username) => {
    if (!username) return '#6366f1';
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
    if (!username) return '?';
    return username.charAt(0).toUpperCase();
  };

  const isOnChatArea = location.pathname === '/chatarea';

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-50 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 border-b border-blue-500/20 shadow-xl shadow-blue-500/10 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Left Side - Logo/Brand or Back Button */}
            <div className="flex items-center gap-3">
              {isOnChatArea ? (
                <button
                  onClick={() => navigate('/')}
                  className="flex items-center gap-2 text-white hover:text-blue-400 transition-colors duration-200 group"
                >
                  <div className="w-9 h-9 sm:w-10 sm:h-10 bg-gradient-to-br from-blue-500/20 to-cyan-500/20 rounded-xl flex items-center justify-center border border-blue-500/30 group-hover:border-blue-500/50 transition-all duration-200">
                    <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
                  </div>
                  <span className="font-medium text-sm sm:text-base hidden sm:inline">Back to Home</span>
                </button>
              ) : (
                <Link to="/" className="flex items-center gap-2 group">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/30 group-hover:scale-110 transition-transform duration-200">
                    <MessageCircle className="w-6 h-6 text-white" />
                  </div>
                  <span className="text-lg sm:text-xl font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent hidden sm:inline">
                    Chat Application
                  </span>
                </Link>
              )}
            </div>

            {/* Right Side - Nav Menu */}
            <div className="flex items-center gap-2 sm:gap-3">
              {isAuthenticated ? (
                <>
                  {/* Chat Room Link - Show when NOT on chat area */}
                  {!isOnChatArea && (
                    <Link
                      to="/chatarea"
                      className="flex items-center gap-2 px-3 py-2 sm:px-4 sm:py-2 bg-slate-700/50 text-white rounded-xl hover:bg-slate-600/50 border border-blue-500/20 hover:border-blue-500/40 transition-all duration-200"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span className="text-sm font-medium :inline">Chat Room</span>
                    </Link>
                  )}

                  {/* Online Users Button - Show ONLY on mobile when on chat area */}
                  {isOnChatArea && onToggleSidebar && (
                    <button
                      onClick={onToggleSidebar}
                      className="md:hidden flex items-center gap-2 px-3 py-2 bg-slate-700/50 text-white rounded-xl hover:bg-slate-600/50 border border-blue-500/20 hover:border-blue-500/40 transition-all duration-200 relative group"
                    >
                      <Users className="w-4 h-4 text-blue-400" />
                      <span className="text-sm font-medium">Online</span>
                      <span className="ml-1 bg-gradient-to-r from-blue-500/30 to-cyan-500/30 text-blue-300 px-2 py-0.5 rounded-full text-xs font-semibold border border-blue-500/40">
                        {onlineUserCount}
                      </span>
                    </button>
                  )}

                  {/* Profile Icon */}
                  <button
                    onClick={() => setShowProfileModal(true)}
                    className="relative group"
                  >
                    <div
                      className="w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-white font-semibold shadow-lg transition-transform duration-200 group-hover:scale-110 border-2 border-transparent group-hover:border-blue-500/50 text-sm sm:text-base"
                      style={{ backgroundColor: getUserColor(currentUser?.username) }}
                    >
                      {getInitials(currentUser?.username)}
                    </div>
                    <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-400 rounded-full border-2 border-slate-900 animate-pulse"></div>
                  </button>

                  {/* Logout Button */}
                  <button
                    onClick={handleLogout}
                    className="px-3 sm:px-4 py-2 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-xl font-semibold shadow-lg shadow-red-500/40 hover:shadow-xl hover:shadow-red-500/50 transition-all duration-300 transform hover:scale-105 flex items-center gap-2"
                  >
                    <LogOut className="w-4 h-4" />
                    <span className="hidden sm:inline text-sm">Logout</span>
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="px-4 py-2 text-white hover:text-blue-400 transition-colors duration-200 font-medium text-sm"
                  >
                    Login
                  </Link>
                  <Link
                    to="/signup"
                    className="px-4 py-2 bg-gradient-to-r from-blue-500 to-cyan-600 text-white rounded-xl font-semibold shadow-lg shadow-blue-500/40 hover:shadow-xl hover:shadow-blue-500/50 transition-all duration-300 transform hover:scale-105 text-sm"
                  >
                    Sign Up
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Profile Modal */}
      {showProfileModal && (
        <div 
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[100] flex items-center justify-center p-4"
          onClick={() => setShowProfileModal(false)}
        >
          <div 
            className="bg-slate-800/95 backdrop-blur-xl border border-blue-500/30 rounded-3xl p-6 max-w-sm w-full shadow-2xl shadow-blue-500/20 animate-fade-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-bold text-white">Profile</h3>
              <button 
                onClick={() => setShowProfileModal(false)}
                className="text-gray-400 hover:text-white transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            {/* Avatar */}
            <div className="flex flex-col items-center mb-6">
              <div
                className="w-24 h-24 rounded-full flex items-center justify-center text-white text-3xl font-bold shadow-xl mb-4"
                style={{ backgroundColor: getUserColor(currentUser?.username) }}
              >
                {getInitials(currentUser?.username)}
              </div>
              <div className="flex items-center gap-2 bg-green-500/20 px-3 py-1 rounded-full">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span className="text-green-400 text-sm font-medium">Online</span>
              </div>
            </div>

            {/* User Info */}
            <div className="space-y-4">
              <div className="bg-slate-700/50 rounded-xl p-4">
                <label className="text-gray-400 text-sm">Username</label>
                <p className="text-white font-medium text-lg">{currentUser?.username}</p>
              </div>
              <div className="bg-slate-700/50 rounded-xl p-4">
                <label className="text-gray-400 text-sm">Email</label>
                <p className="text-white font-medium break-all">{currentUser?.email}</p>
              </div>
            </div>

            {/* Close Button */}
            <button
              onClick={() => setShowProfileModal(false)}
              className="w-full mt-6 px-4 py-3 bg-gradient-to-r from-blue-500 to-cyan-600 text-white rounded-xl font-semibold hover:shadow-lg hover:shadow-blue-500/50 transition-all duration-200"
            >
              Close
            </button>
          </div>
        </div>
      )}

      <style>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: scale(0.95);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }

        .animate-fade-in {
          animation: fade-in 0.2s ease-out;
        }
      `}</style>
    </>
  );
};

export default Navbar;
