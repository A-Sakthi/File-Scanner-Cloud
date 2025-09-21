import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Components
import Navbar from './components/Navbar';
import Footer from './components/Footer';

// Pages
import Dashboard from './pages/Dashboard';
import Scanner from './pages/Scanner';
import Results from './pages/Results';
import ThreatIntel from './pages/ThreatIntel';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-dark-900 text-gray-100">
        {/* Background Effect */}
        <div className="fixed inset-0 bg-gradient-to-br from-dark-900 via-dark-800 to-dark-900">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_25%,rgba(14,165,233,0.1),transparent)] opacity-20"></div>
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_75%_75%,rgba(168,85,247,0.1),transparent)] opacity-20"></div>
        </div>
        
        {/* Main Content */}
        <div className="relative z-10">
          <Navbar />
          
          <main className="container mx-auto px-4 py-8 min-h-[calc(100vh-200px)]">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/scanner" element={<Scanner />} />
              <Route path="/results" element={<Results />} />
              <Route path="/threat-intel" element={<ThreatIntel />} />
            </Routes>
          </main>
          
          <Footer />
        </div>

        {/* Toast Notifications */}
        <ToastContainer
          position="top-right"
          autoClose={5000}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="dark"
          toastClassName="bg-dark-800 border border-cyber-400/30"
        />
      </div>
    </Router>
  );
}

export default App;