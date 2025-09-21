import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Shield,
  AlertTriangle,
  CheckCircle,
  Clock,
  TrendingUp,
  Eye,
  Activity,
  FileText,
  Database,
  Zap
} from 'lucide-react';
import { Line, Doughnut, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  BarElement,
} from 'chart.js';
import { scanService } from '../services/api';
import { DashboardStats } from '../types';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  BarElement
);

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats>({
    totalScans: 0,
    cleanFiles: 0,
    infectedFiles: 0,
    suspiciousFiles: 0,
    pendingScans: 0,
    todayScans: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      const data = await scanService.getDashboardStats();
      setStats(data);
    } catch (error) {
      console.error('Failed to fetch dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  };

  // Chart configurations
  const threatDistributionData = {
    labels: ['Clean', 'Infected', 'Suspicious', 'Pending'],
    datasets: [
      {
        data: [stats.cleanFiles, stats.infectedFiles, stats.suspiciousFiles, stats.pendingScans],
        backgroundColor: [
          'rgba(34, 197, 94, 0.8)',   // Green for clean
          'rgba(239, 68, 68, 0.8)',   // Red for infected
          'rgba(245, 158, 11, 0.8)',  // Orange for suspicious
          'rgba(59, 130, 246, 0.8)',  // Blue for pending
        ],
        borderColor: [
          'rgba(34, 197, 94, 1)',
          'rgba(239, 68, 68, 1)',
          'rgba(245, 158, 11, 1)',
          'rgba(59, 130, 246, 1)',
        ],
        borderWidth: 2,
      },
    ],
  };

  const scanTrendData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      {
        label: 'Daily Scans',
        data: [45, 52, 38, 61, 42, 28, 35],
        borderColor: 'rgba(14, 165, 233, 1)',
        backgroundColor: 'rgba(14, 165, 233, 0.1)',
        borderWidth: 3,
        fill: true,
        tension: 0.4,
        pointBackgroundColor: 'rgba(14, 165, 233, 1)',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2,
        pointRadius: 6,
      },
    ],
  };

  const threatLevelData = {
    labels: ['Low', 'Medium', 'High', 'Critical'],
    datasets: [
      {
        label: 'Threat Levels',
        data: [32, 18, 8, 3],
        backgroundColor: [
          'rgba(34, 197, 94, 0.7)',
          'rgba(245, 158, 11, 0.7)',
          'rgba(239, 68, 68, 0.7)',
          'rgba(139, 69, 19, 0.7)',
        ],
        borderRadius: 8,
        borderSkipped: false,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: {
          color: '#e5e7eb',
          font: {
            family: 'Fira Code, monospace',
          },
        },
      },
      tooltip: {
        backgroundColor: 'rgba(15, 23, 42, 0.9)',
        titleColor: '#e5e7eb',
        bodyColor: '#e5e7eb',
        borderColor: 'rgba(14, 165, 233, 0.3)',
        borderWidth: 1,
      },
    },
    scales: {
      x: {
        ticks: {
          color: '#9ca3af',
          font: {
            family: 'Fira Code, monospace',
          },
        },
        grid: {
          color: 'rgba(14, 165, 233, 0.1)',
        },
      },
      y: {
        ticks: {
          color: '#9ca3af',
          font: {
            family: 'Fira Code, monospace',
          },
        },
        grid: {
          color: 'rgba(14, 165, 233, 0.1)',
        },
      },
    },
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: {
          color: '#e5e7eb',
          font: {
            family: 'Fira Code, monospace',
          },
          padding: 20,
        },
      },
      tooltip: {
        backgroundColor: 'rgba(15, 23, 42, 0.9)',
        titleColor: '#e5e7eb',
        bodyColor: '#e5e7eb',
        borderColor: 'rgba(14, 165, 233, 0.3)',
        borderWidth: 1,
      },
    },
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyber-400 mx-auto"></div>
          <p className="mt-4 text-gray-400">Loading dashboard...</p>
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
        transition={{ duration: 0.5 }}
        className="text-center"
      >
        <h1 className="text-4xl font-bold text-white mb-4">
          Security Dashboard
        </h1>
        <p className="text-gray-400 text-lg">
          Real-time threat analysis and system monitoring
        </p>
      </motion.div>

      {/* Stats Grid */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        {/* Total Scans */}
        <div className="cyber-border p-6 card-hover">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Total Scans</p>
              <p className="text-3xl font-bold text-white">{stats.totalScans.toLocaleString()}</p>
              <p className="text-cyber-400 text-sm mt-1">
                +{stats.todayScans} today
              </p>
            </div>
            <div className="bg-cyber-500/20 p-3 rounded-lg">
              <FileText className="h-6 w-6 text-cyber-400" />
            </div>
          </div>
        </div>

        {/* Clean Files */}
        <div className="cyber-border p-6 card-hover">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Clean Files</p>
              <p className="text-3xl font-bold text-green-400">{stats.cleanFiles.toLocaleString()}</p>
              <p className="text-gray-400 text-sm mt-1">
                {((stats.cleanFiles / stats.totalScans) * 100 || 0).toFixed(1)}% of total
              </p>
            </div>
            <div className="bg-green-500/20 p-3 rounded-lg">
              <CheckCircle className="h-6 w-6 text-green-400" />
            </div>
          </div>
        </div>

        {/* Infected Files */}
        <div className="cyber-border p-6 card-hover">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Infected Files</p>
              <p className="text-3xl font-bold text-red-400">{stats.infectedFiles.toLocaleString()}</p>
              <p className="text-gray-400 text-sm mt-1">
                {((stats.infectedFiles / stats.totalScans) * 100 || 0).toFixed(1)}% of total
              </p>
            </div>
            <div className="bg-red-500/20 p-3 rounded-lg">
              <AlertTriangle className="h-6 w-6 text-red-400" />
            </div>
          </div>
        </div>

        {/* Pending Scans */}
        <div className="cyber-border p-6 card-hover">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Pending Scans</p>
              <p className="text-3xl font-bold text-blue-400">{stats.pendingScans.toLocaleString()}</p>
              <p className="text-gray-400 text-sm mt-1">
                Currently processing
              </p>
            </div>
            <div className="bg-blue-500/20 p-3 rounded-lg">
              <Clock className="h-6 w-6 text-blue-400" />
            </div>
          </div>
        </div>
      </motion.div>

      {/* Charts Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="grid grid-cols-1 lg:grid-cols-2 gap-8"
      >
        {/* Scan Trends */}
        <div className="cyber-border p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-semibold text-white">Scan Trends</h3>
            <TrendingUp className="h-5 w-5 text-cyber-400" />
          </div>
          <div className="h-64">
            <Line data={scanTrendData} options={chartOptions} />
          </div>
        </div>

        {/* Threat Distribution */}
        <div className="cyber-border p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-semibold text-white">Threat Distribution</h3>
            <Shield className="h-5 w-5 text-cyber-400" />
          </div>
          <div className="h-64">
            <Doughnut data={threatDistributionData} options={doughnutOptions} />
          </div>
        </div>
      </motion.div>

      {/* Additional Charts */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className="grid grid-cols-1 lg:grid-cols-3 gap-8"
      >
        {/* Threat Levels */}
        <div className="lg:col-span-2 cyber-border p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-semibold text-white">Threat Levels</h3>
            <Activity className="h-5 w-5 text-cyber-400" />
          </div>
          <div className="h-64">
            <Bar data={threatLevelData} options={chartOptions} />
          </div>
        </div>

        {/* System Status */}
        <div className="cyber-border p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-semibold text-white">System Status</h3>
            <Database className="h-5 w-5 text-cyber-400" />
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Scanner Engine</span>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span className="text-green-400 text-sm">Online</span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Database</span>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span className="text-green-400 text-sm">Connected</span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-400">API Gateway</span>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span className="text-green-400 text-sm">Healthy</span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Storage</span>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse"></div>
                <span className="text-yellow-400 text-sm">78% Used</span>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
        className="cyber-border p-6"
      >
        <h3 className="text-xl font-semibold text-white mb-6">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="cyber-button text-left p-4 h-auto"
            onClick={() => window.location.href = '/scanner'}
          >
            <div className="flex items-center space-x-3">
              <Shield className="h-5 w-5" />
              <div>
                <p className="font-semibold">Scan New File</p>
                <p className="text-sm opacity-80">Upload and analyze files</p>
              </div>
            </div>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="cyber-button text-left p-4 h-auto"
            onClick={() => window.location.href = '/results'}
          >
            <div className="flex items-center space-x-3">
              <Eye className="h-5 w-5" />
              <div>
                <p className="font-semibold">View Results</p>
                <p className="text-sm opacity-80">Browse scan history</p>
              </div>
            </div>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="cyber-button text-left p-4 h-auto"
            onClick={() => window.location.href = '/threat-intel'}
          >
            <div className="flex items-center space-x-3">
              <Zap className="h-5 w-5" />
              <div>
                <p className="font-semibold">Threat Intel</p>
                <p className="text-sm opacity-80">Search threat database</p>
              </div>
            </div>
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
};

export default Dashboard;