// API Integration for BetSecure Pro
class APIIntegration {
    constructor() {
        this.baseUrls = {
            apiSports: 'https://v3.football.api-sports.io',
            sportmonks: 'https://api.sportmonks.com/v3',
            theSportsDB: 'https://www.thesportsdb.com/api/v1/json/1'
        };
        
        this.apiKeys = {
            // In production, these would be securely stored
            apiSports: 'demo-key',
            sportmonks: 'demo-key',
            theSportsDB: 'demo-key'
        };
        
        this.rateLimits = {
            apiSports: { max: 100, current: 0, window: 3600000 }, // 100 per hour
            sportmonks: { max: 50, current: 0, window: 3600000 }, // 50 per hour
            theSportsDB: { max: 25, current: 0, window: 3600000 } // 25 per hour
        };
        
        this.cache = new Map();
        this.cacheTimeout = 5 * 60 * 1000; // 5 minutes
        
        this.init();
    }

    init() {
        this.setupRateLimitReset();
        this.loadMockData();
    }

    // Setup rate limit reset intervals
    setupRateLimitReset() {
        setInterval(() => {
            this.resetRateLimits();
        }, 3600000); // Reset every hour
    }

    // Reset all rate limits
    resetRateLimits() {
        Object.keys(this.rateLimits).forEach(api => {
            this.rateLimits[api].current = 0;
        });
    }

    // Check if API call is within rate limits
    checkRateLimit(api) {
        const limit = this.rateLimits[api];
        if (limit.current >= limit.max) {
            return false;
        }
        limit.current++;
        return true;
    }

    // Make API request with security and rate limiting
    async makeRequest(url, options = {}) {
        try {
            // Security check
            if (!window.securitySystem || !window.securitySystem.verifySession().valid) {
                throw new Error('Security validation failed');
            }

            // Simulate API delay
            await new Promise(resolve => setTimeout(resolve, Math.random() * 500 + 200));

            // Return mock data for demo
            return this.getMockResponse(url);

        } catch (error) {
            console.error('API request failed:', error);
            throw error;
        }
    }

    // Get mock response data
    getMockResponse(url) {
        if (url.includes('football')) {
            return this.getMockFootballData();
        } else if (url.includes('basketball')) {
            return this.getMockBasketballData();
        } else if (url.includes('tennis')) {
            return this.getMockTennisData();
        } else if (url.includes('esports')) {
            return this.getMockEsportsData();
        }
        
        return { success: false, message: 'No data available' };
    }

    // Mock football data
    getMockFootballData() {
        return {
            success: true,
            data: {
                leagues: [
                    { id: 39, name: 'Premier League', country: 'England' },
                    { id: 140, name: 'La Liga', country: 'Spain' },
                    { id: 78, name: 'Bundesliga', country: 'Germany' }
                ],
                fixtures: [
                    {
                        id: 1,
                        homeTeam: { name: 'Manchester United', logo: 'https://media.api-sports.io/football/teams/33.png' },
                        awayTeam: { name: 'Liverpool', logo: 'https://media.api-sports.io/football/teams/40.png' },
                        goals: { home: 2, away: 1 },
                        fixture: { status: { short: 'LIVE', elapsed: 75 } },
                        odds: [
                            { name: 'Match Winner', values: [
                                { value: 'Home', odd: '1.85' },
                                { value: 'Draw', odd: '3.40' },
                                { value: 'Away', odd: '4.20' }
                            ]}
                        ]
                    }
                ]
            }
        };
    }

    // Mock basketball data
    getMockBasketballData() {
        return {
            success: true,
            data: {
                leagues: [
                    { id: 12, name: 'NBA', country: 'USA' },
                    { id: 13, name: 'EuroLeague', country: 'Europe' }
                ],
                games: [
                    {
                        id: 1,
                        homeTeam: { name: 'Lakers', logo: 'https://media.api-sports.io/basketball/teams/27.png' },
                        awayTeam: { name: 'Warriors', logo: 'https://media.api-sports.io/basketball/teams/15.png' },
                        scores: { home: 108, away: 112 },
                        status: { short: 'LIVE', timer: 'Q4 2:30' },
                        odds: [
                            { name: 'Match Winner', values: [
                                { value: 'Home', odd: '1.95' },
                                { value: 'Away', odd: '1.85' }
                            ]}
                        ]
                    }
                ]
            }
        };
    }

    // Mock tennis data
    getMockTennisData() {
        return {
            success: true,
            data: {
                tournaments: [
                    { id: 1, name: 'Wimbledon', country: 'England' },
                    { id: 2, name: 'US Open', country: 'USA' }
                ],
                matches: [
                    {
                        id: 1,
                        homePlayer: { name: 'Novak Djokovic', rank: 1 },
                        awayPlayer: { name: 'Rafael Nadal', rank: 2 },
                        score: { home: '6-4, 3-2', away: '' },
                        status: { short: 'LIVE', current_set: 2 },
                        odds: [
                            { name: 'Match Winner', values: [
                                { value: 'Home', odd: '1.45' },
                                { value: 'Away', odd: '2.80' }
                            ]}
                        ]
                    }
                ]
            }
        };
    }

    // Mock esports data
    getMockEsportsData() {
        return {
            success: true,
            data: {
                tournaments: [
                    { id: 1, name: 'CS:GO Major', game: 'Counter-Strike' },
                    { id: 2, name: 'LoL Worlds', game: 'League of Legends' }
                ],
                matches: [
                    {
                        id: 1,
                        homeTeam: { name: 'Team Liquid', logo: 'https://media.api-sports.io/esports/teams/1.png' },
                        awayTeam: { name: 'Fnatic', logo: 'https://media.api-sports.io/esports/teams/2.png' },
                        scores: { home: 1, away: 1 },
                        status: { short: 'LIVE', map: 'Dust2' },
                        odds: [
                            { name: 'Match Winner', values: [
                                { value: 'Home', odd: '1.75' },
                                { value: 'Away', odd: '2.10' }
                            ]}
                        ]
                    }
                ]
            }
        };
    }

    // Load mock data for dashboard
    loadMockData() {
        // This would be called to populate initial dashboard data
        return {
            football: this.getMockFootballData(),
            basketball: this.getMockBasketballData(),
            tennis: this.getMockTennisData(),
            esports: this.getMockEsportsData()
        };
    }

    // Get live odds with real-time updates
    async getLiveOdds(sport, matchId) {
        try {
            // Check cache first
            const cacheKey = `odds_${sport}_${matchId}`;
            const cached = this.cache.get(cacheKey);
            
            if (cached && Date.now() - cached.timestamp < this.cacheTimeout) {
                return cached.data;
            }

            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 200));
            
            const odds = this.generateMockOdds(sport);
            
            // Cache the result
            this.cache.set(cacheKey, {
                data: odds,
                timestamp: Date.now()
            });
            
            return odds;

        } catch (error) {
            console.error('Failed to get live odds:', error);
            throw error;
        }
    }

    // Generate mock odds
    generateMockOdds(sport) {
        const baseOdds = {
            home: Math.random() * 3 + 1.5,
            draw: Math.random() * 2 + 3,
            away: Math.random() * 3 + 1.5
        };
        
        // Add some variation
        return {
            home: (baseOdds.home + (Math.random() - 0.5) * 0.2).toFixed(2),
            draw: sport !== 'basketball' ? (baseOdds.draw + (Math.random() - 0.5) * 0.3).toFixed(2) : null,
            away: (baseOdds.away + (Math.random() - 0.5) * 0.2).toFixed(2),
            lastUpdate: Date.now()
        };
    }

    // Get historical data
    async getHistoricalData(sport, team, days = 30) {
        try {
            // Simulate historical data
            const historicalData = [];
            const now = Date.now();
            
            for (let i = days; i >= 0; i--) {
                const date = new Date(now - (i * 24 * 60 * 60 * 1000));
                historicalData.push({
                    date: date.toISOString().split('T')[0],
                    wins: Math.floor(Math.random() * 5),
                    losses: Math.floor(Math.random() * 3),
                    goalsFor: Math.floor(Math.random() * 10),
                    goalsAgainst: Math.floor(Math.random() * 8)
                });
            }
            
            return historicalData;
        } catch (error) {
            console.error('Failed to get historical data:', error);
            throw error;
        }
    }

    // Get team statistics
    async getTeamStats(sport, teamId) {
        try {
            // Mock team statistics
            return {
                teamId: teamId,
                sport: sport,
                season: '2024',
                stats: {
                    wins: Math.floor(Math.random() * 20) + 10,
                    losses: Math.floor(Math.random() * 15) + 5,
                    draws: sport !== 'basketball' ? Math.floor(Math.random() * 10) : 0,
                    goalsFor: Math.floor(Math.random() * 50) + 30,
                    goalsAgainst: Math.floor(Math.random() * 40) + 20,
                    points: Math.floor(Math.random() * 100) + 50,
                    form: this.generateFormData()
                }
            };
        } catch (error) {
            console.error('Failed to get team stats:', error);
            throw error;
        }
    }

    // Generate form data (last 5 matches)
    generateFormData() {
        const results = ['W', 'D', 'L'];
        return Array.from({ length: 5 }, () => results[Math.floor(Math.random() * results.length)]);
    }

    // Get league standings
    async getLeagueStandings(sport, leagueId) {
        try {
            // Mock league standings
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
                    points: Math.floor(Math.random() * 50) + 20
                });
            }
            
            return standings;
        } catch (error) {
            console.error('Failed to get league standings:', error);
            throw error;
        }
    }

    // Clear cache
    clearCache() {
        this.cache.clear();
    }

    // Get API usage statistics
    getAPIStats() {
        return {
            rateLimits: this.rateLimits,
            cacheSize: this.cache.size,
            totalRequests: Object.values(this.rateLimits).reduce((sum, limit) => sum + limit.current, 0)
        };
    }
}

// Initialize API integration
document.addEventListener('DOMContentLoaded', () => {
    window.apiIntegration = new APIIntegration();
});

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = APIIntegration;
}