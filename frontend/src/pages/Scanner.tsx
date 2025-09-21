import React, { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useDropzone } from 'react-dropzone';
import { toast } from 'react-toastify';
import {
  Upload,
  Shield,
  FileText,
  AlertCircle,
  CheckCircle,
  Loader,
  X,
  FileCheck,
  Zap
} from 'lucide-react';

import { scanService } from '../services/api';
import { ScanResult } from '../types';

const Scanner: React.FC = () => {
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [scanning, setScanning] = useState(false);
  const [scanResults, setScanResults] = useState<ScanResult[]>([]);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const validFiles = acceptedFiles.filter(file => {
      // Check file size (max 100MB)
      if (file.size > 100 * 1024 * 1024) {
        toast.error(`File ${file.name} is too large. Max size is 100MB.`);
        return false;
      }
      return true;
    });

    setUploadedFiles(prev => [...prev, ...validFiles]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      '*/*': [], // Accept all file types
    },
    multiple: true,
  });

  const removeFile = (index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const scanFiles = async () => {
    if (uploadedFiles.length === 0) {
      toast.error('Please select files to scan');
      return;
    }

    setScanning(true);
    const results: ScanResult[] = [];

    try {
      for (const file of uploadedFiles) {
        toast.info(`Uploading ${file.name}...`);
        
        try {
          const response = await scanService.uploadFile(file);
          
          // Poll for scan result
          let result: ScanResult | null = null;
          let attempts = 0;
          const maxAttempts = 30; // 30 seconds timeout
          
          while (!result && attempts < maxAttempts) {
            await new Promise(resolve => setTimeout(resolve, 1000));
            try {
              const scanResult = await scanService.getScanResult(response.scanId);
              if (scanResult.status === 'completed' || scanResult.status === 'error') {
                result = scanResult;
              }
            } catch (error) {
              console.error('Error polling scan result:', error);
            }
            attempts++;
          }

          if (result) {
            results.push(result);
            if (result.scanResult === 'infected') {
              toast.error(`Threat detected in ${file.name}!`);
            } else if (result.scanResult === 'clean') {
              toast.success(`${file.name} is clean`);
            }
          } else {
            toast.warning(`Scan timeout for ${file.name}`);
          }
        } catch (error) {
          console.error('Error scanning file:', error);
          toast.error(`Failed to scan ${file.name}`);
        }
      }

      setScanResults(results);
      setUploadedFiles([]);
    } catch (error) {
      console.error('Scanning error:', error);
      toast.error('Scanning failed. Please try again.');
    } finally {
      setScanning(false);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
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
          File Security Scanner
        </h1>
        <p className="text-gray-400 text-lg">
          Upload files for comprehensive malware analysis and threat detection
        </p>
      </motion.div>

      {/* Upload Area */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="cyber-border"
      >
        <div
          {...getRootProps()}
          className={`p-12 text-center cursor-pointer transition-all duration-300 ${
            isDragActive
              ? 'bg-cyber-500/20 border-cyber-400'
              : 'hover:bg-cyber-500/10 border-cyber-400/30'
          }`}
        >
          <input {...getInputProps()} />
          <div className="space-y-4">
            <div className="flex justify-center">
              <div className={`p-4 rounded-full ${isDragActive ? 'bg-cyber-400/20' : 'bg-cyber-500/20'}`}>
                <Upload className={`h-12 w-12 ${isDragActive ? 'text-cyber-300' : 'text-cyber-400'}`} />
              </div>
            </div>
            <div>
              <h3 className="text-xl font-semibold text-white mb-2">
                {isDragActive ? 'Drop files here' : 'Drag & drop files to scan'}
              </h3>
              <p className="text-gray-400">
                or <span className="text-cyber-400 underline">click to browse</span>
              </p>
              <p className="text-sm text-gray-500 mt-2">
                Supports all file types • Max size: 100MB per file
              </p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* File List */}
      {uploadedFiles.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="cyber-border p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white">Files to Scan</h3>
            <span className="text-sm text-gray-400">{uploadedFiles.length} files</span>
          </div>
          
          <div className="space-y-3">
            {uploadedFiles.map((file, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-3 bg-dark-700/50 rounded-lg border border-cyber-400/20"
              >
                <div className="flex items-center space-x-3">
                  <FileText className="h-5 w-5 text-cyber-400" />
                  <div>
                    <p className="text-white font-medium">{file.name}</p>
                    <p className="text-sm text-gray-400">{formatFileSize(file.size)}</p>
                  </div>
                </div>
                <button
                  onClick={() => removeFile(index)}
                  className="p-1 text-gray-400 hover:text-red-400 transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          <div className="mt-6 flex justify-center">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={scanFiles}
              disabled={scanning}
              className="cyber-button flex items-center space-x-2 px-8 py-3"
            >
              {scanning ? (
                <>
                  <Loader className="h-5 w-5 animate-spin" />
                  <span>Scanning Files...</span>
                </>
              ) : (
                <>
                  <Shield className="h-5 w-5" />
                  <span>Start Security Scan</span>
                </>
              )}
            </motion.button>
          </div>
        </motion.div>
      )}

      {/* Scan Results */}
      {scanResults.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="cyber-border p-6"
        >
          <h3 className="text-lg font-semibold text-white mb-6">Scan Results</h3>
          
          <div className="space-y-4">
            {scanResults.map((result) => (
              <div
                key={result.id}
                className={`p-4 rounded-lg border ${
                  result.scanResult === 'clean'
                    ? 'status-safe border'
                    : result.scanResult === 'infected'
                    ? 'status-danger border'
                    : result.scanResult === 'suspicious'
                    ? 'status-warning border'
                    : 'status-scanning border'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-3">
                    <div className="mt-1">
                      {result.scanResult === 'clean' && (
                        <CheckCircle className="h-5 w-5 text-green-400" />
                      )}
                      {result.scanResult === 'infected' && (
                        <AlertCircle className="h-5 w-5 text-red-400" />
                      )}
                      {result.scanResult === 'suspicious' && (
                        <AlertCircle className="h-5 w-5 text-yellow-400" />
                      )}
                      {result.status === 'scanning' && (
                        <Loader className="h-5 w-5 text-blue-400 animate-spin" />
                      )}
                    </div>
                    
                    <div className="flex-1">
                      <h4 className="font-semibold text-white">{result.filename}</h4>
                      <p className="text-sm text-gray-400 mt-1">
                        SHA256: <span className="font-mono">{result.sha256}</span>
                      </p>
                      
                      {result.scanDetails && (
                        <div className="mt-2 space-y-1">
                          <p className="text-sm text-gray-400">
                            Scan Engine: {result.scanDetails.scanEngine} v{result.scanDetails.engineVersion}
                          </p>
                          <p className="text-sm text-gray-400">
                            Scan Time: {result.scanDetails.scanTime}ms
                          </p>
                          {result.scanDetails.threatsFound.length > 0 && (
                            <div className="mt-2">
                              <p className="text-sm font-medium text-red-400">Threats Detected:</p>
                              <ul className="text-sm text-red-300 ml-4 mt-1">
                                {result.scanDetails.threatsFound.map((threat, idx) => (
                                  <li key={idx}>• {threat}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      )}

                      {result.virusTotalResult && (
                        <div className="mt-3 p-3 bg-dark-800/50 rounded border border-cyber-400/20">
                          <div className="flex items-center space-x-2 mb-2">
                            <Zap className="h-4 w-4 text-cyber-400" />
                            <span className="text-sm font-medium text-cyber-400">VirusTotal Analysis</span>
                          </div>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                            <div>
                              <span className="text-gray-400">Malicious:</span>
                              <span className="ml-2 text-red-400 font-medium">
                                {result.virusTotalResult.malicious}
                              </span>
                            </div>
                            <div>
                              <span className="text-gray-400">Suspicious:</span>
                              <span className="ml-2 text-yellow-400 font-medium">
                                {result.virusTotalResult.suspicious}
                              </span>
                            </div>
                            <div>
                              <span className="text-gray-400">Clean:</span>
                              <span className="ml-2 text-green-400 font-medium">
                                {result.virusTotalResult.harmless}
                              </span>
                            </div>
                            <div>
                              <span className="text-gray-400">Undetected:</span>
                              <span className="ml-2 text-gray-400 font-medium">
                                {result.virusTotalResult.undetected}
                              </span>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="text-right">
                    <span
                      className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                        result.scanResult === 'clean'
                          ? 'bg-green-400/20 text-green-400'
                          : result.scanResult === 'infected'
                          ? 'bg-red-400/20 text-red-400'
                          : result.scanResult === 'suspicious'
                          ? 'bg-yellow-400/20 text-yellow-400'
                          : 'bg-blue-400/20 text-blue-400'
                      }`}
                    >
                      {result.scanResult || result.status}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Security Notice */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="cyber-border p-6 bg-gradient-to-r from-cyber-500/10 to-purple-500/10"
      >
        <div className="flex items-start space-x-3">
          <FileCheck className="h-6 w-6 text-cyber-400 mt-1" />
          <div>
            <h3 className="text-lg font-semibold text-white mb-2">Security Notice</h3>
            <ul className="text-sm text-gray-400 space-y-1">
              <li>• All uploaded files are quarantined in isolated storage</li>
              <li>• Files are scanned using ClamAV engine with latest definitions</li>
              <li>• Threat intelligence is cross-referenced with VirusTotal database</li>
              <li>• Scan results and file hashes are logged for security monitoring</li>
              <li>• Files are permanently deleted after analysis completion</li>
            </ul>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Scanner;