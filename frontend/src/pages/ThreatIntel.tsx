import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Hash, Globe, AlertTriangle, CheckCircle, Info, Zap } from 'lucide-react';
import { toast } from 'react-toastify';

import { scanService } from '../services/api';
import { ThreatIntelligence } from '../types';

const ThreatIntel: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchType, setSearchType] = useState<'hash' | 'url'>('hash');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ThreatIntelligence | null>(null);

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      toast.error('Please enter a hash or URL to search');
      return;
    }

    setLoading(true);
    try {
      const threatData = await scanService.getThreatIntelligence(searchQuery);
      setResult(threatData);
    } catch (error) {
      console.error('Threat intelligence search failed:', error);
      toast.error('Failed to fetch threat intelligence data');
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  const getReputationColor = (reputation: string) => {
    switch (reputation) {
      case 'clean':
        return 'text-green-400 bg-green-400/20 border-green-400/30';
      case 'malicious':
        return 'text-red-400 bg-red-400/20 border-red-400/30';
      case 'suspicious':
        return 'text-yellow-400 bg-yellow-400/20 border-yellow-400/30';
      default:
        return 'text-gray-400 bg-gray-400/20 border-gray-400/30';
    }
  };

  const getReputationIcon = (reputation: string) => {
    switch (reputation) {
      case 'clean':
        return <CheckCircle className="h-5 w-5 text-green-400" />;
      case 'malicious':
        return <AlertTriangle className="h-5 w-5 text-red-400" />;
      case 'suspicious':
        return <AlertTriangle className="h-5 w-5 text-yellow-400" />;
      default:
        return <Info className="h-5 w-5 text-gray-400" />;
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <h1 className="text-4xl font-bold text-white mb-4">
          Threat Intelligence
        </h1>
        <p className="text-gray-400 text-lg">
          Search and analyze file hashes and URLs for threat indicators
        </p>
      </motion.div>

      {/* Search Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="cyber-border p-6"
      >
        <div className="space-y-4">
          {/* Search Type Toggle */}
          <div className="flex space-x-4">
            <button
              onClick={() => setSearchType('hash')}
              className={`px-4 py-2 rounded-lg transition-all ${
                searchType === 'hash'
                  ? 'bg-cyber-500 text-white'
                  : 'bg-dark-700 text-gray-400 hover:bg-cyber-500/20'
              }`}
            >
              <Hash className="h-4 w-4 inline mr-2" />
              File Hash
            </button>
            <button
              onClick={() => setSearchType('url')}
              className={`px-4 py-2 rounded-lg transition-all ${
                searchType === 'url'
                  ? 'bg-cyber-500 text-white'
                  : 'bg-dark-700 text-gray-400 hover:bg-cyber-500/20'
              }`}
            >
              <Globe className="h-4 w-4 inline mr-2" />
              URL/Domain
            </button>
          </div>

          {/* Search Input */}
          <div className="flex space-x-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder={
                  searchType === 'hash'
                    ? 'Enter SHA256, SHA1, or MD5 hash...'
                    : 'Enter URL or domain...'
                }
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                className="cyber-input pl-10 w-full"
              />
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleSearch}
              disabled={loading}
              className="cyber-button flex items-center space-x-2 px-6"
            >
              {loading ? (
                <>
                  <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>
                  <span>Searching...</span>
                </>
              ) : (
                <>
                  <Search className="h-4 w-4" />
                  <span>Search</span>
                </>
              )}
            </motion.button>
          </div>

          {/* Search Examples */}
          <div className="text-sm text-gray-500">
            <p>
              Examples:{' '}
              {searchType === 'hash' ? (
                <span className="font-mono">
                  d41d8cd98f00b204e9800998ecf8427e (MD5) • 
                  da39a3ee5e6b4b0d3255bfef95601890afd80709 (SHA1)
                </span>
              ) : (
                <span>
                  malware.com • http://suspicious-site.net • 192.168.1.1
                </span>
              )}
            </p>
          </div>
        </div>
      </motion.div>

      {/* Results Section */}
      {result && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="space-y-6"
        >
          {/* Overall Reputation */}
          <div className="cyber-border p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-white">Threat Assessment</h3>
              <Zap className="h-5 w-5 text-cyber-400" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Reputation Badge */}
              <div className="text-center">
                <div className={`inline-flex items-center space-x-2 px-4 py-3 rounded-lg border ${getReputationColor(result.reputation)}`}>
                  {getReputationIcon(result.reputation)}
                  <span className="font-semibold capitalize">{result.reputation}</span>
                </div>
                <p className="text-sm text-gray-400 mt-2">Overall Reputation</p>
              </div>

              {/* Confidence Score */}
              <div className="text-center">
                <div className="text-3xl font-bold text-cyber-400 mb-1">
                  {result.confidence}%
                </div>
                <div className="w-full bg-dark-700 rounded-full h-2 mb-2">
                  <div 
                    className="bg-cyber-400 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${result.confidence}%` }}
                  ></div>
                </div>
                <p className="text-sm text-gray-400">Confidence Level</p>
              </div>

              {/* Sources Count */}
              <div className="text-center">
                <div className="text-3xl font-bold text-white mb-1">
                  {result.sources.length}
                </div>
                <p className="text-sm text-gray-400">Intelligence Sources</p>
              </div>
            </div>
          </div>

          {/* Threat Details */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Sources */}
            <div className="cyber-border p-6">
              <h4 className="text-lg font-semibold text-white mb-4">Intelligence Sources</h4>
              <div className="space-y-2">
                {result.sources.map((source, index) => (
                  <div key={index} className="flex items-center space-x-2 p-2 bg-dark-700/50 rounded">
                    <div className="w-2 h-2 bg-cyber-400 rounded-full"></div>
                    <span className="text-gray-300">{source}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Threat Types */}
            <div className="cyber-border p-6">
              <h4 className="text-lg font-semibold text-white mb-4">Threat Categories</h4>
              {result.threatTypes.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {result.threatTypes.map((type, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-red-500/20 text-red-400 border border-red-500/30 rounded-full text-sm"
                    >
                      {type}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-gray-400">No specific threat categories identified</p>
              )}
            </div>
          </div>

          {/* Additional Information */}
          <div className="cyber-border p-6">
            <h4 className="text-lg font-semibold text-white mb-4">Additional Information</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-400">Last Seen:</span>
                <span className="ml-2 text-white">{new Date(result.lastSeen).toLocaleString()}</span>
              </div>
              <div>
                <span className="text-gray-400">Query Hash:</span>
                <span className="ml-2 text-white font-mono break-all">{searchQuery}</span>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Information Panel */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="cyber-border p-6 bg-gradient-to-r from-blue-500/10 to-purple-500/10"
      >
        <div className="flex items-start space-x-3">
          <Info className="h-6 w-6 text-cyber-400 mt-1" />
          <div>
            <h3 className="text-lg font-semibold text-white mb-2">About Threat Intelligence</h3>
            <ul className="text-sm text-gray-400 space-y-1">
              <li>• Intelligence data aggregated from multiple security vendors and feeds</li>
              <li>• Hash lookups check file reputation across global threat databases</li>
              <li>• URL analysis includes domain reputation and malware hosting history</li>
              <li>• Confidence scores indicate reliability of threat assessment</li>
              <li>• Data is continuously updated from threat intelligence partnerships</li>
            </ul>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default ThreatIntel;