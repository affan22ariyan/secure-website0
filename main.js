// Main JavaScript for BetSecure Pro
class BetSecureApp {
    constructor() {
        this.isInitialized = false;
        this.particles = [];
        this.canvas = null;
        this.ctx = null;
        this.userIP = null;
        this.deviceFingerprint = null;
        
        this.init();
    }

    async init() {
        try {
            this.showLoadingOverlay();
            
            // Initialize background effects
            this.initBackgroundCanvas();
            
            // Get user information
            await this.getUserIP();
            this.getDeviceInfo();
            this.generateDeviceFingerprint();
            
            // Setup event listeners
            this.setupEventListeners();
            
            // Initialize animations
            this.initAnimations();
            
            // Start background particle system
            this.startParticleSystem();
            
            this.hideLoadingOverlay();
            this.isInitialized = true;
            
        } catch (error) {
            console.error('Initialization failed:', error);
            this.showError('System initialization failed. Please refresh.');
        }
    }

    showLoadingOverlay() {
        document.getElementById('loading-overlay').classList.remove('hidden');
    }

    hideLoadingOverlay() {
        document.getElementById('loading-overlay').classList.add('hidden');
    }

    initBackgroundCanvas() {
        const container = document.getElementById('background-canvas');
        this.canvas = document.createElement('canvas');
        this.ctx = this.canvas.getContext('2d');
        
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
        this.canvas.style.position = 'absolute';
        this.canvas.style.top = '0';
        this.canvas.style.left = '0';
        this.canvas.style.zIndex = '1';
        
        container.appendChild(this.canvas);
        
        // Handle resize
        window.addEventListener('resize', () => {
            this.canvas.width = window.innerWidth;
            this.canvas.height = window.innerHeight;
        });
    }

    async getUserIP() {
        try {
            const response = await fetch('https://api.ipify.org?format=json');
            const data = await response.json();
            this.userIP = data.ip;
            document.getElementById('user-ip').textContent = this.userIP;
        } catch (error) {
            this.userIP = '127.0.0.1';
            document.getElementById('user-ip').textContent = this.userIP;
        }
    }

    getDeviceInfo() {
        const browser = navigator.userAgent.match(/(Chrome|Firefox|Safari|Edge)\/[\d.]+/) || ['Unknown'];
        const platform = navigator.platform || 'Unknown';
        const screenSize = `${screen.width}x${screen.height}`;
        
        document.getElementById('browser-info').textContent = browser[0];
        document.getElementById('platform-info').textContent = platform;
        document.getElementById('screen-info').textContent = screenSize;
    }

    generateDeviceFingerprint() {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        ctx.textBaseline = 'top';
        ctx.font = '14px Arial';
        ctx.fillText('Device Fingerprint', 0, 0);
        
        const canvasData = canvas.toDataURL();
        
        this.deviceFingerprint = {
            userAgent: navigator.userAgent,
            language: navigator.language,
            platform: navigator.platform,
            cookieEnabled: navigator.cookieEnabled,
            screenResolution: `${screen.width}x${screen.height}`,
            timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
            canvas: canvasData,
            ip: this.userIP
        };
        
        // Store in localStorage for session management
        localStorage.setItem('deviceFingerprint', JSON.stringify(this.deviceFingerprint));
    }

    setupEventListeners() {
        // Login form submission
        document.getElementById('login-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleLogin();
        });

        // Input animations
        const inputs = document.querySelectorAll('input');
        inputs.forEach(input => {
            input.addEventListener('focus', () => {
                anime({
                    targets: input,
                    scale: 1.02,
                    duration: 200,
                    easing: 'easeOutQuad'
                });
            });

            input.addEventListener('blur', () => {
                anime({
                    targets: input,
                    scale: 1,
                    duration: 200,
                    easing: 'easeOutQuad'
                });
            });
        });
    }

    async handleLogin() {
        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value.trim();
        const loginBtn = document.getElementById('login-btn');
        const btnText = document.getElementById('btn-text');
        const btnLoading = document.getElementById('btn-loading');
        const securityStatus = document.getElementById('security-status');

        // Hide previous errors
        this.hideError();

        // Validation
        if (!username || !password) {
            this.showError('Both username and password are required.');
            return;
        }

        // Show loading state
        loginBtn.disabled = true;
        btnText.classList.add('hidden');
        btnLoading.classList.remove('hidden');
        securityStatus.classList.remove('hidden');

        try {
            // Simulate security verification visuals
            await this.simulateSecurityVerification(username, password);

            // Prepare device fingerprint
            const currentFingerprint = this.deviceFingerprint || JSON.parse(localStorage.getItem('deviceFingerprint') || 'null');

            // If no stored (bound) fingerprint exists, prompt user to grant fingerprint access
            const storedFingerprint = localStorage.getItem('storedDeviceFingerprint');
            if (!storedFingerprint) {
                const grant = window.confirm('First-time login: allow this site to capture a device fingerprint and bind this device for future logins? This will permanently bind login to this exact device.');
                if (!grant) {
                    this.showError('Security verification failed. Access denied.');
                    this.resetLoginButton();
                    return;
                }
            }

            // Call the centralized security system for authentication
            const authResult = await window.securitySystem.authenticate(username, password, currentFingerprint);

            if (authResult && authResult.success) {
                // Successful login
                await this.handleSuccessfulLogin();
            } else {
                // Generic failure message per policy (do not indicate reason)
                this.showError('Security verification failed. Access denied.');
                this.resetLoginButton();
            }
        } catch (error) {
            this.showError('Security verification failed. Access denied.');
            this.resetLoginButton();
        }
    }

    async simulateSecurityVerification(username, password) {
        // Animate security shield
        const shield = document.getElementById('security-shield');
        
        anime({
            targets: shield,
            rotate: '1turn',
            duration: 2000,
            easing: 'easeInOutQuad'
        });

        // Simulate multi-layer security checks
        const securitySteps = [
            'Validating credentials...',
            'Checking device fingerprint...',
            'Verifying IP address...',
            'Performing security scan...',
            'Binding device...'
        ];

        for (let i = 0; i < securitySteps.length; i++) {
            const statusText = securityStatus.querySelector('span');
            statusText.textContent = securitySteps[i];
            await new Promise(resolve => setTimeout(resolve, 800));
        }
    }

    async handleSuccessfulLogin() {
        // Session creation/storage handled by SecuritySystem; here we only animate and redirect.
        await this.animateSuccessfulLogin();

        // Redirect to dashboard
        setTimeout(() => { window.location.href = 'dashboard.html'; }, 1200);
    }

    generateSecureSessionId() {
        return 'sess_' + Math.random().toString(36).substr(2, 9) + '_' + Date.now().toString(36);
    }

    async animateSuccessfulLogin() {
        const shield = document.getElementById('security-shield');
        const loginContainer = document.querySelector('.glass-effect');

        // Change shield to success state
        shield.innerHTML = '<span class="text-3xl">✓</span>';
        shield.style.borderColor = '#00FF41';
        shield.style.boxShadow = '0 0 30px #00FF41';

        // Animate container
        anime({
            targets: loginContainer,
            scale: 1.05,
            duration: 500,
            easing: 'easeOutQuad'
        });

        // Show success message
        const securityStatus = document.getElementById('security-status');
        securityStatus.querySelector('span').textContent = 'Authentication successful! Redirecting...';
        securityStatus.querySelector('.w-3').className = 'w-3 h-3 bg-success-green rounded-full animate-pulse-neon';
        securityStatus.className = securityStatus.className.replace('hidden', 'p-4 bg-success-green/20 border border-success-green/50 rounded-lg');
    }

    resetLoginButton() {
        const loginBtn = document.getElementById('login-btn');
        const btnText = document.getElementById('btn-text');
        const btnLoading = document.getElementById('btn-loading');
        const securityStatus = document.getElementById('security-status');

        loginBtn.disabled = false;
        btnText.classList.remove('hidden');
        btnLoading.classList.add('hidden');
        securityStatus.classList.add('hidden');
    }

    showError(message) {
        const errorDiv = document.getElementById('error-message');
        const errorText = errorDiv.querySelector('p');
        
        errorText.textContent = message;
        errorDiv.classList.remove('hidden');

        // Animate error appearance
        anime({
            targets: errorDiv,
            opacity: [0, 1],
            translateY: [-20, 0],
            duration: 300,
            easing: 'easeOutQuad'
        });
    }

    hideError() {
        const errorDiv = document.getElementById('error-message');
        errorDiv.classList.add('hidden');
    }

    initAnimations() {
        // Animate elements on load
        anime.timeline()
            .add({
                targets: '.animate-float',
                opacity: [0, 1],
                translateY: [50, 0],
                duration: 1000,
                delay: anime.stagger(200),
                easing: 'easeOutQuad'
            });
    }

    startParticleSystem() {
        // Create particle system for background
        for (let i = 0; i < 50; i++) {
            this.particles.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                vx: (Math.random() - 0.5) * 0.5,
                vy: (Math.random() - 0.5) * 0.5,
                size: Math.random() * 2 + 1,
                opacity: Math.random() * 0.5 + 0.2
            });
        }

        this.animateParticles();
    }

    animateParticles() {
        if (!this.ctx) return;

        // Clear canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // Update and draw particles
        this.particles.forEach(particle => {
            // Update position
            particle.x += particle.vx;
            particle.y += particle.vy;

            // Wrap around edges
            if (particle.x < 0) particle.x = this.canvas.width;
            if (particle.x > this.canvas.width) particle.x = 0;
            if (particle.y < 0) particle.y = this.canvas.height;
            if (particle.y > this.canvas.height) particle.y = 0;

            // Draw particle
            this.ctx.beginPath();
            this.ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
            this.ctx.fillStyle = `rgba(0, 255, 255, ${particle.opacity})`;
            this.ctx.fill();

            // Add glow effect
            this.ctx.shadowBlur = 10;
            this.ctx.shadowColor = '#00FFFF';
            this.ctx.fill();
            this.ctx.shadowBlur = 0;
        });

        // Draw connections between nearby particles
        this.drawConnections();

        requestAnimationFrame(() => this.animateParticles());
    }

    drawConnections() {
        const maxDistance = 100;
        
        for (let i = 0; i < this.particles.length; i++) {
            for (let j = i + 1; j < this.particles.length; j++) {
                const dx = this.particles[i].x - this.particles[j].x;
                const dy = this.particles[i].y - this.particles[j].y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < maxDistance) {
                    const opacity = (1 - distance / maxDistance) * 0.2;
                    this.ctx.beginPath();
                    this.ctx.moveTo(this.particles[i].x, this.particles[i].y);
                    this.ctx.lineTo(this.particles[j].x, this.particles[j].y);
                    this.ctx.strokeStyle = `rgba(0, 255, 255, ${opacity})`;
                    this.ctx.lineWidth = 1;
                    this.ctx.stroke();
                }
            }
        }
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.betSecureApp = new BetSecureApp();
});

// Utility functions for security
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `fixed top-4 right-4 p-4 rounded-lg z-50 transition-all duration-300 ${
        type === 'success' ? 'bg-success-green/20 border border-success-green/50 text-success-green' :
        type === 'error' ? 'bg-error-red/20 border border-error-red/50 text-error-red' :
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