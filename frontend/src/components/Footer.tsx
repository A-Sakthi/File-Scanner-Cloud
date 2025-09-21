import React from 'react';
import { Github, Shield, Heart } from 'lucide-react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-dark-800/50 border-t border-cyber-400/20 mt-auto">
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Brand Section */}
          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <Shield className="h-6 w-6 text-cyber-400" />
              <h3 className="text-lg font-bold text-white">File Scanner</h3>
            </div>
            <p className="text-gray-400 text-sm leading-relaxed">
              Advanced file vulnerability management and secure file analysis platform. 
              Powered by AWS infrastructure and open-source security tools.
            </p>
            <div className="flex items-center space-x-2 text-cyber-400">
              <Heart className="h-4 w-4" />
              <span className="text-sm">Built for Cybersecurity Professionals</span>
            </div>
          </div>

          {/* Security Features */}
          <div className="space-y-4">
            <h4 className="text-lg font-semibold text-white">Security Features</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li className="flex items-center space-x-2">
                <div className="w-1.5 h-1.5 bg-cyber-400 rounded-full"></div>
                <span>Real-time Malware Detection</span>
              </li>
              <li className="flex items-center space-x-2">
                <div className="w-1.5 h-1.5 bg-cyber-400 rounded-full"></div>
                <span>Threat Intelligence Integration</span>
              </li>
              <li className="flex items-center space-x-2">
                <div className="w-1.5 h-1.5 bg-cyber-400 rounded-full"></div>
                <span>Secure File Quarantine</span>
              </li>
              <li className="flex items-center space-x-2">
                <div className="w-1.5 h-1.5 bg-cyber-400 rounded-full"></div>
                <span>Comprehensive Audit Logging</span>
              </li>
              <li className="flex items-center space-x-2">
                <div className="w-1.5 h-1.5 bg-cyber-400 rounded-full"></div>
                <span>AWS-Native Security</span>
              </li>
            </ul>
          </div>

          {/* Technology Stack */}
          <div className="space-y-4">
            <h4 className="text-lg font-semibold text-white">Technology Stack</h4>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div className="space-y-2">
                <h5 className="text-cyber-400 font-medium">Frontend</h5>
                <ul className="space-y-1 text-gray-400">
                  <li>React + TypeScript</li>
                  <li>Tailwind CSS</li>
                  <li>Chart.js</li>
                </ul>
              </div>
              <div className="space-y-2">
                <h5 className="text-cyber-400 font-medium">Backend</h5>
                <ul className="space-y-1 text-gray-400">
                  <li>Python Flask</li>
                  <li>PostgreSQL</li>
                  <li>ClamAV Engine</li>
                </ul>
              </div>
              <div className="space-y-2">
                <h5 className="text-cyber-400 font-medium">Cloud</h5>
                <ul className="space-y-1 text-gray-400">
                  <li>AWS EC2</li>
                  <li>Amazon S3</li>
                  <li>Amazon RDS</li>
                </ul>
              </div>
              <div className="space-y-2">
                <h5 className="text-cyber-400 font-medium">Security</h5>
                <ul className="space-y-1 text-gray-400">
                  <li>VirusTotal API</li>
                  <li>IAM Policies</li>
                  <li>CloudWatch</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="mt-8 pt-8 border-t border-cyber-400/20">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <div className="text-sm text-gray-400">
              <p>&copy; 2024 File Scanner. Built for educational and professional use.</p>
            </div>

            <div className="flex items-center space-x-6">
              <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center space-x-2 text-gray-400 hover:text-cyber-400 transition-colors"
              >
                <Github className="h-4 w-4" />
                <span className="text-sm">Source Code</span>
              </a>
              
              <div className="flex items-center space-x-2 text-gray-400">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span className="text-sm font-mono">Build v2.1.0</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;