
class AICoach {
    constructor(game) {
        this.game = game;
        this.playstyleProfile = {
            aggressiveness: 0,
            reactivity: 0,
            consistency: 0,
            skillLevel: 'beginner'
        };
        this.observations = [];
        this.tips = [];
        this.updateInterval = setInterval(() => this.analyzeAndCoach(), 2000);
    }

    analyzeAndCoach() {
        if (!this.game.gameRunning) return;

        const stats = this.game.getGameStats();
        
        // Calculate metrics
        const winRate = stats.totalGames > 0 ? (stats.wins / stats.totalGames * 100).toFixed(1) : 0;
        const avgReaction = stats.reactionTimes.length > 0 
            ? (stats.reactionTimes.reduce((a, b) => a + b) / stats.reactionTimes.length).toFixed(0)
            : 0;

        // Update UI stats
        document.getElementById('winRate').textContent = winRate + '%';
        document.getElementById('avgReaction').textContent = avgReaction + 'ms';
        document.getElementById('paddleHits').textContent = stats.ballHits;

        // Analyze playstyle
        this.analyzePlaystyle(stats);

        // Generate tips
        this.generateTips(stats, winRate, avgReaction);

        // Update playstyle analysis
        this.updatePlaystyleAnalysis();
    }

    analyzePlaystyle(stats) {
        const positions = stats.paddlePositions;
        if (positions.length < 2) return;

        // Calculate movement patterns
        let totalMovement = 0;
        for (let i = 1; i < positions.length; i++) {
            totalMovement += Math.abs(positions[i] - positions[i - 1]);
        }
        const avgMovement = totalMovement / positions.length;

        // Aggressiveness (how much the player moves)
        this.playstyleProfile.aggressiveness = Math.min(avgMovement / 50, 1);

        // Reactivity (response to ball changes)
        this.playstyleProfile.reactivity = Math.min(stats.ballHits / Math.max(stats.totalGames, 1) / 5, 1);

        // Consistency (variance in paddle position)
        const variance = this.calculateVariance(positions);
        this.playstyleProfile.consistency = 1 - Math.min(variance / 2000, 1);

        // Determine skill level
        this.determineSkilLevel(stats);
    }

    calculateVariance(arr) {
        if (arr.length === 0) return 0;
        const mean = arr.reduce((a, b) => a + b) / arr.length;
        const squareDiffs = arr.map(v => Math.pow(v - mean, 2));
        return squareDiffs.reduce((a, b) => a + b) / arr.length;
    }

    determineSkilLevel(stats) {
        const winRate = stats.totalGames > 0 ? stats.wins / stats.totalGames : 0;

        if (winRate > 0.7) {
            this.playstyleProfile.skillLevel = 'expert';
        } else if (winRate > 0.5) {
            this.playstyleProfile.skillLevel = 'intermediate';
        } else if (winRate > 0.3) {
            this.playstyleProfile.skillLevel = 'beginner';
        } else {
            this.playstyleProfile.skillLevel = 'novice';
        }
    }

    generateTips(stats, winRate, avgReaction) {
        this.tips = [];

        // Skill-based tips
        if (this.playstyleProfile.skillLevel === 'novice') {
            this.tips.push('👋 Keep your paddle at the center of the screen. This gives you more reaction time.');
            this.tips.push('⏱️ Focus on timing. Move your paddle to where the ball is heading, not where it is now.');
            this.tips.push('🎯 Hit the ball in the middle of your paddle for better control.');
        }

        if (this.playstyleProfile.aggressiveness < 0.3) {
            this.tips.push('🔋 Move your paddle more! Aggressive positioning helps you intercept the ball earlier.');
        }

        if (this.playstyleProfile.consistency < 0.4) {
            this.tips.push('📍 Try to maintain a more consistent paddle position. Predictability helps with timing.');
        }

        if (this.playstyleProfile.reactivity < 0.5) {
            this.tips.push('⚡ Improve your reaction time by anticipating the ball\'s movement patterns.');
        }

        if (winRate > 60) {
            this.tips.push('🏆 Excellent! You\'re dominating. Try the next difficulty level!');
        }

        if (this.playstyleProfile.skillLevel === 'intermediate') {
            this.tips.push('💪 You\'re playing well! Try using paddle angles to control ball trajectory.');
            this.tips.push('🎮 Vary your hitting positions to create spin and unpredictable shots.');
        }

        if (this.playstyleProfile.skillLevel === 'expert') {
            this.tips.push('🥇 Master level! Use advanced techniques like paddle positioning for angle control.');
            this.tips.push('🔮 Predict opponent moves and position yourself preemptively.');
        }

        // Add a motivational tip
        this.tips.push('💡 ' + this.getMotivationalTip());

        this.updateTipsUI();
    }

    getMotivationalTip() {
        const tips = [
            'Every loss is a learning opportunity. Keep practicing!',
            'Your consistency is improving! Keep it up!',
            'Great positioning on that last rally!',
            'You\'re getting faster! Your reflexes are sharpening!',
            'Remember: practice makes perfect. You\'re doing great!',
            'Focus on the ball and predict its path. You\'ve got this!',
            'Stay calm and keep your paddle moving smoothly.',
            'You\'re closer to mastery than you think!'
        ];
        return tips[Math.floor(Math.random() * tips.length)];
    }

    updateTipsUI() {
        const tipsList = document.getElementById('tipsList');
        tipsList.innerHTML = '';
        this.tips.forEach(tip => {
            const li = document.createElement('li');
            li.textContent = tip;
            tipsList.appendChild(li);
        });
    }

    updatePlaystyleAnalysis() {
        const profile = this.playstyleProfile;
        let analysis = `<strong>Skill Level:</strong> ${this.capitalize(profile.skillLevel)}<br>`;
        analysis += `<strong>Aggressiveness:</strong> ${(profile.aggressiveness * 100).toFixed(0)}% - `;
        
        if (profile.aggressiveness > 0.7) {
            analysis += 'Very aggressive playstyle<br>';
        } else if (profile.aggressiveness > 0.4) {
            analysis += 'Moderately aggressive<br>';
        } else {
            analysis += 'Defensive playstyle<br>';
        }

        analysis += `<strong>Reactivity:</strong> ${(profile.reactivity * 100).toFixed(0)}% - `;
        if (profile.reactivity > 0.7) {
            analysis += 'Excellent reaction time<br>';
        } else if (profile.reactivity > 0.4) {
            analysis += 'Good reaction time<br>';
        } else {
            analysis += 'Working on reaction speed<br>';
        }

        analysis += `<strong>Consistency:</strong> ${(profile.consistency * 100).toFixed(0)}% - `;
        if (profile.consistency > 0.7) {
            analysis += 'Very consistent positioning';
        } else if (profile.consistency > 0.4) {
            analysis += 'Reasonably consistent';
        } else {
            analysis += 'Improving consistency';
        }

        document.getElementById('playstyleText').innerHTML = analysis;
    }

    capitalize(str) {
        return str.charAt(0).toUpperCase() + str.slice(1);
    }

    destroy() {
        clearInterval(this.updateInterval);
    }
}

// Initialize AI Coach
const coach = new AICoach(game);