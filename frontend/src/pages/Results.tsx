import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Search,
  Filter,
  Download,
  Eye,
  AlertTriangle,
  CheckCircle,
  Clock,
  FileText,
  Calendar,
  Hash,
  RefreshCw
} from 'lucide-react';
import { toast } from 'react-toastify';

import { scanService } from '../services/api';
import { ScanResult } from '../types';

const Results: React.FC = () => {
  const [scans, setScans] = useState<ScanResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchScans();
  }, [currentPage, statusFilter]);

  const fetchScans = async () => {
    setLoading(true);
    try {
      const response = await scanService.getAllScans(
        currentPage,
        20,
        statusFilter === 'all' ? undefined : statusFilter
      );
      setScans(response.scans);
      setTotalPages(response.totalPages);
    } catch (error) {
      console.error('Failed to fetch scans:', error);
      toast.error('Failed to load scan results');
    } finally {
      setLoading(false);
    }
  };

  const filteredScans = scans.filter(scan =>
    scan.filename.toLowerCase().includes(searchQuery.toLowerCase()) ||
    scan.sha256.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getStatusIcon = (scan: ScanResult) => {
    if (scan.status === 'scanning') return <Clock className="h-4 w-4 text-blue-400 animate-spin" />;
    if (scan.scanResult === 'clean') return <CheckCircle className="h-4 w-4 text-green-400" />;
    if (scan.scanResult === 'infected') return <AlertTriangle className="h-4 w-4 text-red-400" />;
    if (scan.scanResult === 'suspicious') return <AlertTriangle className="h-4 w-4 text-yellow-400" />;
    return <Clock className="h-4 w-4 text-gray-400" />;
  };

  const getStatusColor = (scan: ScanResult) => {
    if (scan.status === 'scanning') return 'status-scanning';
    if (scan.scanResult === 'clean') return 'status-safe';
    if (scan.scanResult === 'infected') return 'status-danger';
    if (scan.scanResult === 'suspicious') return 'status-warning';
    return 'border-gray-600';
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyber-400 mx-auto"></div>
          <p className="mt-4 text-gray-400">Loading scan results...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <h1 className="text-4xl font-bold text-white mb-4">
          Scan Results
        </h1>
        <p className="text-gray-400 text-lg">
          Browse and analyze your file security scan history
        </p>
      </motion.div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="cyber-border p-6"
      >
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by filename or hash..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="cyber-input pl-10 w-full"
            />
          </div>

          {/* Status Filter */}
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="cyber-input pl-10 pr-8 appearance-none"
            >
              <option value="all">All Status</option>
              <option value="completed">Completed</option>
              <option value="scanning">Scanning</option>
              <option value="pending">Pending</option>
              <option value="error">Error</option>
            </select>
          </div>

          {/* Refresh */}
          <button
            onClick={fetchScans}
            className="cyber-button flex items-center space-x-2 px-4 py-2"
          >
            <RefreshCw className="h-4 w-4" />
            <span>Refresh</span>
          </button>
        </div>
      </motion.div>

      {/* Results Grid */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="space-y-4"
      >
        {filteredScans.map((scan) => (
          <div
            key={scan.id}
            className={`cyber-border p-6 card-hover ${getStatusColor(scan)}`}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-start space-x-4 flex-1">
                <div className="mt-1">
                  {getStatusIcon(scan)}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-3 mb-2">
                    <h3 className="text-lg font-semibold text-white truncate">
                      {scan.filename}
                    </h3>
                    <span
                      className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                        scan.scanResult === 'clean'
                          ? 'bg-green-400/20 text-green-400'
                          : scan.scanResult === 'infected'
                          ? 'bg-red-400/20 text-red-400'
                          : scan.scanResult === 'suspicious'
                          ? 'bg-yellow-400/20 text-yellow-400'
                          : 'bg-blue-400/20 text-blue-400'
                      }`}
                    >
                      {scan.scanResult || scan.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm text-gray-400">
                    <div className="flex items-center space-x-2">
                      <FileText className="h-4 w-4" />
                      <span>Size: {formatFileSize(scan.fileSize)}</span>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <Calendar className="h-4 w-4" />
                      <span>{formatDate(scan.uploadedAt)}</span>
                    </div>

                    {scan.threatLevel && (
                      <div className="flex items-center space-x-2">
                        <AlertTriangle className="h-4 w-4" />
                        <span className={`capitalize ${
                          scan.threatLevel === 'critical' ? 'text-red-400' :
                          scan.threatLevel === 'high' ? 'text-orange-400' :
                          scan.threatLevel === 'medium' ? 'text-yellow-400' :
                          'text-green-400'
                        }`}>
                          {scan.threatLevel} risk
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="mt-3 space-y-2">
                    <div className="flex items-center space-x-2">
                      <Hash className="h-4 w-4 text-gray-400" />
                      <span className="text-sm text-gray-400 font-mono">
                        SHA256: {scan.sha256}
                      </span>
                    </div>

                    {scan.virusTotalResult && (
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm p-3 bg-dark-800/50 rounded border border-cyber-400/20">
                        <div>
                          <span className="text-gray-400">Malicious:</span>
                          <span className="ml-2 text-red-400 font-medium">
                            {scan.virusTotalResult.malicious}
                          </span>
                        </div>
                        <div>
                          <span className="text-gray-400">Suspicious:</span>
                          <span className="ml-2 text-yellow-400 font-medium">
                            {scan.virusTotalResult.suspicious}
                          </span>
                        </div>
                        <div>
                          <span className="text-gray-400">Clean:</span>
                          <span className="ml-2 text-green-400 font-medium">
                            {scan.virusTotalResult.harmless}
                          </span>
                        </div>
                        <div>
                          <span className="text-gray-400">Total:</span>
                          <span className="ml-2 text-gray-400 font-medium">
                            {scan.virusTotalResult.total}
                          </span>
                        </div>
                      </div>
                    )}

                    {scan.scanDetails?.threatsFound && scan.scanDetails.threatsFound.length > 0 && (
                      <div className="p-3 bg-red-500/10 border border-red-500/30 rounded">
                        <p className="text-sm font-medium text-red-400 mb-1">Threats Detected:</p>
                        <ul className="text-sm text-red-300 space-y-1">
                          {scan.scanDetails.threatsFound.map((threat, idx) => (
                            <li key={idx} className="flex items-center space-x-2">
                              <div className="w-1 h-1 bg-red-400 rounded-full"></div>
                              <span>{threat}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-2 ml-4">
                <button
                  className="p-2 text-gray-400 hover:text-cyber-400 transition-colors"
                  title="View Details"
                >
                  <Eye className="h-4 w-4" />
                </button>
                <button
                  className="p-2 text-gray-400 hover:text-cyber-400 transition-colors"
                  title="Download Report"
                >
                  <Download className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}

        {filteredScans.length === 0 && (
          <div className="text-center py-12">
            <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-400 mb-2">No scan results found</h3>
            <p className="text-gray-500">
              {searchQuery
                ? 'Try adjusting your search criteria'
                : 'Upload files to start scanning for threats'}
            </p>
          </div>
        )}
      </motion.div>

      {/* Pagination */}
      {totalPages > 1 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="flex justify-center space-x-2"
        >
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
            <button
              key={page}
              onClick={() => setCurrentPage(page)}
              className={`px-4 py-2 rounded-lg transition-all ${
                currentPage === page
                  ? 'bg-cyber-500 text-white'
                  : 'bg-dark-700 text-gray-400 hover:bg-cyber-500/20 hover:text-cyber-400'
              }`}
            >
              {page}
            </button>
          ))}
        </motion.div>
      )}
    </div>
  );
};

export default Results;