// Settings functionality for BetSecure Pro
class SecuritySettings {
    constructor() {
        this.isInitialized = false;
        this.settings = this.loadSettings();
        this.pendingAction = null;
        
        this.init();
    }

    init() {
        try {
            // Verify authentication
            if (!this.checkAuthentication()) {
                return;
            }
            
            // Setup event listeners
            this.setupEventListeners();
            
            // Load current settings
            this.loadCurrentSettings();
            
            // Load audit log
            this.loadAuditLog();
            
            // Initialize animations
            this.initAnimations();
            
            this.isInitialized = true;
            
        } catch (error) {
            console.error('Settings initialization failed:', error);
        }
    }

    checkAuthentication() {
        const isAuthenticated = localStorage.getItem('isAuthenticated');
        const storedFingerprint = localStorage.getItem('storedDeviceFingerprint');
        const currentFingerprint = localStorage.getItem('deviceFingerprint');

        if (isAuthenticated !== 'true' || !storedFingerprint || storedFingerprint !== currentFingerprint) {
            window.location.href = 'index.html';
            return false;
        }

        // Display a short device summary instead of IP
        try {
            const parsed = JSON.parse(storedFingerprint);
            document.getElementById('current-ip').textContent = parsed.platform || 'DEVICE BOUND';
        } catch (e) {
            document.getElementById('current-ip').textContent = 'DEVICE BOUND';
        }

        return true;
    }

    loadSettings() {
        const defaultSettings = {
            twoFactorAuth: true,
            loginNotifications: true,
            autoLogout: false,
            vpnDetection: true,
            geoLock: true,
            sessionTimeout: 'never',
            ipBinding: true
        };
        
        const saved = localStorage.getItem('securitySettings');
        return saved ? { ...defaultSettings, ...JSON.parse(saved) } : defaultSettings;
    }

    saveSettings() {
        localStorage.setItem('securitySettings', JSON.stringify(this.settings));
        
        // Log settings change
        if (window.securitySystem) {
            window.securitySystem.logSecurityEvent('SETTINGS_CHANGED', {
                settings: this.settings,
                timestamp: Date.now()
            });
        }
    }

    setupEventListeners() {
        // Toggle switches
        document.querySelectorAll('.toggle-switch').forEach(toggle => {
            toggle.addEventListener('click', (e) => {
                this.handleToggle(e.target);
            });
        });

        // Session timeout
        document.getElementById('session-timeout').addEventListener('change', (e) => {
            this.settings.sessionTimeout = e.target.value;
            this.saveSettings();
            this.showNotification('Session timeout updated', 'success');
        });

        // Emergency controls
        document.getElementById('emergency-lockdown').addEventListener('click', () => {
            this.showConfirmation(
                'Emergency Lockdown',
                'This will immediately lock all access to the system. Are you sure?',
                () => this.activateEmergencyLockdown()
            );
        });

        document.getElementById('reset-ip').addEventListener('click', () => {
            this.showConfirmation(
                'Reset IP Binding',
                'This will reset your IP binding and require re-authentication. Continue?',
                () => this.resetIPBinding()
            );
        });

        document.getElementById('security-scan').addEventListener('click', () => {
            this.runSecurityScan();
        });

        // Device controls
        document.getElementById('reset-device').addEventListener('click', () => {
            this.showConfirmation(
                'Reset Device Binding',
                'This will reset your device binding and require full re-authentication. Continue?',
                () => this.resetDeviceBinding()
            );
        });

        document.getElementById('view-fingerprint').addEventListener('click', () => {
            this.viewDeviceFingerprint();
        });

        // API Key management
        document.getElementById('regenerate-key').addEventListener('click', () => {
            this.showConfirmation(
                'Regenerate API Key',
                'This will generate a new API key and invalidate the current one. Continue?',
                () => this.regenerateAPIKey()
            );
        });

        document.getElementById('revoke-key').addEventListener('click', () => {
            this.showConfirmation(
                'Revoke API Key',
                'This will permanently revoke your API key. You will need to generate a new one. Continue?',
                () => this.revokeAPIKey()
            );
        });

        // Audit log controls
        document.getElementById('refresh-log').addEventListener('click', () => {
            this.loadAuditLog();
        });

        document.getElementById('export-log').addEventListener('click', () => {
            this.exportSecurityLog();
        });

        // Logout button
        document.getElementById('logout-btn').addEventListener('click', () => {
            this.handleLogout();
        });

        // Modal controls
        document.getElementById('modal-cancel').addEventListener('click', () => {
            this.hideConfirmation();
        });

        document.getElementById('modal-confirm').addEventListener('click', () => {
            if (this.pendingAction) {
                this.pendingAction();
                this.pendingAction = null;
            }
            this.hideConfirmation();
        });
    }

    loadCurrentSettings() {
        // Update toggle switches
        document.getElementById('2fa-toggle').classList.toggle('active', this.settings.twoFactorAuth);
        document.getElementById('login-notifications-toggle').classList.toggle('active', this.settings.loginNotifications);
        document.getElementById('auto-logout-toggle').classList.toggle('active', this.settings.autoLogout);
        document.getElementById('vpn-detection-toggle').classList.toggle('active', this.settings.vpnDetection);
        document.getElementById('geo-lock-toggle').classList.toggle('active', this.settings.geoLock);
        document.getElementById('ip-binding-toggle').classList.toggle('active', this.settings.ipBinding);
        
        // Update session timeout
        document.getElementById('session-timeout').value = this.settings.sessionTimeout;
    }

    handleToggle(toggle) {
        const isActive = toggle.classList.contains('active');
        const toggleId = toggle.id;
        
        // Update visual state
        if (isActive) {
            toggle.classList.remove('active');
        } else {
            toggle.classList.add('active');
        }
        
        // Update settings based on toggle
        switch (toggleId) {
            case '2fa-toggle':
                this.settings.twoFactorAuth = !isActive;
                break;
            case 'login-notifications-toggle':
                this.settings.loginNotifications = !isActive;
                break;
            case 'auto-logout-toggle':
                this.settings.autoLogout = !isActive;
                break;
            case 'vpn-detection-toggle':
                this.settings.vpnDetection = !isActive;
                break;
            case 'geo-lock-toggle':
                this.settings.geoLock = !isActive;
                break;
            case 'ip-binding-toggle':
                this.settings.ipBinding = !isActive;
                break;
        }
        
        this.saveSettings();
        this.showNotification('Security setting updated', 'success');
    }

    loadAuditLog() {
        const securityLog = JSON.parse(localStorage.getItem('securityLog') || '[]');
        const container = document.getElementById('audit-log');
        
        container.innerHTML = '';
        
        // Display last 10 security events
        securityLog.slice(0, 10).forEach(event => {
            const eventElement = document.createElement('div');
            eventElement.className = 'p-3 bg-dark-blue/30 rounded border-l-2 border-neon-blue';
            
            const time = new Date(event.timestamp).toLocaleString();
            const typeColor = event.type === 'SUCCESSFUL_LOGIN' ? 'text-success-green' : 
                             event.type === 'FAILED_LOGIN' ? 'text-error-red' : 'text-neon-blue';
            
            eventElement.innerHTML = `
                <div class="flex justify-between items-start mb-1">
                    <div class="${typeColor} font-medium text-sm">${event.type}</div>
                    <div class="text-gray-500 text-xs">${time}</div>
                </div>
                <div class="text-gray-300 text-sm">${event.details.reason || 'Security event'}</div>
                ${event.ip ? `<div class="text-gray-500 text-xs mt-1">IP: ${event.ip}</div>` : ''}
            `;
            
            container.appendChild(eventElement);
        });
    }

    showConfirmation(title, message, action) {
        document.getElementById('modal-title').textContent = title;
        document.getElementById('modal-message').textContent = message;
        document.getElementById('confirmation-modal').classList.remove('hidden');
        
        this.pendingAction = action;
    }

    hideConfirmation() {
        document.getElementById('confirmation-modal').classList.add('hidden');
        this.pendingAction = null;
    }

    activateEmergencyLockdown() {
        // Log emergency action
        if (window.securitySystem) {
            window.securitySystem.logSecurityEvent('EMERGENCY_LOCKDOWN', {
                reason: 'User activated emergency lockdown',
                timestamp: Date.now()
            });
        }
        
        // Set system lockdown flag
        localStorage.setItem('emergencyLockdown', 'true');
        
        // Clear all sessions
        localStorage.clear();
        
        this.showNotification('Emergency lockdown activated!', 'error');
        
        // Redirect to lockdown page
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 2000);
    }

    resetIPBinding() {
        // IP binding is not used under the single-device fingerprint policy.
        // Inform the user and do not perform any IP-based changes.
        if (window.securitySystem) {
            window.securitySystem.logSecurityEvent('IP_BINDING_RESET_ATTEMPT', {
                reason: 'User attempted to reset IP binding (not applicable)',
                timestamp: Date.now()
            });
        }

        this.showNotification('IP binding is not used in this configuration.', 'info');
    }

    resetDeviceBinding() {
        // Clear device fingerprint
        localStorage.removeItem('deviceFingerprint');
        localStorage.removeItem('secureSession');
        
        // Log the action
        if (window.securitySystem) {
            window.securitySystem.logSecurityEvent('DEVICE_BINDING_RESET', {
                reason: 'User reset device binding',
                timestamp: Date.now()
            });
        }
        
        this.showNotification('Device binding reset. Please log in again.', 'warning');
        
        // Redirect to login
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 2000);
    }

    viewDeviceFingerprint() {
        const fingerprint = JSON.parse(localStorage.getItem('deviceFingerprint') || '{}');
        
        if (Object.keys(fingerprint).length === 0) {
            this.showNotification('No device fingerprint found', 'error');
            return;
        }
        
        const fingerprintText = JSON.stringify(fingerprint, null, 2);
        
        // Create a modal to show fingerprint details
        const modal = document.createElement('div');
        modal.className = 'fixed inset-0 bg-deep-black/90 backdrop-blur-sm z-50 flex items-center justify-center';
        modal.innerHTML = `
            <div class="glass-effect rounded-xl p-8 max-w-2xl w-full mx-4 neon-border">
                <h3 class="text-xl font-orbitron font-bold text-neon-blue mb-4">Device Fingerprint</h3>
                <div class="bg-dark-blue/30 rounded p-4 mb-6 max-h-64 overflow-y-auto">
                    <pre class="text-xs text-gray-300 whitespace-pre-wrap">${fingerprintText}</pre>
                </div>
                <div class="flex space-x-4">
                    <button id="copy-fingerprint" class="flex-1 py-2 bg-neon-blue/20 border border-neon-blue rounded-lg text-neon-blue font-medium hover:bg-neon-blue/30 transition-all duration-300">
                        COPY FINGERPRINT
                    </button>
                    <button id="close-fingerprint" class="flex-1 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-500 transition-all duration-300">
                        CLOSE
                    </button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // Add event listeners
        modal.querySelector('#copy-fingerprint').addEventListener('click', () => {
            navigator.clipboard.writeText(fingerprintText).then(() => {
                this.showNotification('Fingerprint copied to clipboard!', 'success');
            });
        });
        
        modal.querySelector('#close-fingerprint').addEventListener('click', () => {
            document.body.removeChild(modal);
        });
    }

    runSecurityScan() {
        this.showNotification('Running comprehensive security scan...', 'info');
        
        // Simulate scan process
        setTimeout(() => {
            const scanResults = {
                timestamp: new Date().toISOString(),
                overallScore: 95,
                checks: {
                    authentication: { status: 'PASS', score: 100 },
                    encryption: { status: 'PASS', score: 100 },
                    accessControl: { status: 'PASS', score: 95 },
                    auditLogging: { status: 'PASS', score: 90 },
                    rateLimiting: { status: 'PASS', score: 100 }
                },
                recommendations: [
                    'Consider enabling auto-logout for enhanced security',
                    'Regular security audits are recommended'
                ]
            };
            
            // Log scan results
            if (window.securitySystem) {
                window.securitySystem.logSecurityEvent('SECURITY_SCAN_COMPLETED', {
                    results: scanResults,
                    timestamp: Date.now()
                });
            }
            
            this.showNotification(`Security scan completed. Score: ${scanResults.overallScore}/100`, 'success');
            this.loadAuditLog(); // Refresh log
        }, 3000);
    }

    regenerateAPIKey() {
        // Generate new API key
        const newKey = 'bsk_live_' + Math.random().toString(36).substr(2, 16);
        
        // Log the action
        if (window.securitySystem) {
            window.securitySystem.logSecurityEvent('API_KEY_REGENERATED', {
                reason: 'User regenerated API key',
                timestamp: Date.now()
            });
        }
        
        this.showNotification('API key regenerated successfully!', 'success');
    }

    revokeAPIKey() {
        // Log the action
        if (window.securitySystem) {
            window.securitySystem.logSecurityEvent('API_KEY_REVOKED', {
                reason: 'User revoked API key',
                timestamp: Date.now()
            });
        }
        
        this.showNotification('API key revoked. Generate a new one to continue using the API.', 'warning');
    }

    exportSecurityLog() {
        const securityLog = JSON.parse(localStorage.getItem('securityLog') || '[]');
        const settings = this.settings;
        const sessionData = JSON.parse(localStorage.getItem('secureSession') || '{}');
        
        const exportData = {
            exportTimestamp: new Date().toISOString(),
            securityLog: securityLog,
            currentSettings: settings,
            sessionInfo: {
                username: sessionData.username,
                ip: sessionData.ip,
                created: new Date(sessionData.created).toISOString()
            }
        };
        
        const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = `security-log-export-${Date.now()}.json`;
        a.click();
        
        URL.revokeObjectURL(url);
        
        this.showNotification('Security log exported successfully!', 'success');
        
        // Log export action
        if (window.securitySystem) {
            window.securitySystem.logSecurityEvent('SECURITY_LOG_EXPORTED', {
                reason: 'User exported security log',
                timestamp: Date.now()
            });
        }
    }

    handleLogout() {
        // Clear session data
        localStorage.removeItem('isAuthenticated');
        localStorage.removeItem('secureSession');
        // Do not remove stored device binding on logout
        
        // Log security event
        if (window.securitySystem) {
            window.securitySystem.logSecurityEvent('USER_LOGOUT', {
                username: 'admin35998',
                reason: 'User initiated logout from settings'
            });
        }
        
        // Redirect to login
        window.location.href = 'index.html';
    }

    initAnimations() {
        // Animate settings cards
        anime({
            targets: '.settings-card',
            opacity: [0, 1],
            translateY: [30, 0],
            duration: 800,
            delay: anime.stagger(200),
            easing: 'easeOutQuad'
        });
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `fixed top-4 right-4 p-4 rounded-lg z-50 transition-all duration-300 ${
            type === 'success' ? 'bg-success-green/20 border border-success-green/50 text-success-green' :
            type === 'error' ? 'bg-error-red/20 border border-error-red/50 text-error-red' :
            type === 'warning' ? 'bg-warning-orange/20 border border-warning-orange/50 text-warning-orange' :
            'bg-neon-blue/20 border border-neon-blue/50 text-neon-blue'
        }`;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.opacity = '0';
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }
}

// Initialize settings when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Check if user is authenticated
    const isAuthenticated = localStorage.getItem('isAuthenticated');
    const storedFingerprint = localStorage.getItem('storedDeviceFingerprint');
    const currentFingerprint = localStorage.getItem('deviceFingerprint');

    if (isAuthenticated !== 'true' || !storedFingerprint || storedFingerprint !== currentFingerprint) {
        window.location.href = 'index.html';
        return;
    }
    
    window.securitySettings = new SecuritySettings();
});