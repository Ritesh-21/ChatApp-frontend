import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useState, useRef } from 'react';
import Navbar from './Component/Navbar';
import MainPage from './Pages/MainPage';
import Signup from './Pages/Signup';
import Login from './Pages/Login';
import ChatArea from './Pages/ChatArea';
import VerifyEmail from './Pages/VerifyEmail'; // ✅ NEW: Import added

function App() {
  const [onlineUserCount, setOnlineUserCount] = useState(0);
  const sidebarToggleFnRef = useRef(null); // Use ref instead of state!

  // Toggle sidebar function
  const handleToggleSidebar = () => {
    if (sidebarToggleFnRef.current) {
      console.log('🎯 Navbar button clicked - toggling sidebar');
      sidebarToggleFnRef.current();
    }
  };

  // Callback to register toggle function from ChatArea
  const registerSidebarToggle = (toggleFn) => {
    console.log('📝 Registering toggle function:', !!toggleFn);
    sidebarToggleFnRef.current = toggleFn;
  };

  return (
    <Router>
      <div className="min-h-screen bg-gray-900">
        <Navbar 
          onlineUserCount={onlineUserCount}
          onToggleSidebar={handleToggleSidebar}
        />
        <Routes>
          <Route path="/" element={<MainPage />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/login" element={<Login />} />
          <Route path="/verify-email" element={<VerifyEmail />} /> {/* ✅ NEW: Route added */}
          <Route 
            path="/chatarea" 
            element={
              <ChatArea 
                onUserCountChange={setOnlineUserCount}
                onSidebarToggleReady={registerSidebarToggle}
              />
            } 
          />
        </Routes>
      </div>
    </Router>
  );
}

export default App;