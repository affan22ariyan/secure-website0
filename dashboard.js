// Dashboard functionality for BetSecure Pro
class Dashboard {
    constructor() {
        this.isInitialized = false;
        this.currentSport = 'football';
        this.matches = [];
        this.oddsChart = null;
        this.sessionStartTime = Date.now();
        this.apiCallCount = 0;
        
        this.init();
    }

    async init() {
        try {
            this.showLoadingOverlay();
            
            // Verify authentication
            if (!this.checkAuthentication()) {
                return;
            }
            
            // Initialize dashboard components
            this.setupEventListeners();
            this.updateSessionTimer();
            this.loadSecurityLog();
            this.initializeOddsChart();
            
            // Load initial data
            await this.loadSportsData();
            this.startRealTimeUpdates();
            
            this.hideLoadingOverlay();
            this.isInitialized = true;
            
        } catch (error) {
            console.error('Dashboard initialization failed:', error);
            this.showError('Failed to initialize dashboard');
        }
    }

    checkAuthentication() {
        const isAuthenticated = localStorage.getItem('isAuthenticated');
        const storedFingerprint = localStorage.getItem('storedDeviceFingerprint');
        const currentFingerprint = localStorage.getItem('deviceFingerprint');

        if (isAuthenticated !== 'true' || !storedFingerprint || storedFingerprint !== currentFingerprint) {
            // Invalid session or device mismatch - redirect to login
            window.location.href = 'index.html';
            return false;
        }

        // Show a short device summary in the nav (platform) instead of any IP info
        try {
            const parsed = JSON.parse(storedFingerprint);
            document.getElementById('bound-ip').textContent = parsed.platform || 'DEVICE BOUND';
        } catch (e) {
            document.getElementById('bound-ip').textContent = 'DEVICE BOUND';
        }

        return true;
    }

    showLoadingOverlay() {
        document.getElementById('loading-overlay').classList.remove('hidden');
    }

    hideLoadingOverlay() {
        document.getElementById('loading-overlay').classList.add('hidden');
    }

    setupEventListeners() {
        // Sport tab switching
        document.querySelectorAll('.sport-tab').forEach(tab => {
            tab.addEventListener('click', (e) => {
                this.switchSport(e.target.dataset.sport);
            });
        });

        // Logout button
        document.getElementById('logout-btn').addEventListener('click', () => {
            this.handleLogout();
        });

        // Quick action buttons
        document.querySelectorAll('.data-card button').forEach(button => {
            button.addEventListener('click', (e) => {
                this.handleQuickAction(e.target.textContent.trim());
            });
        });
    }

    switchSport(sport) {
        // Update active tab
        document.querySelectorAll('.sport-tab').forEach(tab => {
            tab.classList.remove('active', 'bg-neon-blue/20', 'border-neon-blue', 'text-neon-blue');
            tab.classList.add('bg-dark-blue/50', 'border-gray-600', 'text-gray-400');
        });
        
        const activeTab = document.querySelector(`[data-sport="${sport}"]`);
        activeTab.classList.remove('bg-dark-blue/50', 'border-gray-600', 'text-gray-400');
        activeTab.classList.add('active', 'bg-neon-blue/20', 'border-neon-blue', 'text-neon-blue');
        
        this.currentSport = sport;
        this.loadSportsData();
    }

    async loadSportsData() {
        try {
            const matches = await this.fetchSportsData(this.currentSport);
            this.displayMatches(matches);
            this.updateApiCallCount();
        } catch (error) {
            console.error('Failed to load sports data:', error);
            this.displayError('Failed to load sports data');
        }
    }

    async fetchSportsData(sport) {
        // Simulate API calls with mock data
        await new Promise(resolve => setTimeout(resolve, 500));
        
        const mockData = this.generateMockSportsData(sport);
        return mockData;
    }

    generateMockSportsData(sport) {
        const sportsData = {
            football: [
                {
                    id: 1,
                    homeTeam: 'Manchester United',
                    awayTeam: 'Liverpool',
                    homeScore: 2,
                    awayScore: 1,
                    time: '75\'',
                    status: 'live',
                    odds: { home: 1.85, draw: 3.4, away: 4.2 },
                    lastUpdate: Date.now()
                },
                {
                    id: 2,
                    homeTeam: 'Real Madrid',
                    awayTeam: 'Barcelona',
                    homeScore: 0,
                    awayScore: 0,
                    time: '30\'',
                    status: 'live',
                    odds: { home: 2.1, draw: 3.2, away: 3.6 },
                    lastUpdate: Date.now()
                },
                {
                    id: 3,
                    homeTeam: 'Bayern Munich',
                    awayTeam: 'PSG',
                    homeScore: null,
                    awayScore: null,
                    time: 'Tomorrow 20:00',
                    status: 'upcoming',
                    odds: { home: 1.9, draw: 3.5, away: 4.0 },
                    lastUpdate: Date.now()
                }
            ],
            basketball: [
                {
                    id: 4,
                    homeTeam: 'Lakers',
                    awayTeam: 'Warriors',
                    homeScore: 108,
                    awayScore: 112,
                    time: 'Q4 2:30',
                    status: 'live',
                    odds: { home: 1.95, away: 1.85 },
                    lastUpdate: Date.now()
                },
                {
                    id: 5,
                    homeTeam: 'Nets',
                    awayTeam: 'Bucks',
                    homeScore: null,
                    awayScore: null,
                    time: 'Today 19:30',
                    status: 'upcoming',
                    odds: { home: 2.2, away: 1.65 },
                    lastUpdate: Date.now()
                }
            ],
            tennis: [
                {
                    id: 6,
                    homeTeam: 'Djokovic',
                    awayTeam: 'Nadal',
                    homeScore: '6-4, 3-2',
                    awayScore: '',
                    time: 'Set 2',
                    status: 'live',
                    odds: { home: 1.45, away: 2.8 },
                    lastUpdate: Date.now()
                }
            ],
            esports: [
                {
                    id: 7,
                    homeTeam: 'Team Liquid',
                    awayTeam: 'Fnatic',
                    homeScore: 1,
                    awayScore: 1,
                    time: 'Map 3',
                    status: 'live',
                    odds: { home: 1.75, away: 2.1 },
                    lastUpdate: Date.now()
                }
            ]
        };

        return sportsData[sport] || [];
    }

    displayMatches(matches) {
        const container = document.getElementById('matches-container');
        container.innerHTML = '';

        matches.forEach(match => {
            const matchElement = this.createMatchElement(match);
            container.appendChild(matchElement);
        });

        // Animate match cards
        anime({
            targets: '.match-card',
            opacity: [0, 1],
            translateY: [20, 0],
            duration: 500,
            delay: anime.stagger(100),
            easing: 'easeOutQuad'
        });
    }

    createMatchElement(match) {
        const card = document.createElement('div');
        card.className = 'match-card data-card rounded-lg p-4';
        
        const statusColor = match.status === 'live' ? 'text-success-green' : 'text-gray-400';
        const liveIndicator = match.status === 'live' ? '<div class="w-2 h-2 bg-success-green rounded-full live-indicator"></div>' : '';
        
        card.innerHTML = `
            <div class="flex items-center justify-between mb-3">
                <div class="flex items-center space-x-2">
                    ${liveIndicator}
                    <span class="${statusColor} text-sm font-medium">${match.status.toUpperCase()}</span>
                    <span class="text-gray-400 text-sm">${match.time}</span>
                </div>
                <div class="text-xs text-gray-500">${new Date(match.lastUpdate).toLocaleTimeString()}</div>
            </div>
            
            <div class="flex items-center justify-between mb-4">
                <div class="flex-1">
                    <div class="text-lg font-semibold">${match.homeTeam}</div>
                    <div class="text-lg font-semibold">${match.awayTeam}</div>
                </div>
                <div class="text-right">
                    <div class="text-2xl font-bold text-neon-blue">${match.homeScore !== null ? match.homeScore : '-'}</div>
                    <div class="text-2xl font-bold text-neon-blue">${match.awayScore !== null ? match.awayScore : '-'}</div>
                </div>
            </div>
            
            <div class="grid grid-cols-3 gap-2 text-sm">
                <div class="bg-dark-blue/30 rounded p-2 text-center">
                    <div class="text-gray-400 text-xs">1</div>
                    <div class="text-neon-blue font-mono">${match.odds.home}</div>
                </div>
                ${match.odds.draw ? `
                <div class="bg-dark-blue/30 rounded p-2 text-center">
                    <div class="text-gray-400 text-xs">X</div>
                    <div class="text-neon-blue font-mono">${match.odds.draw}</div>
                </div>
                ` : ''}
                <div class="bg-dark-blue/30 rounded p-2 text-center">
                    <div class="text-gray-400 text-xs">2</div>
                    <div class="text-neon-blue font-mono">${match.odds.away}</div>
                </div>
            </div>
        `;
        
        return card;
    }

    initializeOddsChart() {
        const chartContainer = document.getElementById('odds-chart');
        this.oddsChart = echarts.init(chartContainer);
        
        const option = {
            backgroundColor: 'transparent',
            grid: {
                left: '3%',
                right: '4%',
                bottom: '3%',
                containLabel: true
            },
            xAxis: {
                type: 'category',
                data: ['00:00', '00:15', '00:30', '00:45', '01:00', '01:15', '01:30', '01:45'],
                axisLine: { lineStyle: { color: '#00FFFF' } },
                axisLabel: { color: '#ffffff' }
            },
            yAxis: {
                type: 'value',
                axisLine: { lineStyle: { color: '#00FFFF' } },
                axisLabel: { color: '#ffffff' },
                splitLine: { lineStyle: { color: 'rgba(0, 255, 255, 0.1)' } }
            },
            series: [
                {
                    name: 'Home Odds',
                    type: 'line',
                    data: [2.1, 2.0, 1.9, 1.85, 1.9, 1.95, 1.85, 1.8],
                    lineStyle: { color: '#00FF41', width: 2 },
                    itemStyle: { color: '#00FF41' },
                    symbol: 'circle',
                    symbolSize: 6
                },
                {
                    name: 'Away Odds',
                    type: 'line',
                    data: [3.5, 3.6, 3.8, 4.0, 3.9, 3.7, 4.2, 4.5],
                    lineStyle: { color: '#FF073A', width: 2 },
                    itemStyle: { color: '#FF073A' },
                    symbol: 'circle',
                    symbolSize: 6
                }
            ],
            tooltip: {
                trigger: 'axis',
                backgroundColor: 'rgba(0, 31, 63, 0.9)',
                borderColor: '#00FFFF',
                textStyle: { color: '#ffffff' }
            },
            legend: {
                data: ['Home Odds', 'Away Odds'],
                textStyle: { color: '#ffffff' },
                top: 10
            }
        };
        
        this.oddsChart.setOption(option);
        
        // Resize chart on window resize
        window.addEventListener('resize', () => {
            this.oddsChart.resize();
        });
    }

    updateSessionTimer() {
        const updateTimer = () => {
            const elapsed = Date.now() - this.sessionStartTime;
            const hours = Math.floor(elapsed / 3600000);
            const minutes = Math.floor((elapsed % 3600000) / 60000);
            const seconds = Math.floor((elapsed % 60000) / 1000);
            
            document.getElementById('session-time').textContent = 
                `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        };
        
        updateTimer();
        setInterval(updateTimer, 1000);
    }

    updateApiCallCount() {
        this.apiCallCount++;
        document.getElementById('api-calls').textContent = this.apiCallCount.toLocaleString();
        
        // Update total requests
        const currentTotal = parseInt(document.getElementById('total-requests').textContent.replace(',', ''));
        document.getElementById('total-requests').textContent = (currentTotal + 1).toLocaleString();
    }

    loadSecurityLog() {
        const securityLog = JSON.parse(localStorage.getItem('securityLog') || '[]');
        const container = document.getElementById('security-log');
        
        container.innerHTML = '';
        
        // Display last 5 security events
        securityLog.slice(0, 5).forEach(event => {
            const eventElement = document.createElement('div');
            eventElement.className = 'text-xs p-2 bg-dark-blue/30 rounded border-l-2 border-neon-blue';
            
            const time = new Date(event.timestamp).toLocaleTimeString();
            const typeColor = event.type === 'SUCCESSFUL_LOGIN' ? 'text-success-green' : 
                             event.type === 'FAILED_LOGIN' ? 'text-error-red' : 'text-neon-blue';
            
            eventElement.innerHTML = `
                <div class="${typeColor} font-medium">${event.type}</div>
                <div class="text-gray-400">${time}</div>
                <div class="text-gray-300 truncate">${event.details.reason || 'Security event'}</div>
            `;
            
            container.appendChild(eventElement);
        });
    }

    startRealTimeUpdates() {
        // Update matches every 30 seconds
        setInterval(() => {
            this.loadSportsData();
        }, 30000);
        
        // Update market feed every 10 seconds
        setInterval(() => {
            this.updateMarketFeed();
        }, 10000);
        
        // Update odds chart every 60 seconds
        setInterval(() => {
            this.updateOddsChart();
        }, 60000);
    }

    updateMarketFeed() {
        const marketUpdates = [
            'Odds updated for Man Utd vs Liverpool',
            'New match added: Arsenal vs Chelsea',
            'Live score updated: Real Madrid 2-1 Barcelona',
            'Market suspended due to goal',
            'Odds movement detected in NBA games'
        ];
        
        const container = document.getElementById('market-feed');
        const update = marketUpdates[Math.floor(Math.random() * marketUpdates.length)];
        const time = new Date().toLocaleTimeString();
        
        const updateElement = document.createElement('div');
        updateElement.className = 'p-2 bg-dark-blue/20 rounded text-xs border-l-2 border-neon-blue';
        updateElement.innerHTML = `
            <div class="text-neon-blue font-medium">${time}</div>
            <div class="text-gray-300">${update}</div>
        `;
        
        container.insertBefore(updateElement, container.firstChild);
        
        // Keep only last 5 updates
        while (container.children.length > 5) {
            container.removeChild(container.lastChild);
        }
    }

    updateOddsChart() {
        if (!this.oddsChart) return;
        
        // Simulate odds movement
        const currentOption = this.oddsChart.getOption();
        const newData = currentOption.series[0].data.map(value => 
            Math.max(1.1, value + (Math.random() - 0.5) * 0.2)
        );
        
        currentOption.series[0].data = newData;
        this.oddsChart.setOption(currentOption);
    }

    handleLogout() {
        // Clear session data
        localStorage.removeItem('isAuthenticated');
        localStorage.removeItem('secureSession');
        // Do not remove stored device binding on logout (policy: single-device binding remains)
        
        // Log security event
        if (window.securitySystem) {
            window.securitySystem.logSecurityEvent('USER_LOGOUT', {
                username: 'admin35998',
                reason: 'User initiated logout'
            });
        }
        
        // Redirect to login
        window.location.href = 'index.html';
    }

    handleQuickAction(action) {
        switch (action) {
            case 'API Documentation':
                window.location.href = 'api-docs.html';
                break;
            case 'Security Settings':
                window.location.href = 'settings.html';
                break;
            case 'Export Data':
                this.exportData();
                break;
            default:
                this.showNotification('Feature coming soon!', 'info');
        }
    }

    exportData() {
        const data = {
            sessionStart: new Date(this.sessionStartTime).toISOString(),
            apiCalls: this.apiCallCount,
            sportsData: this.matches,
            securityLog: JSON.parse(localStorage.getItem('securityLog') || '[]')
        };
        
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = `betsecure-export-${Date.now()}.json`;
        a.click();
        
        URL.revokeObjectURL(url);
        this.showNotification('Data exported successfully!', 'success');
    }

    showError(message) {
        this.showNotification(message, 'error');
    }

    showNotification(message, type = 'info') {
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
}

// Initialize dashboard when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Check if user is authenticated before loading dashboard
    const isAuthenticated = localStorage.getItem('isAuthenticated');
    const storedFingerprint = localStorage.getItem('storedDeviceFingerprint');
    const currentFingerprint = localStorage.getItem('deviceFingerprint');

    if (isAuthenticated !== 'true' || !storedFingerprint || storedFingerprint !== currentFingerprint) {
        window.location.href = 'index.html';
        return;
    }
    
    window.dashboard = new Dashboard();
});