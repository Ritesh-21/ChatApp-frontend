import { useNavigate } from "react-router-dom";
import { MessageCircle, Users, Zap, Shield, ArrowRight, Sparkles } from 'lucide-react';

const MainPage = () => {
  const navigate = useNavigate();

  const handleGettingStarted = () => {
    navigate('/signup');
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-slate-800 to-gray-900 overflow-hidden relative">
      {/* Animated blue blobs */}
      <div className="absolute top-20 left-10 w-72 h-72 bg-blue-500/20 rounded-full blur-3xl animate-pulse"></div>
      <div className="absolute bottom-20 right-10 w-96 h-96 bg-blue-400/15 rounded-full blur-3xl animate-pulse" style={{animationDelay: '1s'}}></div>
      <div className="relative min-h-screen flex flex-col items-center justify-center px-4 py-20 pt-40">
        {/* Hero Section */}
        <div className="text-center mb-16 animate-fade-in">
          {/* Icon */}
          <div className="inline-block mb-6 animate-bounce-slow">
            <div className="w-20 h-20 bg-slate-800/50 backdrop-blur-lg rounded-3xl flex items-center justify-center border border-blue-500/30 shadow-2xl shadow-blue-500/20 transform hover:scale-110 transition-all duration-300">
              <MessageCircle className="w-10 h-10 text-blue-400" strokeWidth={2} />
            </div>
          </div>
          
          {/* Title */}
          <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 drop-shadow-lg leading-tight px-4">
            Welcome to the{' '}
            <span className="bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent inline-flex items-center gap-2">
              Real-time Chat 
              <Sparkles className="w-10 h-10 md:w-12 md:h-12 text-blue-400 inline animate-pulse" />
            </span>
            {' '}Application
          </h1>
          
          <p className="text-xl md:text-2xl text-gray-300 mb-12 max-w-3xl mx-auto leading-relaxed px-4">
            Connect instantly with friends and family. Experience real-time messaging made simple, secure, and beautiful.
          </p>
          
          {/* CTA Button */}
          <div className="flex justify-center items-center px-4">
            <button
              className="group relative px-8 py-4 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-full font-semibold text-lg shadow-2xl shadow-blue-500/40 hover:shadow-blue-500/60 transition-all duration-300 transform hover:scale-105 hover:-translate-y-1 flex items-center gap-2"
              onClick={handleGettingStarted}
            >
              <span className="relative z-10">Getting Started</span>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform duration-300" />
            </button>
          </div>
        </div>

        {/* Features Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl w-full mt-20 px-4">
          {/* Feature Card 1 - Blue */}
          <div className="group bg-slate-800/50 backdrop-blur-lg rounded-3xl p-8 border border-blue-500/30 shadow-xl shadow-blue-500/10 hover:shadow-2xl hover:shadow-blue-500/20 transition-all duration-300 hover:-translate-y-2 hover:bg-slate-700/50 hover:border-blue-400/50">
            <div className="w-14 h-14 bg-gradient-to-br from-blue-400 to-blue-600 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 shadow-lg shadow-blue-500/30">
              <Zap className="w-7 h-7 text-white" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-3">Lightning Fast</h3>
            <p className="text-gray-300 leading-relaxed">
              Real-time messaging with zero delay. Experience instant communication like never before.
            </p>
          </div>

          {/* Feature Card 2 - Cyan */}
          <div className="group bg-slate-800/50 backdrop-blur-lg rounded-3xl p-8 border border-blue-500/30 shadow-xl shadow-blue-500/10 hover:shadow-2xl hover:shadow-cyan-500/20 transition-all duration-300 hover:-translate-y-2 hover:bg-slate-700/50 hover:border-cyan-400/50">
            <div className="w-14 h-14 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 shadow-lg shadow-cyan-500/30">
              <Shield className="w-7 h-7 text-white" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-3">Secure & Private</h3>
            <p className="text-gray-300 leading-relaxed">
              Your conversations are encrypted and protected. Chat with complete confidence and peace of mind.
            </p>
          </div>

          {/* Feature Card 3 - Sky Blue */}
          <div className="group bg-slate-800/50 backdrop-blur-lg rounded-3xl p-8 border border-blue-500/30 shadow-xl shadow-blue-500/10 hover:shadow-2xl hover:shadow-sky-500/20 transition-all duration-300 hover:-translate-y-2 hover:bg-slate-700/50 hover:border-sky-400/50">
            <div className="w-14 h-14 bg-gradient-to-br from-sky-400 to-blue-600 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 shadow-lg shadow-sky-500/30">
              <Users className="w-7 h-7 text-white" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-3">Connect Easily</h3>
            <p className="text-gray-300 leading-relaxed">
              Find friends, create groups, and stay connected wherever you are in the world.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-20 text-center text-gray-500 px-4">
          <p className="text-sm"> © 2026 Real-time Chat Application. Made with ❤️ and &lt;/&gt; by Ritesh Rajput</p>
        </div>
      </div>

      <style>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes bounce-slow {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-10px);
          }
        }

        .animate-fade-in {
          animation: fade-in 1s ease-out;
        }

        .animate-bounce-slow {
          animation: bounce-slow 3s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}

export default MainPage;
