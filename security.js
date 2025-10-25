// Advanced Security System for BetSecure Pro
class SecuritySystem {
    constructor() {
        // This security system is configured to rely solely on an exact device fingerprint
        // and credentials. IP checks and lockouts are intentionally disabled per policy.
        this.sessionTimeout = 24 * 60 * 60 * 1000; // 24 hours
        this.init();
    }

    init() {
        this.checkExistingSession();
        this.setupSecurityMonitoring();
        this.loadSecurityConfig();
    }

    // Check if user has existing secure session
    checkExistingSession() {
        const isAuthenticated = localStorage.getItem('isAuthenticated');
        const storedSession = localStorage.getItem('secureSession');
        const storedFingerprint = localStorage.getItem('storedDeviceFingerprint');
        const currentFingerprint = localStorage.getItem('deviceFingerprint');

        // If there's an active session and we have a stored fingerprint, ensure the
        // current device exactly matches the bound fingerprint. If it does, allow access.
        if (isAuthenticated === 'true' && storedSession && storedFingerprint && currentFingerprint) {
            try {
                if (storedFingerprint === currentFingerprint) {
                    // Valid session exists, redirect to dashboard
                    setTimeout(() => { window.location.href = 'dashboard.html'; }, 800);
                } else {
                    // Fingerprint mismatch — clear sensitive session data but do not disclose reason
                    this.logSecurityEvent('FAILED_LOGIN', { reason: 'Device fingerprint mismatch on session check' });
                    this.clearSession();
                }
            } catch (e) {
                this.clearSession();
            }
        }
    }

    // Advanced authentication with multi-layer security
    async authenticate(username, password, deviceFingerprint) {
        try {
            // The authentication policy: credentials + exact device fingerprint match.
            // No IP checks, no lockouts. On first-time login, the provided fingerprint is
            // recorded (if credentials are correct) and bound to the account.

            // Verify credentials first
            if (!this.verifyCredentials(username, password)) {
                this.logSecurityEvent('FAILED_LOGIN', { username, reason: 'Invalid credentials or authentication mismatch' });
                return { success: false, reason: 'Security verification failed. Access denied.' };
            }

            // Validate fingerprint structure
            if (!this.validateDeviceFingerprint(deviceFingerprint)) {
                this.logSecurityEvent('FAILED_LOGIN', { username, reason: 'Malformed or missing device fingerprint' });
                return { success: false, reason: 'Security verification failed. Access denied.' };
            }

            const storedFingerprint = localStorage.getItem('storedDeviceFingerprint');

            // First-time login: bind the fingerprint permanently
            if (!storedFingerprint) {
                // Bind fingerprint exactly as provided
                localStorage.setItem('storedDeviceFingerprint', JSON.stringify(deviceFingerprint));

                const session = this.createSecureSession(username, deviceFingerprint);
                this.logSecurityEvent('SUCCESSFUL_LOGIN', { username, sessionId: session.id });
                return { success: true, session };
            }

            // Subsequent logins: require exact match
            try {
                const stored = JSON.parse(storedFingerprint);
                const provided = deviceFingerprint;

                // Exact match: stringify both and compare
                if (JSON.stringify(stored) === JSON.stringify(provided)) {
                    const session = this.createSecureSession(username, deviceFingerprint);
                    this.logSecurityEvent('SUCCESSFUL_LOGIN', { username, sessionId: session.id });
                    return { success: true, session };
                } else {
                    // Mismatch — log but DO NOT disclose details
                    this.logSecurityEvent('FAILED_LOGIN', { username, reason: 'Device fingerprint mismatch' });
                    return { success: false, reason: 'Security verification failed. Access denied.' };
                }
            } catch (err) {
                this.logSecurityEvent('AUTHENTICATION_ERROR', { username, error: err.message });
                return { success: false, reason: 'Security verification failed. Access denied.' };
            }
        } catch (error) {
            this.logSecurityEvent('AUTHENTICATION_ERROR', { username, error: error.message });
            return { success: false, reason: 'Security verification failed. Access denied.' };
        }
    }

    // Verify admin credentials
    verifyCredentials(username, password) {
        const validUsername = 'admin35998';
        const validPassword = 'AsOE678Hbs';
        
        // Use constant-time comparison to prevent timing attacks
        return this.constantTimeCompare(username, validUsername) && 
               this.constantTimeCompare(password, validPassword);
    }

    // Constant-time string comparison
    constantTimeCompare(a, b) {
        if (a.length !== b.length) return false;
        let result = 0;
        for (let i = 0; i < a.length; i++) {
            result |= a.charCodeAt(i) ^ b.charCodeAt(i);
        }
        return result === 0;
    }

    // Validate device fingerprint
    validateDeviceFingerprint(fingerprint) {
        if (!fingerprint) return false;

        // Check for required fingerprint components
        const required = ['userAgent', 'platform', 'screenResolution', 'timezone'];
        return required.every(field => Object.prototype.hasOwnProperty.call(fingerprint, field) && fingerprint[field]);
    }

    // Validate IP address
    async validateIPAddress() {
        // IP validation is disabled by policy. Always return true.
        return true;
    }

    // Check if IP is suspicious
    isSuspiciousIP(ip) {
        return false; // disabled by policy
    }

    // Simple VPN detection (in real implementation, use professional service)
    async detectVPN(ip) {
        return false; // disabled/not used
    }

    // Validate geographic location
    async validateGeographicLocation() {
        try {
            // In production, implement geo-validation
            return true;
        } catch (error) {
            return false;
        }

    }

    // Get current IP address
    async getCurrentIP() {
        return 'unknown';
    }

    // Create secure session
    createSecureSession(username, deviceFingerprint) {
        const sessionId = this.generateSecureSessionId();
        const timestamp = Date.now();
        
        const session = {
            id: sessionId,
            username: username,
            deviceFingerprint: deviceFingerprint,
            created: timestamp,
            lastActivity: timestamp,
            expires: timestamp + this.sessionTimeout
        };

        // Store session securely
        this.storeSecureSession(session);
        
        return session;
    }

    // Generate cryptographically secure session ID
    generateSecureSessionId() {
        const array = new Uint8Array(32);
        crypto.getRandomValues(array);
        return 'sess_' + Array.from(array, byte => byte.toString(36)).join('');
    }

    // Store session with encryption simulation
    storeSecureSession(session) {
        const sessionData = JSON.stringify(session);
        
        // Simulate encryption (in production, use real encryption)
        const encryptedSession = btoa(sessionData + '_encrypted');
        
        localStorage.setItem('secureSession', encryptedSession);
        localStorage.setItem('isAuthenticated', 'true');
        // IP binding intentionally removed. Session is bound to device fingerprint only.
        localStorage.setItem('sessionStart', Date.now().toString());
    }

    // Verify session integrity
    verifySession() {
        try {
            const encryptedSession = localStorage.getItem('secureSession');
            const storedFingerprint = localStorage.getItem('storedDeviceFingerprint');
            const currentFingerprint = localStorage.getItem('deviceFingerprint');

            if (!encryptedSession || !storedFingerprint) {
                return { valid: false, reason: 'No active session' };
            }

            // Check that the current device fingerprint exactly matches the stored one
            if (!currentFingerprint || storedFingerprint !== currentFingerprint) {
                // Do not reveal reason to the user; just invalidate session and log
                this.logSecurityEvent('FAILED_SESSION_VALIDATION', { reason: 'Device fingerprint mismatch' });
                this.clearSession();
                return { valid: false, reason: 'Session validation failed' };
            }

            // Decrypt session (simulate)
            const sessionData = atob(encryptedSession).replace('_encrypted', '');
            const session = JSON.parse(sessionData);

            // Check session expiration
            if (Date.now() > session.expires) {
                this.clearSession();
                return { valid: false, reason: 'Session expired' };
            }

            // Update last activity
            session.lastActivity = Date.now();
            this.storeSecureSession(session);

            return { valid: true, session };

        } catch (error) {
            this.clearSession();
            return { valid: false, reason: 'Session corruption detected' };
        }
    }

    // Clear session data
    clearSession() {
        localStorage.removeItem('secureSession');
        localStorage.removeItem('isAuthenticated');
        localStorage.removeItem('boundIP');
        localStorage.removeItem('sessionStart');
        localStorage.removeItem('deviceFingerprint');
    }

    // Handle login attempts and lockout
    handleLoginAttempt() {
        this.attempts++;
        
        if (this.attempts >= this.maxAttempts) {
            this.lockSystem();
            return false;
        }
        
        return true;
    }

    // Lock system due to excessive attempts
    lockSystem() {
        this.isLocked = true;
        const lockoutEnd = Date.now() + this.lockoutTime;
        
        localStorage.setItem('systemLocked', 'true');
        localStorage.setItem('lockoutEnd', lockoutEnd.toString());
        
        this.logSecurityEvent('SYSTEM_LOCKED', { 
            reason: 'Excessive login attempts',
            attempts: this.attempts 
        });
        
        // Start lockout countdown
        this.startLockoutCountdown();
    }

    // Reset login attempts
    resetAttempts() {
        this.attempts = 0;
        localStorage.removeItem('loginAttempts');
    }

    // Start lockout countdown
    startLockoutCountdown() {
        const checkLockout = () => {
            const lockoutEnd = parseInt(localStorage.getItem('lockoutEnd') || '0');
            
            if (Date.now() > lockoutEnd) {
                this.unlockSystem();
            } else {
                setTimeout(checkLockout, 1000);
            }
        };
        
        checkLockout();
    }

    // Unlock system
    unlockSystem() {
        this.isLocked = false;
        localStorage.removeItem('systemLocked');
        localStorage.removeItem('lockoutEnd');
        this.resetAttempts();
        
        this.logSecurityEvent('SYSTEM_UNLOCKED', { reason: 'Lockout period expired' });
    }

    // Handle security breaches
    handleSecurityBreach(reason) {
        // Log the breach but DO NOT lock the system or redirect. Policy forbids lockouts.
        this.logSecurityEvent('SECURITY_BREACH', { reason, timestamp: Date.now() });
        // Clear session data to force re-authentication
        this.clearSession();
    }

    // Log security events
    logSecurityEvent(eventType, details) {
        const event = {
            type: eventType,
            timestamp: Date.now(),
            details: details,
            // Per policy, IP is not used for authentication; do not include it in logs to avoid IP-based checks.
            ip: 'redacted'
        };
        
        // Get existing security log
        const securityLog = JSON.parse(localStorage.getItem('securityLog') || '[]');
        
        // Add new event
        securityLog.unshift(event);
        
        // Keep only last 100 events
        if (securityLog.length > 100) {
            securityLog.splice(100);
        }
        
        // Store updated log
        localStorage.setItem('securityLog', JSON.stringify(securityLog));
        
        // In production, send to security monitoring service
        this.sendSecurityEvent(event);
    }

    // Send security event to monitoring (simulate)
    sendSecurityEvent(event) {
        // In production, send to security monitoring service
        console.log('Security Event:', event);
    }

    // Setup continuous security monitoring
    setupSecurityMonitoring() {
        // Monitor for suspicious activity
        setInterval(() => {
            this.monitorSecurity();
        }, 30000); // Check every 30 seconds
    }

    // Monitor system security
    monitorSecurity() {
        const sessionCheck = this.verifySession();
        
        if (!sessionCheck.valid && sessionCheck.reason !== 'No active session') {
            this.logSecurityEvent('SECURITY_ANOMALY', {
                reason: sessionCheck.reason,
                timestamp: Date.now()
            });
        }
        
        // Check for unusual access patterns
        this.checkAccessPatterns();
    }

    // Check for unusual access patterns
    checkAccessPatterns() {
        const securityLog = JSON.parse(localStorage.getItem('securityLog') || '[]');
        const recentEvents = securityLog.filter(event => 
            Date.now() - event.timestamp < 5 * 60 * 1000 // Last 5 minutes
        );
        
        // Check for rapid failed attempts
        const failedAttempts = recentEvents.filter(event => 
            event.type === 'FAILED_LOGIN'
        ).length;
        
        if (failedAttempts > 5) {
            this.logSecurityEvent('SUSPICIOUS_ACTIVITY', {
                reason: 'Multiple failed login attempts detected',
                count: failedAttempts
            });
        }
    }

    // Load security configuration
    loadSecurityConfig() {
        const config = {
            // Adjusted for single-device fingerprint-only authentication policy
            maxAttempts: 0, // lockouts disabled
            lockoutDuration: 0,
            sessionTimeout: 86400000, // 24 hours
            requireIPBinding: false,
            enableGeolocationCheck: false,
            enableVPNDetection: false
        };
        
        localStorage.setItem('securityConfig', JSON.stringify(config));
    }

    // Get security statistics
    getSecurityStats() {
        const securityLog = JSON.parse(localStorage.getItem('securityLog') || '[]');
        
        return {
            totalEvents: securityLog.length,
            failedLogins: securityLog.filter(e => e.type === 'FAILED_LOGIN').length,
            successfulLogins: securityLog.filter(e => e.type === 'SUCCESSFUL_LOGIN').length,
            securityBreaches: securityLog.filter(e => e.type === 'SECURITY_BREACH').length,
            lastEvent: securityLog[0] || null
        };
    }
}

// Initialize security system
document.addEventListener('DOMContentLoaded', () => {
    window.securitySystem = new SecuritySystem();
});

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SecuritySystem;
}