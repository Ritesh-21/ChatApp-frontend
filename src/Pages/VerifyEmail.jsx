import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle, XCircle, Loader } from 'lucide-react';
import axios from 'axios';

function VerifyEmail() {
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState('loading'); // loading, success, error
  const [message, setMessage] = useState('');
  const navigate = useNavigate();
  const token = searchParams.get('token');

  useEffect(() => {
    const verifyEmail = async () => {
      if (!token) {
        setStatus('error');
        setMessage('Invalid verification link');
        return;
      }

      try {
        // ✅ CHANGED: Use environment variable instead of hardcoded localhost
        const apiUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';
        const response = await axios.get(`${apiUrl}/auth/verify?token=${token}`);
        setStatus('success');
        setMessage(response.data || 'Email verified successfully!');
        
        // Redirect to login after 3 seconds
        setTimeout(() => {
          navigate('/login');
        }, 3000);
      } catch (error) {
        setStatus('error');
        setMessage(error.response?.data || 'Verification failed. Please try again.');
      }
    };

    verifyEmail();
  }, [token, navigate]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-slate-800 to-gray-900 flex items-center justify-center px-4">
      {/* Background decoration */}
      <div className="absolute top-20 left-10 w-72 h-72 bg-blue-500/20 rounded-full blur-3xl animate-pulse"></div>
      <div className="absolute bottom-20 right-10 w-96 h-96 bg-blue-400/15 rounded-full blur-3xl animate-pulse" style={{animationDelay: '1s'}}></div>

      {/* Verification Card */}
      <div className="relative bg-slate-800/50 backdrop-blur-xl rounded-3xl p-12 border border-blue-500/30 shadow-2xl shadow-blue-500/20 text-center max-w-md w-full z-10">
        {/* Loading State */}
        {status === 'loading' && (
          <>
            <div className="inline-block p-4 bg-slate-700/50 rounded-full mb-6">
              <Loader className="w-12 h-12 text-blue-400 animate-spin" />
            </div>
            <h2 className="text-3xl font-bold text-white mb-4">Verifying Email...</h2>
            <p className="text-gray-400">Please wait while we verify your email address</p>
          </>
        )}

        {/* Success State */}
        {status === 'success' && (
          <>
            <div className="inline-block p-4 bg-gradient-to-br from-green-500 to-green-600 rounded-full mb-6 shadow-lg shadow-green-500/30 animate-bounce-slow">
              <CheckCircle className="w-12 h-12 text-white" />
            </div>
            <h2 className="text-3xl font-bold text-white mb-4">Email Verified!</h2>
            <p className="text-gray-300 mb-2">{message}</p>
            <p className="text-gray-400 text-sm">Redirecting to login page...</p>
            <button
              onClick={() => navigate('/login')}
              className="mt-6 px-6 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-full font-semibold shadow-lg shadow-blue-500/40 hover:shadow-xl hover:shadow-blue-500/50 transition-all duration-300 transform hover:scale-105"
            >
              Go to Login
            </button>
          </>
        )}

        {/* Error State */}
        {status === 'error' && (
          <>
            <div className="inline-block p-4 bg-red-500/20 rounded-full mb-6 border border-red-500/50">
              <XCircle className="w-12 h-12 text-red-400" />
            </div>
            <h2 className="text-3xl font-bold text-white mb-4">Verification Failed</h2>
            <p className="text-gray-300 mb-6">{message}</p>
            <div className="flex gap-4 justify-center">
              <button
                onClick={() => navigate('/signup')}
                className="px-6 py-2 bg-slate-700/50 text-white rounded-full font-semibold border border-blue-500/30 hover:bg-slate-600/50 transition-all duration-300"
              >
                Sign Up Again
              </button>
              <button
                onClick={() => navigate('/login')}
                className="px-6 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-full font-semibold shadow-lg shadow-blue-500/40 hover:shadow-xl hover:shadow-blue-500/50 transition-all duration-300 transform hover:scale-105"
              >
                Go to Login
              </button>
            </div>
          </>
        )}
      </div>

      <style>{`
        @keyframes bounce-slow {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-10px);
          }
        }

        .animate-bounce-slow {
          animation: bounce-slow 2s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}

export default VerifyEmail;