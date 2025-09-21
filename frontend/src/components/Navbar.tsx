import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Shield, Menu, X, Activity, Search, Database, Zap } from 'lucide-react';

const Navbar: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();

  const navItems = [
    { path: '/', label: 'Dashboard', icon: Activity },
    { path: '/scanner', label: 'Scanner', icon: Shield },
    { path: '/results', label: 'Results', icon: Database },
    { path: '/threat-intel', label: 'Threat Intel', icon: Search },
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="bg-dark-800/80 backdrop-blur-lg border-b border-cyber-400/20 sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-3 group">
            <div className="relative">
              <Shield className="h-8 w-8 text-cyber-400 group-hover:text-cyber-300 transition-colors" />
              <div className="absolute inset-0 bg-cyber-400/20 rounded-full blur-lg group-hover:bg-cyber-300/30 transition-all"></div>
            </div>
            <div className="hidden sm:block">
              <h1 className="text-xl font-bold text-white">
                File Scanner
              </h1>
              <p className="text-xs text-cyber-400">Threat Analysis Platform</p>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all duration-300 ${
                    isActive(item.path)
                      ? 'bg-cyber-500/20 text-cyber-300 border border-cyber-400/30'
                      : 'text-gray-300 hover:text-cyber-400 hover:bg-cyber-500/10'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span className="font-medium">{item.label}</span>
                </Link>
              );
            })}
          </div>

          {/* Status Indicator */}
          <div className="hidden lg:flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className="relative">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <div className="absolute inset-0 w-2 h-2 bg-green-400 rounded-full animate-ping"></div>
              </div>
              <span className="text-sm text-gray-400">System Online</span>
            </div>
            
            <div className="flex items-center space-x-2 text-cyber-400">
              <Zap className="h-4 w-4" />
              <span className="text-sm font-mono">v2.1.0</span>
            </div>
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden p-2 rounded-lg text-gray-400 hover:text-cyber-400 hover:bg-cyber-500/10 transition-all"
          >
            {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isOpen && (
          <div className="md:hidden py-4 border-t border-cyber-400/20">
            <div className="space-y-2">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setIsOpen(false)}
                    className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-300 ${
                      isActive(item.path)
                        ? 'bg-cyber-500/20 text-cyber-300 border border-cyber-400/30'
                        : 'text-gray-300 hover:text-cyber-400 hover:bg-cyber-500/10'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                    <span className="font-medium">{item.label}</span>
                  </Link>
                );
              })}
            </div>
            
            {/* Mobile Status */}
            <div className="mt-4 pt-4 border-t border-cyber-400/20">
              <div className="flex items-center justify-between px-4">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                  <span className="text-sm text-gray-400">System Online</span>
                </div>
                <div className="flex items-center space-x-2 text-cyber-400">
                  <Zap className="h-4 w-4" />
                  <span className="text-sm font-mono">v2.1.0</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;