// API Documentation functionality for BetSecure Pro
class APIDocs {
    constructor() {
        this.isInitialized = false;
        this.currentRequest = null;
        
        this.init();
    }

    async init() {
        try {
            // Verify authentication
            if (!this.checkAuthentication()) {
                return;
            }
            
            // Setup event listeners
            this.setupEventListeners();
            
            // Initialize animations
            this.initAnimations();
            
            this.isInitialized = true;
            
        } catch (error) {
            console.error('API Docs initialization failed:', error);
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

        return true;
    }

    setupEventListeners() {
        // Send request button
        document.getElementById('send-request').addEventListener('click', () => {
            this.sendAPIRequest();
        });

        // Copy response button
        document.getElementById('copy-response').addEventListener('click', () => {
            this.copyResponse();
        });

        // Endpoint selection
        document.getElementById('api-endpoint').addEventListener('change', (e) => {
            this.updateParameters(e.target.value);
        });

        // Logout button
        document.getElementById('logout-btn').addEventListener('click', () => {
            this.handleLogout();
        });
    }

    updateParameters(endpoint) {
        const paramsTextarea = document.getElementById('api-params');
        
        const defaultParams = {
            '/fixtures': '{"sport": "football", "league": "39", "live": true}',
            '/odds': '{"fixture": "1", "bookmaker": "bet365"}',
            '/leagues': '{"sport": "football", "active": true}',
            '/teams': '{"league": "39", "search": "manchester"}',
            '/standings': '{"league": "39", "season": "2024"}',
            '/statistics': '{"fixture": "1", "type": "match"}'
        };
        
        paramsTextarea.value = defaultParams[endpoint] || '{}';
    }

    async sendAPIRequest() {
        const method = document.getElementById('http-method').value;
        const endpoint = document.getElementById('api-endpoint').value;
        const params = document.getElementById('api-params').value;
        
        // Update UI to loading state
        this.setLoadingState(true);
        
        try {
            // Parse parameters
            let parameters = {};
            try {
                parameters = params ? JSON.parse(params) : {};
            } catch (e) {
                throw new Error('Invalid JSON parameters');
            }
            
            // Simulate API request
            const startTime = Date.now();
            const response = await this.simulateAPIRequest(method, endpoint, parameters);
            const endTime = Date.now();
            const responseTime = endTime - startTime;
            
            // Update response display
            this.displayResponse(response, responseTime);
            
            // Log API call
            this.logAPIRequest(method, endpoint, parameters, response, responseTime);
            
        } catch (error) {
            this.displayError(error.message);
        } finally {
            this.setLoadingState(false);
        }
    }

    async simulateAPIRequest(method, endpoint, parameters) {
        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, Math.random() * 800 + 200));
        
        // Generate mock response based on endpoint
        const mockResponse = this.generateMockResponse(endpoint, parameters);
        
        return {
            success: true,
            status: 200,
            data: mockResponse,
            timestamp: new Date().toISOString()
        };
    }

    generateMockResponse(endpoint, parameters) {
        switch (endpoint) {
            case '/fixtures':
                return this.generateFixturesResponse(parameters);
            case '/odds':
                return this.generateOddsResponse(parameters);
            case '/leagues':
                return this.generateLeaguesResponse(parameters);
            case '/teams':
                return this.generateTeamsResponse(parameters);
            case '/standings':
                return this.generateStandingsResponse(parameters);
            case '/statistics':
                return this.generateStatisticsResponse(parameters);
            default:
                return { message: 'Endpoint not implemented' };
        }
    }

    generateFixturesResponse(params) {
        const sport = params.sport || 'football';
        const isLive = params.live || false;
        
        const fixtures = [
            {
                id: Math.floor(Math.random() * 100000) + 1,
                sport: sport,
                homeTeam: this.getRandomTeam(sport),
                awayTeam: this.getRandomTeam(sport),
                status: isLive ? 'LIVE' : 'SCHEDULED',
                score: isLive ? `${Math.floor(Math.random() * 4)}-${Math.floor(Math.random() * 4)}` : null,
                time: isLive ? `${Math.floor(Math.random() * 90)}'` : '19:30',
                date: new Date().toISOString().split('T')[0],
                odds: {
                    home: (Math.random() * 3 + 1.5).toFixed(2),
                    draw: sport !== 'basketball' ? (Math.random() * 2 + 3).toFixed(2) : null,
                    away: (Math.random() * 3 + 1.5).toFixed(2)
                }
            }
        ];
        
        return { fixtures, count: fixtures.length };
    }

    generateOddsResponse(params) {
        const bookmakers = ['Bet365', 'William Hill', 'Pinnacle', 'Betfair'];
        const markets = ['Match Winner', 'Over/Under 2.5', 'Both Teams to Score'];
        
        const odds = bookmakers.map(bookmaker => ({
            bookmaker: bookmaker,
            market: markets[Math.floor(Math.random() * markets.length)],
            odds: {
                home: (Math.random() * 3 + 1.5).toFixed(2),
                draw: (Math.random() * 2 + 3).toFixed(2),
                away: (Math.random() * 3 + 1.5).toFixed(2)
            },
            lastUpdate: new Date().toISOString()
        }));
        
        return { odds };
    }

    generateLeaguesResponse(params) {
        const sports = params.sport ? [params.sport] : ['football', 'basketball', 'tennis'];
        
        const leagues = [];
        sports.forEach(sport => {
            const sportLeagues = this.getLeaguesForSport(sport);
            leagues.push(...sportLeagues);
        });
        
        return { leagues: leagues.slice(0, 10) };
    }

    generateTeamsResponse(params) {
        const teams = [];
        for (let i = 1; i <= 20; i++) {
            teams.push({
                id: i,
                name: `Team ${i}`,
                country: 'Country',
                founded: 1900 + Math.floor(Math.random() * 100),
                logo: `https://media.api-sports.io/teams/${i}.png`
            });
        }
        
        return { teams };
    }

    generateStandingsResponse(params) {
        const standings = [];
        for (let i = 1; i <= 10; i++) {
            standings.push({
                position: i,
                team: `Team ${i}`,
                played: Math.floor(Math.random() * 20) + 10,
                wins: Math.floor(Math.random() * 15) + 5,
                draws: Math.floor(Math.random() * 8),
                losses: Math.floor(Math.random() * 10),
                goalsFor: Math.floor(Math.random() * 40) + 20,
                goalsAgainst: Math.floor(Math.random() * 35) + 15,
                points: Math.floor(Math.random() * 50) + 20,
                form: this.generateRecentForm()
            });
        }
        
        return { standings };
    }

    generateStatisticsResponse(params) {
        return {
            statistics: {
                shots: { home: Math.floor(Math.random() * 20), away: Math.floor(Math.random() * 20) },
                shotsOnTarget: { home: Math.floor(Math.random() * 10), away: Math.floor(Math.random() * 10) },
                possession: { home: Math.floor(Math.random() * 100), away: Math.floor(Math.random() * 100) },
                passes: { home: Math.floor(Math.random() * 500), away: Math.floor(Math.random() * 500) },
                fouls: { home: Math.floor(Math.random() * 20), away: Math.floor(Math.random() * 20) },
                yellowCards: { home: Math.floor(Math.random() * 5), away: Math.floor(Math.random() * 5) },
                redCards: { home: Math.floor(Math.random() * 2), away: Math.floor(Math.random() * 2) }
            }
        };
    }

    getRandomTeam(sport) {
        const teams = {
            football: ['Manchester United', 'Liverpool', 'Real Madrid', 'Barcelona', 'Bayern Munich'],
            basketball: ['Lakers', 'Warriors', 'Nets', 'Bucks', 'Celtics'],
            tennis: ['Player A', 'Player B', 'Player C', 'Player D'],
            esports: ['Team Liquid', 'Fnatic', 'G2 Esports', 'FaZe Clan']
        };
        
        const sportTeams = teams[sport] || teams.football;
        return sportTeams[Math.floor(Math.random() * sportTeams.length)];
    }

    getLeaguesForSport(sport) {
        const leagues = {
            football: [
                { id: 39, name: 'Premier League', country: 'England' },
                { id: 140, name: 'La Liga', country: 'Spain' },
                { id: 78, name: 'Bundesliga', country: 'Germany' },
                { id: 135, name: 'Serie A', country: 'Italy' }
            ],
            basketball: [
                { id: 12, name: 'NBA', country: 'USA' },
                { id: 13, name: 'EuroLeague', country: 'Europe' }
            ],
            tennis: [
                { id: 1, name: 'ATP Tour', country: 'International' },
                { id: 2, name: 'WTA Tour', country: 'International' }
            ]
        };
        
        return leagues[sport] || [];
    }

    generateRecentForm() {
        const results = ['W', 'D', 'L'];
        return Array.from({ length: 5 }, () => results[Math.floor(Math.random() * results.length)]).join('');
    }

    displayResponse(response, responseTime) {
        // Update status
        document.getElementById('response-status').textContent = `200 OK`;
        document.getElementById('response-status').className = 'text-success-green font-mono';
        document.getElementById('response-time').textContent = `${responseTime}ms`;
        
        // Format and display response
        const responseBody = document.getElementById('response-body');
        responseBody.innerHTML = `<pre><code>${this.syntaxHighlight(JSON.stringify(response, null, 2))}</code></pre>`;
        
        // Store current response for copying
        this.currentRequest = {
            response: response,
            responseTime: responseTime
        };
    }

    displayError(message) {
        document.getElementById('response-status').textContent = 'Error';
        document.getElementById('response-status').className = 'text-error-red font-mono';
        document.getElementById('response-time').textContent = '0ms';
        
        const responseBody = document.getElementById('response-body');
        responseBody.innerHTML = `<div class="text-error-red">${message}</div>`;
    }

    setLoadingState(loading) {
        const button = document.getElementById('send-request');
        const buttonText = loading ? 'SENDING...' : 'SEND REQUEST';
        
        button.textContent = buttonText;
        button.disabled = loading;
        
        if (loading) {
            button.classList.add('opacity-50', 'cursor-not-allowed');
        } else {
            button.classList.remove('opacity-50', 'cursor-not-allowed');
        }
    }

    copyResponse() {
        if (!this.currentRequest || !this.currentRequest.response) {
            this.showNotification('No response to copy', 'error');
            return;
        }
        
        const responseText = JSON.stringify(this.currentRequest.response, null, 2);
        
        navigator.clipboard.writeText(responseText).then(() => {
            this.showNotification('Response copied to clipboard!', 'success');
        }).catch(() => {
            this.showNotification('Failed to copy response', 'error');
        });
    }

    logAPIRequest(method, endpoint, parameters, response, responseTime) {
        const logEntry = {
            timestamp: new Date().toISOString(),
            method,
            endpoint,
            parameters,
            responseTime,
            status: response.success ? 'success' : 'error'
        };
        
        // Store in localStorage for analytics
        const apiLog = JSON.parse(localStorage.getItem('apiLog') || '[]');
        apiLog.unshift(logEntry);
        
        // Keep only last 50 entries
        if (apiLog.length > 50) {
            apiLog.splice(50);
        }
        
        localStorage.setItem('apiLog', JSON.stringify(apiLog));
    }

    syntaxHighlight(json) {
        json = json.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        return json.replace(
            /("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g,
            function (match) {
                let cls = 'text-neon-blue';
                if (/^"/.test(match)) {
                    if (/:$/.test(match)) {
                        cls = 'text-electric-blue';
                        match = match.replace(/"$/, '"<span class="text-gray-300">:</span>');
                    } else {
                        cls = 'text-success-green';
                    }
                } else if (/true|false/.test(match)) {
                    cls = 'text-warning-orange';
                } else if (/null/.test(match)) {
                    cls = 'text-gray-500';
                }
                return `<span class="${cls}">${match}</span>`;
            }
        );
    }

    initAnimations() {
        // Animate endpoint cards
        anime({
            targets: '.endpoint-card',
            opacity: [0, 1],
            translateY: [30, 0],
            duration: 800,
            delay: anime.stagger(200),
            easing: 'easeOutQuad'
        });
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
                reason: 'User initiated logout from API docs'
            });
        }
        
        // Redirect to login
        window.location.href = 'index.html';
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

// Initialize API docs when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Check if user is authenticated
    const isAuthenticated = localStorage.getItem('isAuthenticated');
    const storedFingerprint = localStorage.getItem('storedDeviceFingerprint');
    const currentFingerprint = localStorage.getItem('deviceFingerprint');

    if (isAuthenticated !== 'true' || !storedFingerprint || storedFingerprint !== currentFingerprint) {
        window.location.href = 'index.html';
        return;
    }
    
    window.apiDocs = new APIDocs();
});