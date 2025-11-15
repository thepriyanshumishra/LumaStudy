// ===== LumaStudy Core JavaScript =====

// ===== LocalStorage Data Layer =====
const LumaData = {
    // Core CRUD operations
    get(key) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : null;
        } catch (e) {
            console.error(`Error reading ${key}:`, e);
            return null;
        }
    },

    set(key, value) {
        return this.safeSetItem(key, value);
    },

    // Safe localStorage write with quota handling
    safeSetItem(key, value) {
        try {
            const serialized = JSON.stringify(value);
            localStorage.setItem(key, serialized);
            return true;
        } catch (e) {
            if (e.name === 'QuotaExceededError') {
                console.error('LocalStorage quota exceeded');
                showErrorModal(
                    'Storage Full',
                    'Your browser storage is full. Please export your data and clear old sessions to continue.',
                    [
                        {
                            text: 'Export Data',
                            action: () => window.location.href = '/pages/backup.html',
                            primary: true
                        },
                        {
                            text: 'Clear Old Sessions',
                            action: () => {
                                const sessions = this.getSessions();
                                if (sessions && sessions.sessions && sessions.sessions.length > 50) {
                                    sessions.sessions = sessions.sessions.slice(-50);
                                    localStorage.setItem('luma_sessions', JSON.stringify(sessions));
                                    showSuccessModal('Success', 'Old sessions cleared successfully.');
                                } else {
                                    showInfoModal('Info', 'No old sessions to clear.');
                                }
                            }
                        },
                        {
                            text: 'Cancel',
                            action: () => {}
                        }
                    ]
                );
                return false;
            }
            console.error(`Error writing ${key}:`, e);
            showErrorModal('Error', `Failed to save data: ${e.message}`);
            return false;
        }
    },

    update(key, updateFn) {
        const data = this.get(key);
        const updated = updateFn(data);
        return this.set(key, updated);
    },

    // Debounced update for performance
    updateDebounced(key, updateFn, wait = 500) {
        if (!this._debouncedUpdates) {
            this._debouncedUpdates = {};
        }
        
        if (!this._debouncedUpdates[key]) {
            this._debouncedUpdates[key] = debounce((fn) => {
                this.update(key, fn);
            }, wait);
        }
        
        this._debouncedUpdates[key](updateFn);
    },

    clear(key) {
        try {
            localStorage.removeItem(key);
            return true;
        } catch (e) {
            console.error(`Error clearing ${key}:`, e);
            return false;
        }
    },

    // Entity-specific helpers with validation and error handling
    getUser() {
        return this.getValidated('luma_user', this.validateUser, this.getDefaultUser);
    },

    getMoods() {
        return this.getValidated('luma_moods', this.validateMoods, this.getDefaultMoods);
    },

    getSyllabi() {
        return this.getValidated('luma_syllabus', this.validateSyllabi, this.getDefaultSyllabi);
    },

    getUnits() {
        return this.getValidated('luma_units', this.validateUnits, this.getDefaultUnits);
    },

    getTopics() {
        return this.getValidated('luma_topics', this.validateTopics, this.getDefaultTopics);
    },

    getFlashcards() {
        return this.getValidated('luma_flashcards', this.validateFlashcards, this.getDefaultFlashcards);
    },

    getQuizzes() {
        return this.getValidated('luma_quizzes', this.validateQuizzes, this.getDefaultQuizzes);
    },

    getSessions() {
        return this.getValidated('luma_sessions', this.validateSessions, this.getDefaultSessions);
    },

    getSettings() {
        return this.getValidated('luma_settings', this.validateSettings, this.getDefaultSettings);
    },

    getThemes() {
        return this.getValidated('luma_themes', this.validateThemes, this.getDefaultThemes);
    },

    // Default data structures
    getDefaultUser() {
        return {
            id: generateUUID(),
            name: '',
            email: '',
            avatar: '',
            bio: '',
            createdAt: Date.now(),
            lastLogin: Date.now()
        };
    },

    getDefaultMoods() {
        return {
            history: [],
            currentMood: null
        };
    },

    getDefaultSyllabi() {
        return {
            syllabi: []
        };
    },

    getDefaultUnits() {
        return {
            units: []
        };
    },

    getDefaultTopics() {
        return {
            topics: []
        };
    },

    getDefaultFlashcards() {
        return {
            decks: [],
            cards: []
        };
    },

    getDefaultQuizzes() {
        return {
            quizzes: [],
            questions: [],
            attempts: []
        };
    },

    getDefaultSessions() {
        return {
            sessions: []
        };
    },

    getDefaultSettings() {
        return {
            defaultSessionDuration: 1500,
            defaultBreakDuration: 300,
            notifications: true,
            ambientSound: null,
            ambientVolume: 0.5,
            customSounds: []
        };
    },

    getDefaultThemes() {
        return {
            activeTheme: 'default',
            themes: [
                {
                    id: 'default',
                    name: 'Default',
                    primary: '#A1C4FD',
                    accentCalm: '#8EC5FC',
                    accentFocus: '#5EF1D7',
                    accentStress: '#FF8A8A',
                    accentEnergetic: '#FFD66B',
                    background: '#0E0E12'
                }
            ]
        };
    },

    // Data validation functions
    validateUser(data) {
        if (!data || typeof data !== 'object') return false;
        return data.hasOwnProperty('id') && 
               data.hasOwnProperty('name') && 
               data.hasOwnProperty('email') &&
               data.hasOwnProperty('createdAt');
    },

    validateMoods(data) {
        if (!data || typeof data !== 'object') return false;
        return Array.isArray(data.history) && 
               data.hasOwnProperty('currentMood');
    },

    validateSyllabi(data) {
        if (!data || typeof data !== 'object') return false;
        return Array.isArray(data.syllabi);
    },

    validateUnits(data) {
        if (!data || typeof data !== 'object') return false;
        return Array.isArray(data.units);
    },

    validateTopics(data) {
        if (!data || typeof data !== 'object') return false;
        return Array.isArray(data.topics);
    },

    validateFlashcards(data) {
        if (!data || typeof data !== 'object') return false;
        return Array.isArray(data.decks) && Array.isArray(data.cards);
    },

    validateQuizzes(data) {
        if (!data || typeof data !== 'object') return false;
        return Array.isArray(data.quizzes) && 
               Array.isArray(data.questions) && 
               Array.isArray(data.attempts);
    },

    validateSessions(data) {
        if (!data || typeof data !== 'object') return false;
        return Array.isArray(data.sessions);
    },

    validateSettings(data) {
        if (!data || typeof data !== 'object') return false;
        return data.hasOwnProperty('defaultSessionDuration') && 
               data.hasOwnProperty('defaultBreakDuration') &&
               data.hasOwnProperty('notifications');
    },

    validateThemes(data) {
        if (!data || typeof data !== 'object') return false;
        return data.hasOwnProperty('activeTheme') && 
               Array.isArray(data.themes);
    },

    // Safe get with validation
    getValidated(key, validator, defaultGetter) {
        const data = this.get(key);
        if (data && validator.call(this, data)) {
            return data;
        }
        console.warn(`Invalid or missing data for ${key}, using defaults`);
        const defaultData = defaultGetter.call(this);
        this.set(key, defaultData);
        return defaultData;
    },

    // Initialize all data with validation
    initializeData() {
        const keys = [
            { key: 'luma_user', validator: this.validateUser, getter: this.getDefaultUser },
            { key: 'luma_moods', validator: this.validateMoods, getter: this.getDefaultMoods },
            { key: 'luma_syllabus', validator: this.validateSyllabi, getter: this.getDefaultSyllabi },
            { key: 'luma_units', validator: this.validateUnits, getter: this.getDefaultUnits },
            { key: 'luma_topics', validator: this.validateTopics, getter: this.getDefaultTopics },
            { key: 'luma_flashcards', validator: this.validateFlashcards, getter: this.getDefaultFlashcards },
            { key: 'luma_quizzes', validator: this.validateQuizzes, getter: this.getDefaultQuizzes },
            { key: 'luma_sessions', validator: this.validateSessions, getter: this.getDefaultSessions },
            { key: 'luma_settings', validator: this.validateSettings, getter: this.getDefaultSettings },
            { key: 'luma_themes', validator: this.validateThemes, getter: this.getDefaultThemes }
        ];

        keys.forEach(({ key, validator, getter }) => {
            const data = this.get(key);
            if (!data || !validator.call(this, data)) {
                this.set(key, getter.call(this));
            }
        });

        return true;
    }
};

// ===== Utility Functions =====
function generateUUID() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
        const r = Math.random() * 16 | 0;
        const v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
}

// ===== Component Loading System =====
async function loadComponent(componentName, targetElementId) {
    try {
        const response = await fetch(`/components/${componentName}.html`);
        if (!response.ok) throw new Error(`Failed to load ${componentName}`);
        const html = await response.text();
        const targetElement = document.getElementById(targetElementId);
        if (targetElement) {
            targetElement.innerHTML = html;
            
            // Execute any scripts in the loaded component
            const scripts = targetElement.querySelectorAll('script');
            scripts.forEach(script => {
                const newScript = document.createElement('script');
                newScript.textContent = script.textContent;
                document.body.appendChild(newScript);
            });
        }
        return true;
    } catch (e) {
        console.error(`Error loading component ${componentName}:`, e);
        return false;
    }
}

// ===== Mobile Menu Toggle =====
function initMobileMenu() {
    // macOS-style menu
    const macMenuToggle = document.querySelector('.mac-menu-toggle');
    const macNavLinks = document.querySelector('.mac-nav-links');
    const macNavActions = document.querySelector('.mac-nav-actions');
    
    if (macMenuToggle && macNavLinks) {
        // Create overlay element
        let overlay = document.querySelector('.nav-overlay');
        if (!overlay) {
            overlay = document.createElement('div');
            overlay.className = 'nav-overlay';
            document.body.appendChild(overlay);
        }
        
        // Toggle menu
        macMenuToggle.addEventListener('click', function(e) {
            e.stopPropagation();
            const isActive = macMenuToggle.classList.toggle('active');
            macNavLinks.classList.toggle('active');
            if (macNavActions) macNavActions.classList.toggle('active');
            overlay.classList.toggle('active');
            
            // Prevent body scroll when menu is open
            if (isActive) {
                document.body.style.overflow = 'hidden';
            } else {
                document.body.style.overflow = '';
            }
        });
        
        // Close menu when clicking on a link
        macNavLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', function() {
                macMenuToggle.classList.remove('active');
                macNavLinks.classList.remove('active');
                if (macNavActions) macNavActions.classList.remove('active');
                overlay.classList.remove('active');
                document.body.style.overflow = '';
            });
        });
        
        // Close menu when clicking overlay
        overlay.addEventListener('click', function() {
            macMenuToggle.classList.remove('active');
            macNavLinks.classList.remove('active');
            if (macNavActions) macNavActions.classList.remove('active');
            overlay.classList.remove('active');
            document.body.style.overflow = '';
        });
        
        // Close menu on escape key
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape' && macNavLinks.classList.contains('active')) {
                macMenuToggle.classList.remove('active');
                macNavLinks.classList.remove('active');
                if (macNavActions) macNavActions.classList.remove('active');
                overlay.classList.remove('active');
                document.body.style.overflow = '';
            }
        });
    }
    
    // Legacy menu support
    const menuToggle = document.querySelector('.mobile-menu-toggle');
    const navLinks = document.querySelector('.nav-links');
    
    if (menuToggle && navLinks) {
        // Create overlay element
        let overlay = document.querySelector('.nav-overlay');
        if (!overlay) {
            overlay = document.createElement('div');
            overlay.className = 'nav-overlay';
            document.body.appendChild(overlay);
        }
        
        // Toggle menu
        menuToggle.addEventListener('click', function(e) {
            e.stopPropagation();
            const isActive = menuToggle.classList.toggle('active');
            navLinks.classList.toggle('active');
            overlay.classList.toggle('active');
            
            // Prevent body scroll when menu is open
            if (isActive) {
                document.body.style.overflow = 'hidden';
            } else {
                document.body.style.overflow = '';
            }
        });
        
        // Close menu when clicking on a link
        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', function() {
                menuToggle.classList.remove('active');
                navLinks.classList.remove('active');
                overlay.classList.remove('active');
                document.body.style.overflow = '';
            });
        });
        
        // Close menu when clicking overlay
        overlay.addEventListener('click', function() {
            menuToggle.classList.remove('active');
            navLinks.classList.remove('active');
            overlay.classList.remove('active');
            document.body.style.overflow = '';
        });
        
        // Close menu on escape key
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape' && navLinks.classList.contains('active')) {
                menuToggle.classList.remove('active');
                navLinks.classList.remove('active');
                overlay.classList.remove('active');
                document.body.style.overflow = '';
            }
        });
    }
}

// ===== Initialize on Page Load =====
document.addEventListener('DOMContentLoaded', function() {
    // Load header and footer components
    loadComponent('header', 'header-container').then(() => {
        // Initialize mobile menu after header is loaded
        initMobileMenu();
    });
    loadComponent('footer', 'footer-container');
    
    // Initialize and validate all localStorage data
    LumaData.initializeData();
});

// ===== Mood Adaptation Engine =====

// Mood adaptations configuration
const moodAdaptations = {
    sleepy: {
        sessionDuration: 900,  // 15 minutes
        breakDuration: 600,    // 10 minutes
        theme: 'calm',
        themeColors: {
            primary: '#8EC5FC',
            accent: '#A1C4FD'
        },
        suggestion: 'Short focused bursts with longer breaks to help you stay alert',
        tips: [
            'Take a quick walk during breaks',
            'Stay hydrated',
            'Consider a power nap if possible'
        ]
    },
    stressed: {
        sessionDuration: 1200, // 20 minutes
        breakDuration: 300,    // 5 minutes
        theme: 'calm',
        themeColors: {
            primary: '#8EC5FC',
            accent: '#A1C4FD'
        },
        suggestion: 'Moderate sessions with calming breaks and breathing exercises',
        tips: [
            'Practice deep breathing during breaks',
            'Focus on easier topics first',
            'Take breaks in a quiet space'
        ]
    },
    energized: {
        sessionDuration: 2700, // 45 minutes
        breakDuration: 300,    // 5 minutes
        theme: 'focus',
        themeColors: {
            primary: '#5EF1D7',
            accent: '#A1C4FD'
        },
        suggestion: 'Longer sessions to tackle challenging topics while you have high energy',
        tips: [
            'Tackle your most difficult topics now',
            'Use this time for deep work',
            'Stay active during short breaks'
        ]
    },
    distracted: {
        sessionDuration: 600,  // 10 minutes
        breakDuration: 180,    // 3 minutes
        theme: 'focus',
        themeColors: {
            primary: '#FFD66B',
            accent: '#5EF1D7'
        },
        suggestion: 'Micro-tasks with frequent check-ins to maintain focus',
        tips: [
            'Break tasks into smaller chunks',
            'Remove distractions from your environment',
            'Use the Pomodoro technique'
        ]
    }
};

/**
 * Get mood adaptation settings based on current mood
 * @returns {Object} Adaptation settings for the current mood
 */
function getMoodAdaptation() {
    const moodsData = LumaData.getMoods();
    
    // If no current mood is set, return default (energized)
    if (!moodsData.currentMood || moodsData.history.length === 0) {
        return {
            ...moodAdaptations.energized,
            mood: 'energized',
            isDefault: true
        };
    }
    
    // Find the current mood entry
    const currentMood = moodsData.history.find(m => m.id === moodsData.currentMood);
    
    if (!currentMood || !moodAdaptations[currentMood.mood]) {
        return {
            ...moodAdaptations.energized,
            mood: 'energized',
            isDefault: true
        };
    }
    
    // Return adaptation for current mood
    return {
        ...moodAdaptations[currentMood.mood],
        mood: currentMood.mood,
        intensity: currentMood.intensity,
        isDefault: false
    };
}

/**
 * Apply mood-based theme to the page
 * Updates CSS custom properties based on current mood
 */
function applyMoodTheme() {
    const adaptation = getMoodAdaptation();
    const root = document.documentElement;
    
    // Apply theme colors
    if (adaptation.themeColors) {
        root.style.setProperty('--primary', adaptation.themeColors.primary);
        root.style.setProperty('--accent-primary', adaptation.themeColors.accent);
        
        // Apply mood-specific accent color
        if (adaptation.theme === 'calm') {
            root.style.setProperty('--accent-active', 'var(--accent-calm)');
        } else if (adaptation.theme === 'focus') {
            root.style.setProperty('--accent-active', 'var(--accent-focus)');
        }
    }
    
    // Add smooth transition for theme changes
    root.style.transition = 'all 0.5s ease';
    
    // Store current theme in session for consistency
    sessionStorage.setItem('currentMoodTheme', adaptation.mood);
    
    return adaptation;
}

/**
 * Get formatted time duration string
 * @param {number} seconds - Duration in seconds
 * @returns {string} Formatted duration string
 */
function formatDuration(seconds) {
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    
    if (hours > 0) {
        const remainingMinutes = minutes % 60;
        return `${hours}h ${remainingMinutes}m`;
    }
    
    return `${minutes} min`;
}

/**
 * Get mood emoji for display
 * @param {string} mood - Mood type
 * @returns {string} Emoji representation
 */
function getMoodEmoji(mood) {
    const emojis = {
        sleepy: '😴',
        stressed: '😰',
        energized: '⚡',
        distracted: '🤔'
    };
    return emojis[mood] || '😊';
}

/**
 * Get mood label for display
 * @param {string} mood - Mood type
 * @returns {string} Human-readable label
 */
function getMoodLabel(mood) {
    const labels = {
        sleepy: 'Sleepy',
        stressed: 'Stressed',
        energized: 'Energized',
        distracted: 'Distracted'
    };
    return labels[mood] || 'Neutral';
}

/**
 * Calculate recommended study plan based on mood and available time
 * @param {number} availableMinutes - Total available study time in minutes
 * @returns {Object} Recommended study plan
 */
function calculateStudyPlan(availableMinutes) {
    const adaptation = getMoodAdaptation();
    const sessionMinutes = adaptation.sessionDuration / 60;
    const breakMinutes = adaptation.breakDuration / 60;
    const cycleMinutes = sessionMinutes + breakMinutes;
    
    const completeCycles = Math.floor(availableMinutes / cycleMinutes);
    const remainingMinutes = availableMinutes % cycleMinutes;
    
    return {
        cycles: completeCycles,
        sessionDuration: sessionMinutes,
        breakDuration: breakMinutes,
        totalStudyTime: completeCycles * sessionMinutes,
        totalBreakTime: completeCycles * breakMinutes,
        remainingTime: remainingMinutes,
        mood: adaptation.mood,
        suggestion: adaptation.suggestion
    };
}

// Auto-apply mood theme on page load if mood is set
document.addEventListener('DOMContentLoaded', function() {
    const moodsData = LumaData.getMoods();
    if (moodsData.currentMood && moodsData.history.length > 0) {
        // Small delay to ensure page is fully loaded
        setTimeout(() => {
            applyMoodTheme();
        }, 100);
    }
    
    // Initialize scroll animations
    initScrollAnimations();
});

// ===== Scroll Animations =====
function initScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-in');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);
    
    // Observe elements with animation classes
    const animatedElements = document.querySelectorAll(
        '.feature-card, .step, .stat-card, .blog-card, ' +
        '.action-card, .plan-card, .highlight-card, ' +
        '.value-card, .principle-card, .deck-card, ' +
        '.syllabus-card, .unit-item, .topic-card'
    );
    
    animatedElements.forEach((el, index) => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        el.style.transitionDelay = `${index * 0.1}s`;
        observer.observe(el);
    });
}

// Add animate-in class styles dynamically
const style = document.createElement('style');
style.textContent = `
    .animate-in {
        opacity: 1 !important;
        transform: translateY(0) !important;
    }
`;
document.head.appendChild(style);

// ===== Analytics Functions =====

/**
 * Get total study time across all sessions
 * @returns {number} Total study time in seconds
 */
function getTotalStudyTime() {
    const sessionsData = LumaData.getSessions();
    if (!sessionsData || !sessionsData.sessions || sessionsData.sessions.length === 0) {
        return 0;
    }
    
    return sessionsData.sessions.reduce((total, session) => {
        return total + (session.duration || 0);
    }, 0);
}

/**
 * Get current study streak (consecutive days with sessions)
 * @returns {number} Number of consecutive days
 */
function getCurrentStreak() {
    const sessionsData = LumaData.getSessions();
    if (!sessionsData || !sessionsData.sessions || sessionsData.sessions.length === 0) {
        return 0;
    }
    
    // Get unique dates with sessions, sorted descending
    const sessionDates = sessionsData.sessions
        .map(s => {
            const date = new Date(s.startTime);
            return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
        })
        .filter((value, index, self) => self.indexOf(value) === index)
        .sort((a, b) => b - a);
    
    if (sessionDates.length === 0) return 0;
    
    // Check if today or yesterday has a session
    const today = new Date();
    const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
    const yesterdayStart = todayStart - 86400000;
    
    let streak = 0;
    let currentDate = todayStart;
    
    // If no session today, check if there's one yesterday to start counting
    if (sessionDates[0] === todayStart) {
        streak = 1;
        currentDate = todayStart - 86400000;
    } else if (sessionDates[0] === yesterdayStart) {
        streak = 1;
        currentDate = yesterdayStart - 86400000;
    } else {
        return 0; // Streak broken
    }
    
    // Count consecutive days
    for (let i = 1; i < sessionDates.length; i++) {
        if (sessionDates[i] === currentDate) {
            streak++;
            currentDate -= 86400000;
        } else {
            break;
        }
    }
    
    return streak;
}

/**
 * Get weekly study time (last 7 days)
 * @returns {Array} Array of study times for each day [Mon, Tue, Wed, Thu, Fri, Sat, Sun]
 */
function getWeeklyStudyTime() {
    const sessionsData = LumaData.getSessions();
    if (!sessionsData || !sessionsData.sessions || sessionsData.sessions.length === 0) {
        return [0, 0, 0, 0, 0, 0, 0];
    }
    
    const today = new Date();
    const weekData = [0, 0, 0, 0, 0, 0, 0];
    
    sessionsData.sessions.forEach(session => {
        const sessionDate = new Date(session.startTime);
        const daysDiff = Math.floor((today - sessionDate) / 86400000);
        
        if (daysDiff >= 0 && daysDiff < 7) {
            const dayIndex = 6 - daysDiff; // Reverse order so today is last
            weekData[dayIndex] += session.duration || 0;
        }
    });
    
    return weekData;
}

/**
 * Get monthly study time (last 30 days)
 * @returns {Array} Array of study times for each day
 */
function getMonthlyStudyTime() {
    const sessionsData = LumaData.getSessions();
    if (!sessionsData || !sessionsData.sessions || sessionsData.sessions.length === 0) {
        return new Array(30).fill(0);
    }
    
    const today = new Date();
    const monthData = new Array(30).fill(0);
    
    sessionsData.sessions.forEach(session => {
        const sessionDate = new Date(session.startTime);
        const daysDiff = Math.floor((today - sessionDate) / 86400000);
        
        if (daysDiff >= 0 && daysDiff < 30) {
            const dayIndex = 29 - daysDiff; // Reverse order so today is last
            monthData[dayIndex] += session.duration || 0;
        }
    });
    
    return monthData;
}

/**
 * Get mood-performance correlation data
 * @returns {Object} Statistics by mood type
 */
function getMoodPerformance() {
    const sessionsData = LumaData.getSessions();
    const quizzesData = LumaData.getQuizzes();
    
    if (!sessionsData || !sessionsData.sessions || sessionsData.sessions.length === 0) {
        return {};
    }
    
    const moodStats = {};
    
    // Aggregate session data by mood
    sessionsData.sessions.forEach(session => {
        const mood = session.mood || 'unknown';
        
        if (!moodStats[mood]) {
            moodStats[mood] = {
                totalTime: 0,
                sessionCount: 0,
                avgQuizScore: 0,
                quizCount: 0,
                quizScores: []
            };
        }
        
        moodStats[mood].totalTime += session.duration || 0;
        moodStats[mood].sessionCount++;
    });
    
    // Add quiz performance data
    if (quizzesData && quizzesData.attempts && quizzesData.attempts.length > 0) {
        quizzesData.attempts.forEach(attempt => {
            // Find session around the same time (within 1 hour)
            const session = sessionsData.sessions.find(s => 
                Math.abs(s.endTime - attempt.completedAt) < 3600000
            );
            
            if (session && session.mood && moodStats[session.mood]) {
                const score = (attempt.score / attempt.totalQuestions) * 100;
                moodStats[session.mood].quizScores.push(score);
                moodStats[session.mood].quizCount++;
            }
        });
    }
    
    // Calculate average quiz scores
    Object.keys(moodStats).forEach(mood => {
        if (moodStats[mood].quizCount > 0) {
            moodStats[mood].avgQuizScore = 
                moodStats[mood].quizScores.reduce((a, b) => a + b, 0) / moodStats[mood].quizCount;
        }
    });
    
    return moodStats;
}

/**
 * Get study time breakdown by topic
 * @returns {Array} Array of topic study time data
 */
function getStudyTimeByTopic() {
    const sessionsData = LumaData.getSessions();
    const topicsData = LumaData.getTopics();
    
    if (!sessionsData || !sessionsData.sessions || sessionsData.sessions.length === 0) {
        return [];
    }
    
    const topicStats = {};
    
    // Aggregate session data by topic
    sessionsData.sessions.forEach(session => {
        const topicId = session.topicId || 'general';
        
        if (!topicStats[topicId]) {
            topicStats[topicId] = {
                topicId: topicId,
                totalTime: 0,
                sessionCount: 0
            };
        }
        
        topicStats[topicId].totalTime += session.duration || 0;
        topicStats[topicId].sessionCount++;
    });
    
    // Add topic names
    const result = Object.values(topicStats).map(stat => {
        let topicName = 'General Study';
        if (stat.topicId !== 'general' && topicsData.topics) {
            const topic = topicsData.topics.find(t => t.id === stat.topicId);
            if (topic) topicName = topic.title;
        }
        
        return {
            ...stat,
            topicName: topicName
        };
    });
    
    // Sort by total time descending
    return result.sort((a, b) => b.totalTime - a.totalTime);
}

/**
 * Get goal progress data
 * @returns {Object} Goal tracking statistics
 */
function getGoalProgress() {
    const sessionsData = LumaData.getSessions();
    const goalsData = LumaData.get('luma_goals') || { goals: [] };
    
    const today = new Date();
    const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
    const weekStart = todayStart - (today.getDay() * 86400000);
    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1).getTime();
    
    // Calculate actual study time
    const todayTime = sessionsData.sessions
        .filter(s => s.startTime >= todayStart)
        .reduce((sum, s) => sum + s.duration, 0);
    
    const weekTime = sessionsData.sessions
        .filter(s => s.startTime >= weekStart)
        .reduce((sum, s) => sum + s.duration, 0);
    
    const monthTime = sessionsData.sessions
        .filter(s => s.startTime >= monthStart)
        .reduce((sum, s) => sum + s.duration, 0);
    
    // Default goals (in seconds)
    const defaultGoals = {
        daily: 3600,    // 1 hour
        weekly: 18000,  // 5 hours
        monthly: 72000  // 20 hours
    };
    
    // Get custom goals if set
    const customGoals = goalsData.goals.reduce((acc, goal) => {
        if (goal.type === 'daily') acc.daily = goal.target * 60;
        if (goal.type === 'weekly') acc.weekly = goal.target * 60;
        if (goal.type === 'monthly') acc.monthly = goal.target * 60;
        return acc;
    }, {});
    
    const goals = { ...defaultGoals, ...customGoals };
    
    return {
        daily: {
            current: todayTime,
            target: goals.daily,
            percentage: Math.min(100, Math.round((todayTime / goals.daily) * 100))
        },
        weekly: {
            current: weekTime,
            target: goals.weekly,
            percentage: Math.min(100, Math.round((weekTime / goals.weekly) * 100))
        },
        monthly: {
            current: monthTime,
            target: goals.monthly,
            percentage: Math.min(100, Math.round((monthTime / goals.monthly) * 100))
        }
    };
}

/**
 * Get study pattern analysis
 * @returns {Object} Study pattern insights
 */
function getStudyPatterns() {
    const sessionsData = LumaData.getSessions();
    
    if (!sessionsData || !sessionsData.sessions || sessionsData.sessions.length < 5) {
        return null;
    }
    
    const sessions = sessionsData.sessions;
    
    // Analyze by hour of day
    const hourStats = {};
    sessions.forEach(session => {
        const hour = new Date(session.startTime).getHours();
        hourStats[hour] = (hourStats[hour] || 0) + 1;
    });
    
    const bestHour = Object.keys(hourStats).reduce((a, b) => 
        hourStats[a] > hourStats[b] ? a : b
    );
    
    // Analyze by day of week
    const dayStats = {};
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    sessions.forEach(session => {
        const day = new Date(session.startTime).getDay();
        dayStats[day] = (dayStats[day] || 0) + session.duration;
    });
    
    const bestDay = Object.keys(dayStats).reduce((a, b) => 
        dayStats[a] > dayStats[b] ? a : b
    );
    
    // Calculate average session length
    const avgDuration = sessions.reduce((sum, s) => sum + s.duration, 0) / sessions.length;
    
    // Calculate completion rate
    const completedSessions = sessions.filter(s => s.completed).length;
    const completionRate = (completedSessions / sessions.length) * 100;
    
    return {
        bestHour: parseInt(bestHour),
        bestDay: dayNames[bestDay],
        avgSessionMinutes: Math.round(avgDuration / 60),
        completionRate: Math.round(completionRate),
        totalSessions: sessions.length
    };
}

/**
 * Get performance predictions
 * @returns {Object} Predictive insights
 */
function getPerformancePredictions() {
    const sessionsData = LumaData.getSessions();
    const quizzesData = LumaData.getQuizzes();
    
    if (!sessionsData || !sessionsData.sessions || sessionsData.sessions.length < 5) {
        return null;
    }
    
    const sessions = sessionsData.sessions;
    const predictions = {};
    
    // Predict optimal session length
    const completedSessions = sessions.filter(s => s.completed);
    if (completedSessions.length > 0) {
        const avgCompleted = completedSessions.reduce((sum, s) => sum + s.duration, 0) / completedSessions.length;
        predictions.optimalSessionLength = Math.round(avgCompleted / 60);
    }
    
    // Predict weekly goal achievement
    const weeklyData = getWeeklyStudyTime();
    const weeklyTotal = weeklyData.reduce((a, b) => a + b, 0);
    const dailyAvg = weeklyTotal / 7;
    const projectedWeekly = dailyAvg * 7;
    predictions.projectedWeeklyHours = Math.round((projectedWeekly / 3600) * 10) / 10;
    
    // Analyze trend (improving or declining)
    const recentWeek = weeklyData.slice(-7);
    const firstHalf = recentWeek.slice(0, 3).reduce((a, b) => a + b, 0) / 3;
    const secondHalf = recentWeek.slice(-3).reduce((a, b) => a + b, 0) / 3;
    predictions.trend = secondHalf > firstHalf ? 'improving' : secondHalf < firstHalf ? 'declining' : 'stable';
    predictions.trendPercentage = Math.round(((secondHalf - firstHalf) / firstHalf) * 100);
    
    // Predict best study time
    const patterns = getStudyPatterns();
    if (patterns) {
        predictions.recommendedHour = patterns.bestHour;
        predictions.recommendedDay = patterns.bestDay;
    }
    
    // Quiz performance prediction
    if (quizzesData && quizzesData.attempts && quizzesData.attempts.length >= 3) {
        const recentAttempts = quizzesData.attempts.slice(-5);
        const avgScore = recentAttempts.reduce((sum, a) => 
            sum + (a.score / a.totalQuestions), 0) / recentAttempts.length;
        predictions.expectedQuizScore = Math.round(avgScore * 100);
        
        // Calculate quiz trend
        if (recentAttempts.length >= 3) {
            const firstScore = (recentAttempts[0].score / recentAttempts[0].totalQuestions) * 100;
            const lastScore = (recentAttempts[recentAttempts.length - 1].score / recentAttempts[recentAttempts.length - 1].totalQuestions) * 100;
            predictions.quizTrend = lastScore > firstScore ? 'improving' : lastScore < firstScore ? 'declining' : 'stable';
        }
    }
    
    return predictions;
}

/**
 * Get optimal study time suggestions based on historical data
 * @returns {Object} Optimal time suggestions
 */
function getOptimalStudyTimes() {
    const sessionsData = LumaData.getSessions();
    
    if (!sessionsData || !sessionsData.sessions || sessionsData.sessions.length < 10) {
        return null;
    }
    
    const sessions = sessionsData.sessions;
    
    // Analyze productivity by hour
    const hourlyProductivity = {};
    sessions.forEach(session => {
        const hour = new Date(session.startTime).getHours();
        if (!hourlyProductivity[hour]) {
            hourlyProductivity[hour] = {
                count: 0,
                totalDuration: 0,
                completed: 0,
                avgDuration: 0,
                completionRate: 0
            };
        }
        
        hourlyProductivity[hour].count++;
        hourlyProductivity[hour].totalDuration += session.duration;
        if (session.completed) hourlyProductivity[hour].completed++;
    });
    
    // Calculate metrics for each hour
    Object.keys(hourlyProductivity).forEach(hour => {
        const data = hourlyProductivity[hour];
        data.avgDuration = data.totalDuration / data.count;
        data.completionRate = (data.completed / data.count) * 100;
        // Productivity score: weighted combination of completion rate and session count
        data.productivityScore = (data.completionRate * 0.7) + (data.count * 2);
    });
    
    // Find top 3 most productive hours
    const topHours = Object.keys(hourlyProductivity)
        .map(hour => ({
            hour: parseInt(hour),
            ...hourlyProductivity[hour]
        }))
        .sort((a, b) => b.productivityScore - a.productivityScore)
        .slice(0, 3);
    
    // Analyze by day of week
    const dayProductivity = {};
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    
    sessions.forEach(session => {
        const day = new Date(session.startTime).getDay();
        if (!dayProductivity[day]) {
            dayProductivity[day] = {
                count: 0,
                totalDuration: 0,
                completed: 0
            };
        }
        
        dayProductivity[day].count++;
        dayProductivity[day].totalDuration += session.duration;
        if (session.completed) dayProductivity[day].completed++;
    });
    
    // Find best days
    const topDays = Object.keys(dayProductivity)
        .map(day => ({
            day: parseInt(day),
            dayName: dayNames[day],
            ...dayProductivity[day],
            completionRate: (dayProductivity[day].completed / dayProductivity[day].count) * 100
        }))
        .sort((a, b) => b.totalDuration - a.totalDuration)
        .slice(0, 3);
    
    return {
        topHours: topHours,
        topDays: topDays,
        recommendation: `Based on your data, you're most productive on ${topDays[0].dayName}s around ${topHours[0].hour}:00.`
    };
}

/**
 * Get weekly and monthly reports
 * @param {string} period - 'week' or 'month'
 * @returns {Object} Report data
 */
function getStudyReport(period = 'week') {
    const sessionsData = LumaData.getSessions();
    const quizzesData = LumaData.getQuizzes();
    const flashcardsData = LumaData.getFlashcards();
    
    if (!sessionsData || !sessionsData.sessions) {
        return null;
    }
    
    const now = Date.now();
    const periodStart = period === 'week' 
        ? now - (7 * 24 * 60 * 60 * 1000)
        : now - (30 * 24 * 60 * 60 * 1000);
    
    const periodSessions = sessionsData.sessions.filter(s => s.startTime >= periodStart);
    
    // Calculate total study time
    const totalTime = periodSessions.reduce((sum, s) => sum + s.duration, 0);
    
    // Calculate sessions completed
    const completedSessions = periodSessions.filter(s => s.completed).length;
    
    // Calculate breaks taken
    const totalBreaks = periodSessions.reduce((sum, s) => sum + (s.breaks || 0), 0);
    
    // Quiz attempts in period
    const periodQuizzes = quizzesData && quizzesData.attempts 
        ? quizzesData.attempts.filter(a => a.completedAt >= periodStart)
        : [];
    
    // Flashcards reviewed in period
    const periodFlashcards = flashcardsData && flashcardsData.cards
        ? flashcardsData.cards.filter(c => c.lastReviewed >= periodStart)
        : [];
    
    // Calculate average quiz score
    let avgQuizScore = 0;
    if (periodQuizzes.length > 0) {
        avgQuizScore = periodQuizzes.reduce((sum, a) => 
            sum + (a.score / a.totalQuestions), 0) / periodQuizzes.length * 100;
    }
    
    // Most studied topic
    const topicStats = {};
    periodSessions.forEach(session => {
        const topicId = session.topicId || 'general';
        topicStats[topicId] = (topicStats[topicId] || 0) + session.duration;
    });
    
    let mostStudiedTopic = 'General Study';
    let maxTime = 0;
    Object.keys(topicStats).forEach(topicId => {
        if (topicStats[topicId] > maxTime) {
            maxTime = topicStats[topicId];
            if (topicId !== 'general') {
                const topicsData = LumaData.getTopics();
                const topic = topicsData.topics.find(t => t.id === topicId);
                if (topic) mostStudiedTopic = topic.title;
            }
        }
    });
    
    return {
        period: period,
        totalTime: totalTime,
        totalSessions: periodSessions.length,
        completedSessions: completedSessions,
        totalBreaks: totalBreaks,
        quizzesTaken: periodQuizzes.length,
        avgQuizScore: Math.round(avgQuizScore),
        flashcardsReviewed: periodFlashcards.length,
        mostStudiedTopic: mostStudiedTopic,
        dailyAverage: Math.round(totalTime / (period === 'week' ? 7 : 30) / 60)
    };
}

// ===== Form Validation Functions =====

/**
 * Validate email format
 * @param {string} email - Email address to validate
 * @returns {Object} Validation result with isValid and message
 */
function validateEmail(email) {
    if (!email || email.trim() === '') {
        return { isValid: false, message: 'Email is required' };
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        return { isValid: false, message: 'Please enter a valid email address' };
    }
    
    return { isValid: true, message: '' };
}

/**
 * Validate password strength
 * @param {string} password - Password to validate
 * @returns {Object} Validation result with isValid, message, and strength
 */
function validatePassword(password) {
    if (!password || password.trim() === '') {
        return { isValid: false, message: 'Password is required', strength: 0 };
    }
    
    if (password.length < 8) {
        return { isValid: false, message: 'Password must be at least 8 characters long', strength: 1 };
    }
    
    let strength = 0;
    if (password.length >= 8) strength++;
    if (password.length >= 12) strength++;
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength++;
    if (/\d/.test(password)) strength++;
    if (/[^a-zA-Z0-9]/.test(password)) strength++;
    
    if (strength < 3) {
        return { 
            isValid: false, 
            message: 'Password should include uppercase, lowercase, numbers, and special characters',
            strength: strength
        };
    }
    
    return { isValid: true, message: 'Strong password', strength: strength };
}

/**
 * Validate required field
 * @param {string} value - Field value to validate
 * @param {string} fieldName - Name of the field for error message
 * @returns {Object} Validation result
 */
function validateRequired(value, fieldName = 'This field') {
    if (!value || value.trim() === '') {
        return { isValid: false, message: `${fieldName} is required` };
    }
    return { isValid: true, message: '' };
}

/**
 * Validate text length
 * @param {string} value - Text to validate
 * @param {number} minLength - Minimum length
 * @param {number} maxLength - Maximum length
 * @param {string} fieldName - Name of the field
 * @returns {Object} Validation result
 */
function validateLength(value, minLength, maxLength, fieldName = 'This field') {
    if (!value) {
        return { isValid: false, message: `${fieldName} is required` };
    }
    
    if (value.length < minLength) {
        return { isValid: false, message: `${fieldName} must be at least ${minLength} characters` };
    }
    
    if (maxLength && value.length > maxLength) {
        return { isValid: false, message: `${fieldName} must be no more than ${maxLength} characters` };
    }
    
    return { isValid: true, message: '' };
}

/**
 * Validate number range
 * @param {number} value - Number to validate
 * @param {number} min - Minimum value
 * @param {number} max - Maximum value
 * @param {string} fieldName - Name of the field
 * @returns {Object} Validation result
 */
function validateNumberRange(value, min, max, fieldName = 'This field') {
    const num = parseFloat(value);
    
    if (isNaN(num)) {
        return { isValid: false, message: `${fieldName} must be a valid number` };
    }
    
    if (num < min) {
        return { isValid: false, message: `${fieldName} must be at least ${min}` };
    }
    
    if (num > max) {
        return { isValid: false, message: `${fieldName} must be no more than ${max}` };
    }
    
    return { isValid: true, message: '' };
}

/**
 * Validate form with multiple fields
 * @param {Object} formData - Object with field names and values
 * @param {Object} validationRules - Object with field names and validation functions
 * @returns {Object} Validation result with isValid and errors object
 */
function validateForm(formData, validationRules) {
    const errors = {};
    let isValid = true;
    
    for (const [field, rules] of Object.entries(validationRules)) {
        const value = formData[field];
        
        for (const rule of rules) {
            const result = rule(value);
            if (!result.isValid) {
                errors[field] = result.message;
                isValid = false;
                break;
            }
        }
    }
    
    return { isValid, errors };
}

/**
 * Display validation error on form field
 * @param {HTMLElement} inputElement - Input element to show error for
 * @param {string} message - Error message
 */
function showFieldError(inputElement, message) {
    if (!inputElement) return;
    
    // Add error class to input
    inputElement.classList.add('input-error');
    inputElement.setAttribute('aria-invalid', 'true');
    
    // Remove existing error message
    const existingError = inputElement.parentElement.querySelector('.field-error');
    if (existingError) {
        existingError.remove();
    }
    
    // Create and insert error message
    const errorElement = document.createElement('div');
    errorElement.className = 'field-error';
    errorElement.textContent = message;
    errorElement.setAttribute('role', 'alert');
    inputElement.parentElement.appendChild(errorElement);
    
    // Remove error on input
    const removeError = () => {
        inputElement.classList.remove('input-error');
        inputElement.removeAttribute('aria-invalid');
        const error = inputElement.parentElement.querySelector('.field-error');
        if (error) error.remove();
        inputElement.removeEventListener('input', removeError);
    };
    
    inputElement.addEventListener('input', removeError);
}

/**
 * Clear all validation errors from form
 * @param {HTMLElement} formElement - Form element
 */
function clearFormErrors(formElement) {
    if (!formElement) return;
    
    const errorInputs = formElement.querySelectorAll('.input-error');
    errorInputs.forEach(input => {
        input.classList.remove('input-error');
        input.removeAttribute('aria-invalid');
    });
    
    const errorMessages = formElement.querySelectorAll('.field-error');
    errorMessages.forEach(msg => msg.remove());
}

// ===== Modal Dialog System =====

/**
 * Create and show a modal dialog
 * @param {string} title - Modal title
 * @param {string} message - Modal message
 * @param {Array} buttons - Array of button objects with text, action, and primary properties
 * @param {string} type - Modal type: 'info', 'success', 'error', 'warning'
 */
function showModal(title, message, buttons = [], type = 'info') {
    // Remove existing modal if any
    const existingModal = document.querySelector('.modal-overlay');
    if (existingModal) {
        existingModal.remove();
    }
    
    // Create modal overlay
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-labelledby', 'modal-title');
    
    // Create modal container
    const modal = document.createElement('div');
    modal.className = `modal-container glass-card modal-${type}`;
    
    // Modal icon based on type
    const icons = {
        info: 'ℹ️',
        success: '✅',
        error: '❌',
        warning: '⚠️'
    };
    
    // Modal content
    modal.innerHTML = `
        <div class="modal-header">
            <div class="modal-icon">${icons[type] || icons.info}</div>
            <h2 id="modal-title" class="modal-title">${title}</h2>
        </div>
        <div class="modal-body">
            <p class="modal-message">${message}</p>
        </div>
        <div class="modal-footer">
            ${buttons.length === 0 ? '<button class="btn btn-primary modal-btn-close">OK</button>' : ''}
        </div>
    `;
    
    // Add buttons
    const footer = modal.querySelector('.modal-footer');
    buttons.forEach(button => {
        const btn = document.createElement('button');
        btn.className = `btn ${button.primary ? 'btn-primary' : 'btn-secondary'} modal-btn`;
        btn.textContent = button.text;
        btn.addEventListener('click', () => {
            if (button.action) button.action();
            closeModal();
        });
        footer.appendChild(btn);
    });
    
    // Default close button if no buttons provided
    if (buttons.length === 0) {
        const closeBtn = modal.querySelector('.modal-btn-close');
        closeBtn.addEventListener('click', closeModal);
    }
    
    overlay.appendChild(modal);
    document.body.appendChild(overlay);
    
    // Animate in
    setTimeout(() => {
        overlay.classList.add('modal-active');
    }, 10);
    
    // Close on overlay click
    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) {
            closeModal();
        }
    });
    
    // Close on Escape key
    const escapeHandler = (e) => {
        if (e.key === 'Escape') {
            closeModal();
            document.removeEventListener('keydown', escapeHandler);
        }
    };
    document.addEventListener('keydown', escapeHandler);
    
    // Focus first button for accessibility
    setTimeout(() => {
        const firstButton = modal.querySelector('.modal-btn, .modal-btn-close');
        if (firstButton) firstButton.focus();
    }, 100);
}

/**
 * Close the active modal
 */
function closeModal() {
    const overlay = document.querySelector('.modal-overlay');
    if (overlay) {
        overlay.classList.remove('modal-active');
        setTimeout(() => {
            overlay.remove();
        }, 300);
    }
}

/**
 * Show error modal
 * @param {string} title - Error title
 * @param {string} message - Error message
 * @param {Array} buttons - Optional buttons
 */
function showErrorModal(title, message, buttons = []) {
    showModal(title, message, buttons, 'error');
}

/**
 * Show success modal
 * @param {string} title - Success title
 * @param {string} message - Success message
 * @param {Array} buttons - Optional buttons
 */
function showSuccessModal(title, message, buttons = []) {
    showModal(title, message, buttons, 'success');
}

/**
 * Show info modal
 * @param {string} title - Info title
 * @param {string} message - Info message
 * @param {Array} buttons - Optional buttons
 */
function showInfoModal(title, message, buttons = []) {
    showModal(title, message, buttons, 'info');
}

/**
 * Show warning modal
 * @param {string} title - Warning title
 * @param {string} message - Warning message
 * @param {Array} buttons - Optional buttons
 */
function showWarningModal(title, message, buttons = []) {
    showModal(title, message, buttons, 'warning');
}

/**
 * Show confirmation dialog
 * @param {string} title - Confirmation title
 * @param {string} message - Confirmation message
 * @param {Function} onConfirm - Callback when confirmed
 * @param {Function} onCancel - Callback when cancelled
 */
function showConfirmDialog(title, message, onConfirm, onCancel) {
    showModal(title, message, [
        {
            text: 'Confirm',
            action: onConfirm,
            primary: true
        },
        {
            text: 'Cancel',
            action: onCancel || (() => {})
        }
    ], 'warning');
}

// ===== Error Boundary for JavaScript Errors =====

/**
 * Global error handler
 */
window.addEventListener('error', (event) => {
    console.error('Global error:', event.error);
    
    // Don't show modal for every error, only critical ones
    if (event.error && event.error.message && !event.error.message.includes('Script error')) {
        // Log to console but don't interrupt user experience
        console.error('Error details:', {
            message: event.error.message,
            stack: event.error.stack,
            filename: event.filename,
            lineno: event.lineno
        });
    }
});

/**
 * Global unhandled promise rejection handler
 */
window.addEventListener('unhandledrejection', (event) => {
    console.error('Unhandled promise rejection:', event.reason);
    
    // Log but don't show modal for promise rejections
    console.error('Promise rejection details:', {
        reason: event.reason,
        promise: event.promise
    });
});

// ===== Utility Functions for Error Handling =====

/**
 * Safe JSON parse with error handling
 * @param {string} jsonString - JSON string to parse
 * @param {*} defaultValue - Default value if parsing fails
 * @returns {*} Parsed object or default value
 */
function safeJSONParse(jsonString, defaultValue = null) {
    try {
        return JSON.parse(jsonString);
    } catch (e) {
        console.error('JSON parse error:', e);
        return defaultValue;
    }
}

/**
 * Safe function execution with error handling
 * @param {Function} fn - Function to execute
 * @param {*} defaultValue - Default value if function throws
 * @param {string} errorMessage - Custom error message
 * @returns {*} Function result or default value
 */
function safeExecute(fn, defaultValue = null, errorMessage = 'Operation failed') {
    try {
        return fn();
    } catch (e) {
        console.error(errorMessage, e);
        return defaultValue;
    }
}

/**
 * Debounce function for performance optimization
 * @param {Function} func - Function to debounce
 * @param {number} wait - Wait time in milliseconds
 * @returns {Function} Debounced function
 */
function debounce(func, wait = 300) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

/**
 * Throttle function for performance optimization
 * @param {Function} func - Function to throttle
 * @param {number} limit - Time limit in milliseconds
 * @returns {Function} Throttled function
 */
function throttle(func, limit = 300) {
    let inThrottle;
    return function executedFunction(...args) {
        if (!inThrottle) {
            func(...args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}


// ===== Performance Optimization =====

/**
 * Initialize lazy loading for images
 */
function initLazyLoading() {
    // Check if browser supports IntersectionObserver
    if ('IntersectionObserver' in window) {
        const imageObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    
                    // Load the image
                    if (img.dataset.src) {
                        img.src = img.dataset.src;
                        img.removeAttribute('data-src');
                    }
                    
                    if (img.dataset.srcset) {
                        img.srcset = img.dataset.srcset;
                        img.removeAttribute('data-srcset');
                    }
                    
                    // Remove loading class and add loaded class
                    img.classList.remove('lazy-loading');
                    img.classList.add('lazy-loaded');
                    
                    // Stop observing this image
                    observer.unobserve(img);
                }
            });
        }, {
            rootMargin: '50px 0px', // Start loading 50px before image enters viewport
            threshold: 0.01
        });
        
        // Observe all images with loading="lazy" or data-src attribute
        const lazyImages = document.querySelectorAll('img[loading="lazy"], img[data-src]');
        lazyImages.forEach(img => {
            img.classList.add('lazy-loading');
            imageObserver.observe(img);
        });
    } else {
        // Fallback for browsers without IntersectionObserver
        const lazyImages = document.querySelectorAll('img[data-src]');
        lazyImages.forEach(img => {
            if (img.dataset.src) {
                img.src = img.dataset.src;
                img.removeAttribute('data-src');
            }
            if (img.dataset.srcset) {
                img.srcset = img.dataset.srcset;
                img.removeAttribute('data-srcset');
            }
        });
    }
}

/**
 * Optimize localStorage writes with batching
 */
class LocalStorageBatcher {
    constructor() {
        this.queue = new Map();
        this.flushTimeout = null;
        this.flushDelay = 1000; // 1 second
    }
    
    /**
     * Add item to batch queue
     * @param {string} key - Storage key
     * @param {*} value - Value to store
     */
    add(key, value) {
        this.queue.set(key, value);
        this.scheduleFlush();
    }
    
    /**
     * Schedule batch flush
     */
    scheduleFlush() {
        if (this.flushTimeout) {
            clearTimeout(this.flushTimeout);
        }
        
        this.flushTimeout = setTimeout(() => {
            this.flush();
        }, this.flushDelay);
    }
    
    /**
     * Flush all queued items to localStorage
     */
    flush() {
        if (this.queue.size === 0) return;
        
        this.queue.forEach((value, key) => {
            LumaData.safeSetItem(key, value);
        });
        
        this.queue.clear();
        this.flushTimeout = null;
    }
    
    /**
     * Force immediate flush
     */
    flushImmediate() {
        if (this.flushTimeout) {
            clearTimeout(this.flushTimeout);
        }
        this.flush();
    }
}

// Create global batcher instance
const storageBatcher = new LocalStorageBatcher();

// Flush on page unload
window.addEventListener('beforeunload', () => {
    storageBatcher.flushImmediate();
});

/**
 * Request idle callback polyfill
 */
window.requestIdleCallback = window.requestIdleCallback || function(cb) {
    const start = Date.now();
    return setTimeout(() => {
        cb({
            didTimeout: false,
            timeRemaining: () => Math.max(0, 50 - (Date.now() - start))
        });
    }, 1);
};

window.cancelIdleCallback = window.cancelIdleCallback || function(id) {
    clearTimeout(id);
};

/**
 * Defer non-critical tasks to idle time
 * @param {Function} task - Task to execute
 * @param {Object} options - Options for idle callback
 */
function deferToIdle(task, options = {}) {
    if ('requestIdleCallback' in window) {
        requestIdleCallback(task, options);
    } else {
        setTimeout(task, 0);
    }
}

/**
 * Measure and log performance metrics
 */
function measurePerformance() {
    if (!window.performance || !window.performance.timing) {
        return;
    }
    
    window.addEventListener('load', () => {
        // Wait a bit for all resources to load
        setTimeout(() => {
            const perfData = window.performance.timing;
            const pageLoadTime = perfData.loadEventEnd - perfData.navigationStart;
            const connectTime = perfData.responseEnd - perfData.requestStart;
            const renderTime = perfData.domComplete - perfData.domLoading;
            const firstPaint = performance.getEntriesByType('paint')
                .find(entry => entry.name === 'first-contentful-paint');
        }, 0);
    });
}

/**
 * Optimize animations for performance
 */
function optimizeAnimations() {
    // Reduce animations on low-end devices
    const isLowEndDevice = navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4;
    
    if (isLowEndDevice) {
        document.documentElement.classList.add('reduce-animations');
    }
    
    // Pause animations when page is hidden
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            document.documentElement.classList.add('pause-animations');
        } else {
            document.documentElement.classList.remove('pause-animations');
        }
    });
}

/**
 * Preload critical resources
 */
function preloadCriticalResources() {
    // Preload fonts
    const fontPreload = document.createElement('link');
    fontPreload.rel = 'preload';
    fontPreload.as = 'font';
    fontPreload.type = 'font/woff2';
    fontPreload.crossOrigin = 'anonymous';
    
    // Preconnect to external domains if needed
    const preconnect = document.createElement('link');
    preconnect.rel = 'preconnect';
    preconnect.href = 'https://cdn.jsdelivr.net';
    
    document.head.appendChild(preconnect);
}

/**
 * Initialize all performance optimizations
 */
function initPerformanceOptimizations() {
    // Initialize lazy loading
    initLazyLoading();
    
    // Optimize animations
    optimizeAnimations();
    
    // Measure performance in development
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
        measurePerformance();
    }
    
    // Preload critical resources
    deferToIdle(preloadCriticalResources);
}

// Initialize performance optimizations on DOM ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPerformanceOptimizations);
} else {
    initPerformanceOptimizations();
}

// ===== Memory Management =====

/**
 * Clean up old data to prevent memory issues
 */
function cleanupOldData() {
    const sessions = LumaData.getSessions();
    const moods = LumaData.getMoods();
    
    // Keep only last 100 sessions
    if (sessions && sessions.sessions && sessions.sessions.length > 100) {
        sessions.sessions = sessions.sessions.slice(-100);
        LumaData.set('luma_sessions', sessions);
    }
    
    // Keep only last 200 mood entries
    if (moods && moods.history && moods.history.length > 200) {
        moods.history = moods.history.slice(-200);
        LumaData.set('luma_moods', moods);
    }
}

// Run cleanup on page load (deferred to idle time)
deferToIdle(cleanupOldData);

// Run cleanup periodically (every 5 minutes)
setInterval(() => {
    deferToIdle(cleanupOldData);
}, 5 * 60 * 1000);


// ===== Accessibility Features =====

/**
 * Initialize accessibility features
 */
function initAccessibility() {
    // Add skip to main content link
    addSkipLink();
    
    // Initialize keyboard navigation
    initKeyboardNavigation();
    
    // Add ARIA labels to interactive elements
    addAriaLabels();
    
    // Initialize focus trap for modals
    initFocusTrap();
    
    // Add screen reader announcements
    initScreenReaderAnnouncements();
    
    // Ensure color contrast
    checkColorContrast();
}

/**
 * Add skip to main content link for keyboard users - DISABLED
 */
function addSkipLink() {
    // Skip link functionality disabled
    return;
}

/**
 * Initialize comprehensive keyboard navigation
 */
function initKeyboardNavigation() {
    // Handle Tab key navigation
    document.addEventListener('keydown', (e) => {
        // Show focus outline when using keyboard
        if (e.key === 'Tab') {
            document.body.classList.add('keyboard-navigation');
        }
    });
    
    // Hide focus outline when using mouse
    document.addEventListener('mousedown', () => {
        document.body.classList.remove('keyboard-navigation');
    });
    
    // Add keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        // Alt + H: Go to home
        if (e.altKey && e.key === 'h') {
            e.preventDefault();
            window.location.href = '/index.html';
        }
        
        // Alt + D: Go to dashboard
        if (e.altKey && e.key === 'd') {
            e.preventDefault();
            window.location.href = '/pages/dashboard.html';
        }
        
        // Alt + M: Open mood selector
        if (e.altKey && e.key === 'm') {
            e.preventDefault();
            window.location.href = '/pages/mood-selector.html';
        }
        
        // Escape: Close modals or overlays
        if (e.key === 'Escape') {
            closeModal();
            const overlay = document.querySelector('.nav-overlay.active');
            if (overlay) {
                overlay.click();
            }
        }
    });
    
    // Make cards keyboard accessible
    const cards = document.querySelectorAll('.glass-card-hover');
    cards.forEach(card => {
        if (!card.hasAttribute('tabindex')) {
            card.setAttribute('tabindex', '0');
        }
        
        card.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                const link = card.querySelector('a');
                if (link) {
                    link.click();
                } else {
                    card.click();
                }
            }
        });
    });
}

/**
 * Add ARIA labels to interactive elements
 */
function addAriaLabels() {
    // Add labels to buttons without text
    const buttons = document.querySelectorAll('button:not([aria-label])');
    buttons.forEach(button => {
        if (!button.textContent.trim() && !button.getAttribute('aria-label')) {
            const icon = button.querySelector('.icon, .emoji');
            if (icon) {
                button.setAttribute('aria-label', icon.textContent || 'Button');
            }
        }
    });
    
    // Add labels to links without text
    const links = document.querySelectorAll('a:not([aria-label])');
    links.forEach(link => {
        if (!link.textContent.trim() && !link.getAttribute('aria-label')) {
            const icon = link.querySelector('.icon, .emoji');
            if (icon) {
                link.setAttribute('aria-label', icon.textContent || 'Link');
            }
        }
    });
    
    // Add role and labels to navigation
    const nav = document.querySelector('nav');
    if (nav && !nav.getAttribute('role')) {
        nav.setAttribute('role', 'navigation');
        nav.setAttribute('aria-label', 'Main navigation');
    }
    
    // Add labels to form inputs without labels
    const inputs = document.querySelectorAll('input:not([aria-label]), textarea:not([aria-label])');
    inputs.forEach(input => {
        const label = input.parentElement.querySelector('label');
        if (!label && input.placeholder) {
            input.setAttribute('aria-label', input.placeholder);
        }
    });
    
    // Add ARIA live regions for dynamic content
    const dynamicRegions = document.querySelectorAll('.loading, .empty-state, .error-message');
    dynamicRegions.forEach(region => {
        if (!region.getAttribute('aria-live')) {
            region.setAttribute('aria-live', 'polite');
            region.setAttribute('aria-atomic', 'true');
        }
    });
}

/**
 * Initialize focus trap for modals
 */
function initFocusTrap() {
    document.addEventListener('keydown', (e) => {
        const modal = document.querySelector('.modal-overlay.modal-active');
        if (!modal || e.key !== 'Tab') return;
        
        const focusableElements = modal.querySelectorAll(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        
        if (focusableElements.length === 0) return;
        
        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];
        
        if (e.shiftKey) {
            // Shift + Tab
            if (document.activeElement === firstElement) {
                e.preventDefault();
                lastElement.focus();
            }
        } else {
            // Tab
            if (document.activeElement === lastElement) {
                e.preventDefault();
                firstElement.focus();
            }
        }
    });
}

/**
 * Initialize screen reader announcements
 */
function initScreenReaderAnnouncements() {
    // Create live region for announcements
    let liveRegion = document.getElementById('sr-announcements');
    if (!liveRegion) {
        liveRegion = document.createElement('div');
        liveRegion.id = 'sr-announcements';
        liveRegion.className = 'sr-only';
        liveRegion.setAttribute('role', 'status');
        liveRegion.setAttribute('aria-live', 'polite');
        liveRegion.setAttribute('aria-atomic', 'true');
        document.body.appendChild(liveRegion);
    }
}

/**
 * Announce message to screen readers
 * @param {string} message - Message to announce
 * @param {string} priority - 'polite' or 'assertive'
 */
function announceToScreenReader(message, priority = 'polite') {
    let liveRegion = document.getElementById('sr-announcements');
    if (!liveRegion) {
        initScreenReaderAnnouncements();
        liveRegion = document.getElementById('sr-announcements');
    }
    
    liveRegion.setAttribute('aria-live', priority);
    liveRegion.textContent = message;
    
    // Clear after announcement
    setTimeout(() => {
        liveRegion.textContent = '';
    }, 1000);
}

/**
 * Check and ensure WCAG AA color contrast standards
 */
function checkColorContrast() {
    // This is a development-time check
    if (window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
        return;
    }
}

/**
 * Make element focusable and add keyboard interaction
 * @param {HTMLElement} element - Element to make accessible
 * @param {Function} onClick - Click handler
 */
function makeAccessible(element, onClick) {
    if (!element) return;
    
    // Make focusable
    if (!element.hasAttribute('tabindex')) {
        element.setAttribute('tabindex', '0');
    }
    
    // Add keyboard handler
    element.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            if (onClick) onClick(e);
        }
    });
    
    // Add role if not present
    if (!element.getAttribute('role')) {
        element.setAttribute('role', 'button');
    }
}

/**
 * Create accessible tooltip
 * @param {HTMLElement} element - Element to add tooltip to
 * @param {string} text - Tooltip text
 */
function addAccessibleTooltip(element, text) {
    if (!element || !text) return;
    
    element.setAttribute('aria-label', text);
    element.setAttribute('title', text);
    
    // Create tooltip element
    const tooltip = document.createElement('span');
    tooltip.className = 'tooltip';
    tooltip.textContent = text;
    tooltip.setAttribute('role', 'tooltip');
    
    element.style.position = 'relative';
    element.appendChild(tooltip);
    
    // Show/hide on focus and hover
    element.addEventListener('mouseenter', () => tooltip.classList.add('tooltip-visible'));
    element.addEventListener('mouseleave', () => tooltip.classList.remove('tooltip-visible'));
    element.addEventListener('focus', () => tooltip.classList.add('tooltip-visible'));
    element.addEventListener('blur', () => tooltip.classList.remove('tooltip-visible'));
}

/**
 * Initialize heading hierarchy check (development only)
 */
function checkHeadingHierarchy() {
    if (window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
        return;
    }
    
    const headings = document.querySelectorAll('h1, h2, h3, h4, h5, h6');
    let previousLevel = 0;
    let issues = [];
    
    headings.forEach((heading, index) => {
        const level = parseInt(heading.tagName.substring(1));
        
        if (index === 0 && level !== 1) {
            issues.push(`First heading should be h1, found ${heading.tagName}`);
        }
        
        if (level - previousLevel > 1) {
            issues.push(`Heading hierarchy skip: ${heading.tagName} after h${previousLevel}`);
        }
        
        previousLevel = level;
    });
}

// Initialize accessibility features on page load
document.addEventListener('DOMContentLoaded', () => {
    initAccessibility();
    
    // Development checks
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
        checkHeadingHierarchy();
    }
});

// ===== Accessible Form Enhancements =====

/**
 * Enhance form accessibility
 * @param {HTMLFormElement} form - Form element to enhance
 */
function enhanceFormAccessibility(form) {
    if (!form) return;
    
    // Add form role
    form.setAttribute('role', 'form');
    
    // Associate labels with inputs
    const inputs = form.querySelectorAll('input, textarea, select');
    inputs.forEach(input => {
        const label = form.querySelector(`label[for="${input.id}"]`);
        if (!label && input.id) {
            // Try to find label by proximity
            const parentLabel = input.closest('label');
            if (parentLabel) {
                parentLabel.setAttribute('for', input.id);
            }
        }
        
        // Add required indicator
        if (input.hasAttribute('required')) {
            input.setAttribute('aria-required', 'true');
            const label = form.querySelector(`label[for="${input.id}"]`);
            if (label && !label.classList.contains('form-label-required')) {
                label.classList.add('form-label-required');
            }
        }
        
        // Add describedby for hints
        const hint = input.parentElement.querySelector('.form-hint, .form-helper');
        if (hint && !hint.id) {
            hint.id = `${input.id}-hint`;
            input.setAttribute('aria-describedby', hint.id);
        }
    });
    
    // Announce form errors
    form.addEventListener('submit', (e) => {
        const errors = form.querySelectorAll('.field-error');
        if (errors.length > 0) {
            announceToScreenReader(`Form has ${errors.length} error${errors.length > 1 ? 's' : ''}. Please correct them and try again.`, 'assertive');
        }
    });
}

// Auto-enhance all forms
document.addEventListener('DOMContentLoaded', () => {
    const forms = document.querySelectorAll('form');
    forms.forEach(enhanceFormAccessibility);
});


// ===== Animated Background Blobs =====

/**
 * Initialize animated background blobs
 * @param {Object} options - Configuration options
 */
function initBackgroundBlobs(options = {}) {
    const defaults = {
        count: 6,
        colors: ['primary', 'focus', 'calm', 'energetic', 'stress'],
        sizes: ['large', 'medium', 'small'],
        container: document.body
    };
    
    const config = { ...defaults, ...options };
    
    // Check if blobs already exist
    let blobContainer = document.querySelector('.background-blobs');
    if (blobContainer) {
        return; // Already initialized
    }
    
    // Create blob container
    blobContainer = document.createElement('div');
    blobContainer.className = 'background-blobs';
    blobContainer.setAttribute('aria-hidden', 'true');
    
    // Generate blobs
    for (let i = 0; i < config.count; i++) {
        const blob = document.createElement('div');
        blob.className = 'blob';
        
        // Random color
        const colorClass = config.colors[Math.floor(Math.random() * config.colors.length)];
        blob.classList.add(`blob-${colorClass}`);
        
        // Random size
        const sizeClass = config.sizes[Math.floor(Math.random() * config.sizes.length)];
        blob.classList.add(`blob-${sizeClass}`);
        
        // Random initial position
        const randomX = Math.random() * 100;
        const randomY = Math.random() * 100;
        blob.style.left = `${randomX}%`;
        blob.style.top = `${randomY}%`;
        
        // Random initial transform
        const randomRotate = Math.random() * 360;
        const randomScale = 0.8 + Math.random() * 0.4;
        blob.style.transform = `rotate(${randomRotate}deg) scale(${randomScale})`;
        
        blobContainer.appendChild(blob);
    }
    
    // Insert at the beginning of body
    config.container.insertBefore(blobContainer, config.container.firstChild);
    
    // Apply mood-based colors if mood is set
    updateBlobsForMood();
}

/**
 * Update blob colors based on current mood
 */
function updateBlobsForMood() {
    const moodsData = LumaData.getMoods();
    if (!moodsData.currentMood || moodsData.history.length === 0) {
        document.body.removeAttribute('data-mood');
        return;
    }
    
    const currentMood = moodsData.history.find(m => m.id === moodsData.currentMood);
    if (currentMood) {
        const previousMood = document.body.getAttribute('data-mood');
        document.body.setAttribute('data-mood', currentMood.mood);
        
        // Show mood indicator if mood changed
        if (previousMood !== currentMood.mood) {
            showMoodIndicator(currentMood.mood);
        }
    }
}

/**
 * Show mood indicator with animation
 * @param {string} mood - Current mood
 */
function showMoodIndicator(mood) {
    // Remove existing indicator
    const existingIndicator = document.querySelector('.mood-indicator');
    if (existingIndicator) {
        existingIndicator.remove();
    }
    
    // Mood emojis and labels
    const moodData = {
        sleepy: { emoji: '😴', label: 'Sleepy', description: 'Calming colors activated' },
        stressed: { emoji: '😰', label: 'Stressed', description: 'Soothing colors activated' },
        energized: { emoji: '⚡', label: 'Energized', description: 'Vibrant colors activated' },
        distracted: { emoji: '🤔', label: 'Distracted', description: 'Focusing colors activated' }
    };
    
    const data = moodData[mood];
    if (!data) return;
    
    // Create indicator
    const indicator = document.createElement('div');
    indicator.className = 'mood-indicator';
    indicator.innerHTML = `
        <span class="mood-indicator-icon">${data.emoji}</span>
        <div>
            <div class="mood-indicator-label">${data.label}</div>
            <div class="mood-indicator-text">${data.description}</div>
        </div>
    `;
    
    document.body.appendChild(indicator);
    
    // Animate in
    setTimeout(() => {
        indicator.classList.add('active');
    }, 100);
    
    // Animate out after 3 seconds
    setTimeout(() => {
        indicator.classList.remove('active');
        setTimeout(() => {
            indicator.remove();
        }, 300);
    }, 3000);
}

/**
 * Remove background blobs
 */
function removeBackgroundBlobs() {
    const blobContainer = document.querySelector('.background-blobs');
    if (blobContainer) {
        blobContainer.remove();
    }
}

/**
 * Toggle blob animations
 * @param {boolean} enabled - Whether to enable or disable animations
 */
function toggleBlobAnimations(enabled) {
    const blobs = document.querySelectorAll('.blob');
    blobs.forEach(blob => {
        if (enabled) {
            blob.style.animationPlayState = 'running';
        } else {
            blob.style.animationPlayState = 'paused';
        }
    });
}

/**
 * Update blob intensity based on user activity
 * @param {number} intensity - Intensity level (0-1)
 */
function updateBlobIntensity(intensity = 0.3) {
    const blobs = document.querySelectorAll('.blob');
    blobs.forEach(blob => {
        blob.style.opacity = Math.max(0.1, Math.min(0.6, intensity));
    });
}

/**
 * Create particle effect (lightweight alternative)
 * @param {number} count - Number of particles
 */
function initParticles(count = 20) {
    // Check if particles already exist
    let particleContainer = document.querySelector('.particles');
    if (particleContainer) {
        return;
    }
    
    particleContainer = document.createElement('div');
    particleContainer.className = 'particles';
    particleContainer.setAttribute('aria-hidden', 'true');
    
    for (let i = 0; i < count; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        
        // Random position
        particle.style.left = `${Math.random() * 100}%`;
        particle.style.top = `${Math.random() * 100}%`;
        
        // Random animation delay
        particle.style.animationDelay = `${Math.random() * 15}s`;
        
        // Random animation duration
        particle.style.animationDuration = `${10 + Math.random() * 10}s`;
        
        particleContainer.appendChild(particle);
    }
    
    document.body.insertBefore(particleContainer, document.body.firstChild);
}

/**
 * Initialize gradient mesh background (alternative to blobs)
 */
function initGradientMesh() {
    // Check if mesh already exists
    let meshContainer = document.querySelector('.gradient-mesh');
    if (meshContainer) {
        return;
    }
    
    meshContainer = document.createElement('div');
    meshContainer.className = 'gradient-mesh';
    meshContainer.setAttribute('aria-hidden', 'true');
    
    document.body.insertBefore(meshContainer, document.body.firstChild);
}

/**
 * Auto-initialize background effects based on user preferences
 */
function initBackgroundEffects() {
    // Check user preferences
    const settings = LumaData.getSettings();
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isLowEndDevice = navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4;
    
    // Disable on low-end devices or if user prefers reduced motion
    if (prefersReducedMotion) {
        return;
    }
    
    if (isLowEndDevice) {
        initGradientMesh();
        return;
    }
    
    // Initialize blobs with appropriate settings
    const blobCount = isLowEndDevice ? 4 : 6;
    initBackgroundBlobs({ count: blobCount });
}

// Auto-initialize on page load
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initBackgroundEffects);
} else {
    initBackgroundEffects();
}

// Update blobs when mood changes
document.addEventListener('moodChanged', () => {
    updateBlobsForMood();
});

// Pause animations when page is hidden (performance optimization)
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        toggleBlobAnimations(false);
    } else {
        toggleBlobAnimations(true);
    }
});

// Adjust blob intensity based on scroll position (optional)
let lastScrollY = window.scrollY;
window.addEventListener('scroll', throttle(() => {
    const scrollY = window.scrollY;
    const scrollDelta = Math.abs(scrollY - lastScrollY);
    
    // Increase intensity slightly when scrolling
    if (scrollDelta > 10) {
        updateBlobIntensity(0.4);
        setTimeout(() => updateBlobIntensity(0.3), 1000);
    }
    
    lastScrollY = scrollY;
}, 100));

// Export functions for manual control
window.LumaBlobs = {
    init: initBackgroundBlobs,
    remove: removeBackgroundBlobs,
    toggle: toggleBlobAnimations,
    updateIntensity: updateBlobIntensity,
    updateForMood: updateBlobsForMood,
    initParticles: initParticles,
    initGradientMesh: initGradientMesh
};


// ===== Toast Notification System =====

/**
 * Show a toast notification
 * @param {string} message - Message to display
 * @param {string} type - Type of toast: 'success', 'error', 'warning', 'info'
 * @param {number} duration - Duration in milliseconds (default: 3000)
 */
function showToast(message, type = 'info', duration = 3000) {
    // Remove existing toast if any
    const existingToast = document.querySelector('.toast');
    if (existingToast) {
        existingToast.classList.add('toast-exit');
        setTimeout(() => existingToast.remove(), 300);
    }
    
    // Create toast element
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    
    // Toast icon based on type
    const icons = {
        success: '✓',
        error: '✕',
        warning: '⚠',
        info: 'ℹ'
    };
    
    toast.innerHTML = `
        <div class="toast-icon">${icons[type] || icons.info}</div>
        <div class="toast-message">${message}</div>
        <button class="toast-close" onclick="this.parentElement.remove()" aria-label="Close notification">✕</button>
    `;
    
    // Add to page
    document.body.appendChild(toast);
    
    // Animate in
    setTimeout(() => {
        toast.classList.add('toast-active');
    }, 10);
    
    // Auto-dismiss after duration
    setTimeout(() => {
        toast.classList.remove('toast-active');
        toast.classList.add('toast-exit');
        setTimeout(() => {
            if (toast.parentElement) {
                toast.remove();
            }
        }, 300);
    }, duration);
}

/**
 * Show success toast
 * @param {string} message - Success message
 */
function showSuccessToast(message) {
    showToast(message, 'success');
}

/**
 * Show error toast
 * @param {string} message - Error message
 */
function showErrorToast(message) {
    showToast(message, 'error', 4000);
}

/**
 * Show warning toast
 * @param {string} message - Warning message
 */
function showWarningToast(message) {
    showToast(message, 'warning', 4000);
}

/**
 * Show info toast
 * @param {string} message - Info message
 */
function showInfoToast(message) {
    showToast(message, 'info');
}


// ===== Mac-like Header Functionality =====

/**
 * Initialize Mac-style header
 */
function initMacHeader() {
    const header = document.querySelector('.mac-header');
    const menuToggle = document.querySelector('.mac-menu-toggle');
    const navLinks = document.querySelector('.mac-nav-links');
    
    if (!header) return;
    
    // Mobile menu toggle
    if (menuToggle && navLinks) {
        menuToggle.addEventListener('click', () => {
            menuToggle.classList.toggle('active');
            navLinks.classList.toggle('active');
        });
        
        // Close menu when clicking a link
        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                menuToggle.classList.remove('active');
                navLinks.classList.remove('active');
            });
        });
        
        // Close menu when clicking outside
        document.addEventListener('click', (e) => {
            if (!header.contains(e.target) && navLinks.classList.contains('active')) {
                menuToggle.classList.remove('active');
                navLinks.classList.remove('active');
            }
        });
    }
    
    // Scroll effect
    let lastScroll = 0;
    window.addEventListener('scroll', throttle(() => {
        const currentScroll = window.pageYOffset;
        
        if (currentScroll > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
        
        lastScroll = currentScroll;
    }, 100));
    
    // Set active link based on current page
    setActiveNavLink();
}

/**
 * Set active navigation link based on current page
 */
function setActiveNavLink() {
    const currentPath = window.location.pathname;
    const navLinks = document.querySelectorAll('.mac-nav-links a');
    
    navLinks.forEach(link => {
        const linkPath = new URL(link.href).pathname;
        if (currentPath === linkPath || 
            (currentPath === '/' && linkPath.includes('index.html')) ||
            (currentPath.includes('index.html') && linkPath === '/')) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });
}

// Initialize Mac header on page load
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initMacHeader);
} else {
    initMacHeader();
}


// ===== Theme Toggle Functionality =====

/**
 * Initialize theme toggle
 */
function initThemeToggle() {
    const toggle = document.getElementById('theme-toggle');
    if (!toggle) return;
    
    // Load saved theme
    const savedTheme = localStorage.getItem('theme') || 'light';
    if (savedTheme === 'dark') {
        toggle.checked = true;
        applyDarkTheme();
    }
    
    // Toggle event
    toggle.addEventListener('change', function() {
        if (this.checked) {
            applyDarkTheme();
            localStorage.setItem('theme', 'dark');
        } else {
            applyLightTheme();
            localStorage.setItem('theme', 'light');
        }
    });
}

/**
 * Apply dark theme
 */
function applyDarkTheme() {
    document.documentElement.style.setProperty('--background', '#0A0A0F');
    document.documentElement.style.setProperty('--text-primary', '#FFFFFF');
    document.documentElement.style.setProperty('--text-secondary', 'rgba(255, 255, 255, 0.7)');
    document.documentElement.style.setProperty('--glass-bg', 'rgba(255, 255, 255, 0.08)');
    document.documentElement.style.setProperty('--glass-border', 'rgba(255, 255, 255, 0.2)');
}

/**
 * Apply light theme
 */
function applyLightTheme() {
    document.documentElement.style.setProperty('--background', '#0E0E12');
    document.documentElement.style.setProperty('--text-primary', '#FFFFFF');
    document.documentElement.style.setProperty('--text-secondary', 'rgba(255, 255, 255, 0.7)');
    document.documentElement.style.setProperty('--glass-bg', 'rgba(255, 255, 255, 0.10)');
    document.documentElement.style.setProperty('--glass-border', 'rgba(255, 255, 255, 0.25)');
}

// Initialize theme toggle when header loads
document.addEventListener('DOMContentLoaded', () => {
    // Wait for header to load
    setTimeout(() => {
        initThemeToggle();
    }, 100);
});

// ===== Navigation Helper Functions =====

/**
 * Navigate to a page with proper path resolution
 * @param {string} page - Page name or path
 */
function navigateTo(page) {
    // Check if we're in a subdirectory (pages/)
    const isInPages = window.location.pathname.includes('/pages/');
    
    // If page doesn't start with / or ../, add appropriate prefix
    if (!page.startsWith('/') && !page.startsWith('../')) {
        if (isInPages && !page.includes('/')) {
            // We're in pages/ and navigating to another page
            window.location.href = page;
        } else if (!isInPages && page.includes('pages/')) {
            // We're in root and navigating to pages/
            window.location.href = page;
        } else if (!isInPages && !page.includes('pages/')) {
            // We're in root navigating to root
            window.location.href = page;
        } else {
            // Default case
            window.location.href = page;
        }
    } else {
        window.location.href = page;
    }
}

/**
 * Get proper asset path based on current location
 * @param {string} asset - Asset path
 * @returns {string} Resolved asset path
 */
function getAssetPath(asset) {
    const isInPages = window.location.pathname.includes('/pages/');
    if (isInPages && !asset.startsWith('/') && !asset.startsWith('../')) {
        return '../' + asset;
    }
    return asset;
}

/**
 * Escape HTML to prevent XSS
 * @param {string} text - Text to escape
 * @returns {string} Escaped HTML
 */
function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

/**
 * Format date for display
 * @param {number|Date} date - Date to format
 * @param {boolean} includeTime - Whether to include time
 * @returns {string} Formatted date string
 */
function formatDate(date, includeTime = false) {
    const d = typeof date === 'number' ? new Date(date) : date;
    const options = {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    };
    
    if (includeTime) {
        options.hour = '2-digit';
        options.minute = '2-digit';
    }
    
    return d.toLocaleDateString('en-US', options);
}

/**
 * Get relative time string (e.g., "2 hours ago")
 * @param {number|Date} date - Date to format
 * @returns {string} Relative time string
 */
function getRelativeTime(date) {
    const d = typeof date === 'number' ? new Date(date) : date;
    const now = new Date();
    const diffMs = now - d;
    const diffSecs = Math.floor(diffMs / 1000);
    const diffMins = Math.floor(diffSecs / 60);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);
    
    if (diffSecs < 60) return 'just now';
    if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} week${Math.floor(diffDays / 7) > 1 ? 's' : ''} ago`;
    if (diffDays < 365) return `${Math.floor(diffDays / 30)} month${Math.floor(diffDays / 30) > 1 ? 's' : ''} ago`;
    return `${Math.floor(diffDays / 365)} year${Math.floor(diffDays / 365) > 1 ? 's' : ''} ago`;
}


// ===== Gamification System =====

/**
 * Achievement definitions
 */
const ACHIEVEMENTS = {
    // Study time achievements
    first_session: {
        id: 'first_session',
        title: 'First Steps',
        description: 'Complete your first study session',
        icon: '🎯',
        category: 'study',
        requirement: { type: 'sessions', count: 1 }
    },
    study_10_sessions: {
        id: 'study_10_sessions',
        title: 'Getting Started',
        description: 'Complete 10 study sessions',
        icon: '📚',
        category: 'study',
        requirement: { type: 'sessions', count: 10 }
    },
    study_50_sessions: {
        id: 'study_50_sessions',
        title: 'Dedicated Learner',
        description: 'Complete 50 study sessions',
        icon: '🌟',
        category: 'study',
        requirement: { type: 'sessions', count: 50 }
    },
    study_100_sessions: {
        id: 'study_100_sessions',
        title: 'Study Master',
        description: 'Complete 100 study sessions',
        icon: '👑',
        category: 'study',
        requirement: { type: 'sessions', count: 100 }
    },
    
    // Study time duration achievements
    study_1_hour: {
        id: 'study_1_hour',
        title: 'Hour of Power',
        description: 'Study for 1 hour total',
        icon: '⏰',
        category: 'time',
        requirement: { type: 'total_time', seconds: 3600 }
    },
    study_10_hours: {
        id: 'study_10_hours',
        title: 'Time Investor',
        description: 'Study for 10 hours total',
        icon: '⏳',
        category: 'time',
        requirement: { type: 'total_time', seconds: 36000 }
    },
    study_50_hours: {
        id: 'study_50_hours',
        title: 'Knowledge Seeker',
        description: 'Study for 50 hours total',
        icon: '📖',
        category: 'time',
        requirement: { type: 'total_time', seconds: 180000 }
    },
    study_100_hours: {
        id: 'study_100_hours',
        title: 'Time Champion',
        description: 'Study for 100 hours total',
        icon: '🏆',
        category: 'time',
        requirement: { type: 'total_time', seconds: 360000 }
    },
    
    // Streak achievements
    streak_3: {
        id: 'streak_3',
        title: 'Building Momentum',
        description: 'Maintain a 3-day study streak',
        icon: '🔥',
        category: 'streak',
        requirement: { type: 'streak', days: 3 }
    },
    streak_7: {
        id: 'streak_7',
        title: 'Week Warrior',
        description: 'Maintain a 7-day study streak',
        icon: '💪',
        category: 'streak',
        requirement: { type: 'streak', days: 7 }
    },
    streak_30: {
        id: 'streak_30',
        title: 'Monthly Master',
        description: 'Maintain a 30-day study streak',
        icon: '🌙',
        category: 'streak',
        requirement: { type: 'streak', days: 30 }
    },
    streak_100: {
        id: 'streak_100',
        title: 'Unstoppable',
        description: 'Maintain a 100-day study streak',
        icon: '⚡',
        category: 'streak',
        requirement: { type: 'streak', days: 100 }
    },
    
    // Flashcard achievements
    flashcard_10: {
        id: 'flashcard_10',
        title: 'Card Collector',
        description: 'Create 10 flashcards',
        icon: '🃏',
        category: 'flashcard',
        requirement: { type: 'flashcards_created', count: 10 }
    },
    flashcard_50: {
        id: 'flashcard_50',
        title: 'Deck Builder',
        description: 'Create 50 flashcards',
        icon: '🎴',
        category: 'flashcard',
        requirement: { type: 'flashcards_created', count: 50 }
    },
    flashcard_review_100: {
        id: 'flashcard_review_100',
        title: 'Review Champion',
        description: 'Review 100 flashcards',
        icon: '🔄',
        category: 'flashcard',
        requirement: { type: 'flashcards_reviewed', count: 100 }
    },
    
    // Quiz achievements
    quiz_first: {
        id: 'quiz_first',
        title: 'Quiz Taker',
        description: 'Complete your first quiz',
        icon: '📝',
        category: 'quiz',
        requirement: { type: 'quizzes_completed', count: 1 }
    },
    quiz_10: {
        id: 'quiz_10',
        title: 'Quiz Enthusiast',
        description: 'Complete 10 quizzes',
        icon: '✍️',
        category: 'quiz',
        requirement: { type: 'quizzes_completed', count: 10 }
    },
    quiz_perfect: {
        id: 'quiz_perfect',
        title: 'Perfect Score',
        description: 'Get 100% on a quiz',
        icon: '💯',
        category: 'quiz',
        requirement: { type: 'quiz_perfect_score', count: 1 }
    },
    quiz_perfect_5: {
        id: 'quiz_perfect_5',
        title: 'Perfectionist',
        description: 'Get 100% on 5 quizzes',
        icon: '🌟',
        category: 'quiz',
        requirement: { type: 'quiz_perfect_score', count: 5 }
    },
    
    // Special achievements
    early_bird: {
        id: 'early_bird',
        title: 'Early Bird',
        description: 'Complete a study session before 7 AM',
        icon: '🌅',
        category: 'special',
        requirement: { type: 'early_session', hour: 7 }
    },
    night_owl: {
        id: 'night_owl',
        title: 'Night Owl',
        description: 'Complete a study session after 10 PM',
        icon: '🦉',
        category: 'special',
        requirement: { type: 'late_session', hour: 22 }
    },
    mood_tracker: {
        id: 'mood_tracker',
        title: 'Mood Tracker',
        description: 'Log your mood 10 times',
        icon: '😊',
        category: 'special',
        requirement: { type: 'moods_logged', count: 10 }
    },
    goal_setter: {
        id: 'goal_setter',
        title: 'Goal Setter',
        description: 'Set your first study goal',
        icon: '🎯',
        category: 'special',
        requirement: { type: 'goals_set', count: 1 }
    }
};

/**
 * Level thresholds and XP requirements
 */
const LEVEL_THRESHOLDS = [
    { level: 1, xp: 0, title: 'Beginner' },
    { level: 2, xp: 100, title: 'Novice' },
    { level: 3, xp: 250, title: 'Learner' },
    { level: 4, xp: 500, title: 'Student' },
    { level: 5, xp: 1000, title: 'Scholar' },
    { level: 6, xp: 1750, title: 'Dedicated' },
    { level: 7, xp: 2750, title: 'Expert' },
    { level: 8, xp: 4000, title: 'Master' },
    { level: 9, xp: 6000, title: 'Guru' },
    { level: 10, xp: 8500, title: 'Legend' }
];

/**
 * XP rewards for different actions
 */
const XP_REWARDS = {
    session_completed: 10,
    session_completed_long: 25, // 30+ minutes
    quiz_completed: 15,
    quiz_perfect: 30,
    flashcard_created: 5,
    flashcard_reviewed: 2,
    goal_achieved: 50,
    streak_day: 5,
    mood_logged: 3
};

/**
 * Get or initialize gamification data
 */
function getGamificationData() {
    return LumaData.getValidated('luma_gamification', validateGamificationData, getDefaultGamificationData);
}

/**
 * Default gamification data structure
 */
function getDefaultGamificationData() {
    return {
        xp: 0,
        level: 1,
        achievements: [],
        unlockedAchievements: [],
        stats: {
            totalSessions: 0,
            totalStudyTime: 0,
            flashcardsCreated: 0,
            flashcardsReviewed: 0,
            quizzesCompleted: 0,
            perfectQuizzes: 0,
            moodsLogged: 0,
            goalsSet: 0,
            maxStreak: 0
        },
        milestones: []
    };
}

/**
 * Validate gamification data
 */
function validateGamificationData(data) {
    if (!data || typeof data !== 'object') return false;
    return data.hasOwnProperty('xp') && 
           data.hasOwnProperty('level') && 
           Array.isArray(data.achievements) &&
           data.hasOwnProperty('stats');
}

/**
 * Add XP and check for level up
 * @param {number} amount - Amount of XP to add
 * @returns {Object} Result with levelUp flag and new level
 */
function addXP(amount) {
    const gamification = getGamificationData();
    const oldLevel = gamification.level;
    gamification.xp += amount;
    
    // Check for level up
    const newLevel = calculateLevel(gamification.xp);
    const leveledUp = newLevel > oldLevel;
    
    if (leveledUp) {
        gamification.level = newLevel;
        showLevelUpNotification(newLevel);
    }
    
    LumaData.set('luma_gamification', gamification);
    
    return {
        leveledUp: leveledUp,
        oldLevel: oldLevel,
        newLevel: newLevel,
        totalXP: gamification.xp
    };
}

/**
 * Calculate level from XP
 * @param {number} xp - Total XP
 * @returns {number} Current level
 */
function calculateLevel(xp) {
    for (let i = LEVEL_THRESHOLDS.length - 1; i >= 0; i--) {
        if (xp >= LEVEL_THRESHOLDS[i].xp) {
            return LEVEL_THRESHOLDS[i].level;
        }
    }
    return 1;
}

/**
 * Get level info for current XP
 * @param {number} xp - Total XP
 * @returns {Object} Level information
 */
function getLevelInfo(xp) {
    const currentLevel = calculateLevel(xp);
    const currentThreshold = LEVEL_THRESHOLDS.find(t => t.level === currentLevel);
    const nextThreshold = LEVEL_THRESHOLDS.find(t => t.level === currentLevel + 1);
    
    if (!nextThreshold) {
        return {
            level: currentLevel,
            title: currentThreshold.title,
            currentXP: xp,
            xpForCurrentLevel: currentThreshold.xp,
            xpForNextLevel: null,
            xpNeeded: 0,
            progress: 100,
            isMaxLevel: true
        };
    }
    
    const xpInCurrentLevel = xp - currentThreshold.xp;
    const xpNeededForNextLevel = nextThreshold.xp - currentThreshold.xp;
    const progress = Math.round((xpInCurrentLevel / xpNeededForNextLevel) * 100);
    
    return {
        level: currentLevel,
        title: currentThreshold.title,
        currentXP: xp,
        xpForCurrentLevel: currentThreshold.xp,
        xpForNextLevel: nextThreshold.xp,
        xpNeeded: nextThreshold.xp - xp,
        xpInCurrentLevel: xpInCurrentLevel,
        xpNeededForNextLevel: xpNeededForNextLevel,
        progress: progress,
        isMaxLevel: false
    };
}

/**
 * Check and unlock achievements
 * @returns {Array} Newly unlocked achievements
 */
function checkAchievements() {
    const gamification = getGamificationData();
    const sessionsData = LumaData.getSessions();
    const flashcardsData = LumaData.getFlashcards();
    const quizzesData = LumaData.getQuizzes();
    const moodsData = LumaData.getMoods();
    const goalsData = LumaData.get('luma_goals') || { goals: [] };
    
    const newlyUnlocked = [];
    
    // Calculate current stats
    const stats = {
        totalSessions: sessionsData.sessions.filter(s => s.completed).length,
        totalStudyTime: getTotalStudyTime(),
        currentStreak: getCurrentStreak(),
        flashcardsCreated: flashcardsData.cards.length,
        flashcardsReviewed: flashcardsData.cards.filter(c => c.lastReviewed).length,
        quizzesCompleted: quizzesData.attempts.length,
        perfectQuizzes: quizzesData.attempts.filter(a => a.score === a.totalQuestions).length,
        moodsLogged: moodsData.history.length,
        goalsSet: goalsData.goals.length,
        earlySessions: sessionsData.sessions.filter(s => new Date(s.startTime).getHours() < 7).length,
        lateSessions: sessionsData.sessions.filter(s => new Date(s.startTime).getHours() >= 22).length
    };
    
    // Update max streak
    if (stats.currentStreak > gamification.stats.maxStreak) {
        gamification.stats.maxStreak = stats.currentStreak;
    }
    
    // Check each achievement
    Object.values(ACHIEVEMENTS).forEach(achievement => {
        // Skip if already unlocked
        if (gamification.unlockedAchievements.includes(achievement.id)) {
            return;
        }
        
        let unlocked = false;
        const req = achievement.requirement;
        
        switch (req.type) {
            case 'sessions':
                unlocked = stats.totalSessions >= req.count;
                break;
            case 'total_time':
                unlocked = stats.totalStudyTime >= req.seconds;
                break;
            case 'streak':
                unlocked = stats.currentStreak >= req.days;
                break;
            case 'flashcards_created':
                unlocked = stats.flashcardsCreated >= req.count;
                break;
            case 'flashcards_reviewed':
                unlocked = stats.flashcardsReviewed >= req.count;
                break;
            case 'quizzes_completed':
                unlocked = stats.quizzesCompleted >= req.count;
                break;
            case 'quiz_perfect_score':
                unlocked = stats.perfectQuizzes >= req.count;
                break;
            case 'early_session':
                unlocked = stats.earlySessions >= 1;
                break;
            case 'late_session':
                unlocked = stats.lateSessions >= 1;
                break;
            case 'moods_logged':
                unlocked = stats.moodsLogged >= req.count;
                break;
            case 'goals_set':
                unlocked = stats.goalsSet >= req.count;
                break;
        }
        
        if (unlocked) {
            gamification.unlockedAchievements.push(achievement.id);
            gamification.achievements.push({
                id: achievement.id,
                unlockedAt: Date.now()
            });
            newlyUnlocked.push(achievement);
        }
    });
    
    // Update stats
    gamification.stats = {
        ...gamification.stats,
        totalSessions: stats.totalSessions,
        totalStudyTime: stats.totalStudyTime,
        flashcardsCreated: stats.flashcardsCreated,
        flashcardsReviewed: stats.flashcardsReviewed,
        quizzesCompleted: stats.quizzesCompleted,
        perfectQuizzes: stats.perfectQuizzes,
        moodsLogged: stats.moodsLogged,
        goalsSet: stats.goalsSet
    };
    
    LumaData.set('luma_gamification', gamification);
    
    // Show notifications for newly unlocked achievements
    newlyUnlocked.forEach(achievement => {
        showAchievementNotification(achievement);
    });
    
    return newlyUnlocked;
}

/**
 * Show achievement unlock notification
 * @param {Object} achievement - Achievement object
 */
function showAchievementNotification(achievement) {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = 'achievement-notification glass-card';
    notification.innerHTML = `
        <div class="achievement-icon">${achievement.icon}</div>
        <div class="achievement-content">
            <div class="achievement-title">Achievement Unlocked!</div>
            <div class="achievement-name">${achievement.title}</div>
            <div class="achievement-description">${achievement.description}</div>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => {
        notification.classList.add('show');
    }, 100);
    
    // Auto-hide after 5 seconds
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 5000);
    
    // Play sound if available
    playNotificationSound();
}

/**
 * Show level up notification
 * @param {number} newLevel - New level reached
 */
function showLevelUpNotification(newLevel) {
    const levelInfo = LEVEL_THRESHOLDS.find(t => t.level === newLevel);
    
    const notification = document.createElement('div');
    notification.className = 'level-up-notification glass-card';
    notification.innerHTML = `
        <div class="level-up-icon">🎉</div>
        <div class="level-up-content">
            <div class="level-up-title">Level Up!</div>
            <div class="level-up-level">Level ${newLevel}</div>
            <div class="level-up-title-name">${levelInfo ? levelInfo.title : ''}</div>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => {
        notification.classList.add('show');
    }, 100);
    
    // Auto-hide after 5 seconds
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 5000);
    
    // Play sound if available
    playNotificationSound();
}

/**
 * Play notification sound
 */
function playNotificationSound() {
    const settings = LumaData.getSettings();
    if (!settings.notifications) return;
    
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
        oscillator.frequency.setValueAtTime(1000, audioContext.currentTime + 0.1);
        
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.3);
    } catch (e) {
        // Silently fail if audio not supported
    }
}

/**
 * Record milestone celebration
 * @param {string} type - Milestone type
 * @param {Object} data - Milestone data
 */
function recordMilestone(type, data) {
    const gamification = getGamificationData();
    
    gamification.milestones.push({
        id: generateUUID(),
        type: type,
        data: data,
        timestamp: Date.now()
    });
    
    LumaData.set('luma_gamification', gamification);
}

/**
 * Get achievement progress
 * @param {string} achievementId - Achievement ID
 * @returns {Object} Progress information
 */
function getAchievementProgress(achievementId) {
    const achievement = ACHIEVEMENTS[achievementId];
    if (!achievement) return null;
    
    const gamification = getGamificationData();
    const isUnlocked = gamification.unlockedAchievements.includes(achievementId);
    
    if (isUnlocked) {
        const unlockedData = gamification.achievements.find(a => a.id === achievementId);
        return {
            unlocked: true,
            progress: 100,
            unlockedAt: unlockedData ? unlockedData.unlockedAt : null
        };
    }
    
    // Calculate progress for locked achievements
    const sessionsData = LumaData.getSessions();
    const flashcardsData = LumaData.getFlashcards();
    const quizzesData = LumaData.getQuizzes();
    const moodsData = LumaData.getMoods();
    const goalsData = LumaData.get('luma_goals') || { goals: [] };
    
    const req = achievement.requirement;
    let current = 0;
    let target = 0;
    
    switch (req.type) {
        case 'sessions':
            current = sessionsData.sessions.filter(s => s.completed).length;
            target = req.count;
            break;
        case 'total_time':
            current = getTotalStudyTime();
            target = req.seconds;
            break;
        case 'streak':
            current = getCurrentStreak();
            target = req.days;
            break;
        case 'flashcards_created':
            current = flashcardsData.cards.length;
            target = req.count;
            break;
        case 'flashcards_reviewed':
            current = flashcardsData.cards.filter(c => c.lastReviewed).length;
            target = req.count;
            break;
        case 'quizzes_completed':
            current = quizzesData.attempts.length;
            target = req.count;
            break;
        case 'quiz_perfect_score':
            current = quizzesData.attempts.filter(a => a.score === a.totalQuestions).length;
            target = req.count;
            break;
        case 'moods_logged':
            current = moodsData.history.length;
            target = req.count;
            break;
        case 'goals_set':
            current = goalsData.goals.length;
            target = req.count;
            break;
        case 'early_session':
        case 'late_session':
            current = 0;
            target = 1;
            break;
    }
    
    const progress = target > 0 ? Math.min(100, Math.round((current / target) * 100)) : 0;
    
    return {
        unlocked: false,
        progress: progress,
        current: current,
        target: target
    };
}

/**
 * Get all achievements with progress
 * @returns {Array} Array of achievements with progress
 */
function getAllAchievementsWithProgress() {
    return Object.values(ACHIEVEMENTS).map(achievement => {
        const progress = getAchievementProgress(achievement.id);
        return {
            ...achievement,
            ...progress
        };
    });
}

/**
 * Award XP for completing an action
 * @param {string} action - Action type
 * @param {Object} data - Additional data
 */
function awardXP(action, data = {}) {
    let xpAmount = 0;
    
    switch (action) {
        case 'session_completed':
            xpAmount = data.duration >= 1800 ? XP_REWARDS.session_completed_long : XP_REWARDS.session_completed;
            // Award streak XP
            const streak = getCurrentStreak();
            if (streak > 0) {
                xpAmount += XP_REWARDS.streak_day;
            }
            break;
        case 'quiz_completed':
            xpAmount = XP_REWARDS.quiz_completed;
            if (data.perfect) {
                xpAmount += XP_REWARDS.quiz_perfect;
            }
            break;
        case 'flashcard_created':
            xpAmount = XP_REWARDS.flashcard_created;
            break;
        case 'flashcard_reviewed':
            xpAmount = XP_REWARDS.flashcard_reviewed;
            break;
        case 'goal_achieved':
            xpAmount = XP_REWARDS.goal_achieved;
            break;
        case 'streak_day':
            xpAmount = XP_REWARDS.streak_day;
            break;
        case 'mood_logged':
            xpAmount = XP_REWARDS.mood_logged;
            break;
    }
    
    if (xpAmount > 0) {
        const result = addXP(xpAmount);
        checkAchievements();
        return result;
    }
    
    return null;
}

/**
 * Show milestone celebration
 * @param {string} title - Milestone title
 * @param {string} message - Milestone message
 * @param {string} icon - Milestone icon
 */
function showMilestoneCelebration(title, message, icon = '🎉') {
    const celebration = document.createElement('div');
    celebration.className = 'milestone-celebration';
    celebration.innerHTML = `
        <div class="milestone-content glass-card">
            <div class="milestone-icon">${icon}</div>
            <div class="milestone-title">${title}</div>
            <div class="milestone-message">${message}</div>
            <button class="btn btn-primary" onclick="this.closest('.milestone-celebration').remove()">
                Awesome!
            </button>
        </div>
    `;
    
    document.body.appendChild(celebration);
    
    // Record milestone
    recordMilestone('celebration', { title, message, icon });
    
    // Play sound
    playNotificationSound();
}

/**
 * Check for milestone achievements
 */
function checkMilestones() {
    const gamification = getGamificationData();
    const sessionsData = LumaData.getSessions();
    const totalSessions = sessionsData.sessions.filter(s => s.completed).length;
    const totalTime = getTotalStudyTime();
    const streak = getCurrentStreak();
    
    // Check for milestone sessions
    if (totalSessions === 10 && !gamification.milestones.find(m => m.type === 'sessions_10')) {
        showMilestoneCelebration(
            '10 Sessions Complete!',
            'You\'ve completed 10 study sessions. You\'re building great habits!',
            '🎯'
        );
    } else if (totalSessions === 50 && !gamification.milestones.find(m => m.type === 'sessions_50')) {
        showMilestoneCelebration(
            '50 Sessions Milestone!',
            'Half a hundred sessions! Your dedication is impressive!',
            '🌟'
        );
    } else if (totalSessions === 100 && !gamification.milestones.find(m => m.type === 'sessions_100')) {
        showMilestoneCelebration(
            '100 Sessions Achievement!',
            'You\'ve reached 100 study sessions! You\'re a true scholar!',
            '👑'
        );
    }
    
    // Check for time milestones (in hours)
    const hours = Math.floor(totalTime / 3600);
    if (hours === 10 && !gamification.milestones.find(m => m.type === 'hours_10')) {
        showMilestoneCelebration(
            '10 Hours of Study!',
            'You\'ve invested 10 hours in learning. Knowledge is power!',
            '⏰'
        );
    } else if (hours === 50 && !gamification.milestones.find(m => m.type === 'hours_50')) {
        showMilestoneCelebration(
            '50 Hours Milestone!',
            'Fifty hours of focused learning! You\'re becoming an expert!',
            '📚'
        );
    } else if (hours === 100 && !gamification.milestones.find(m => m.type === 'hours_100')) {
        showMilestoneCelebration(
            '100 Hours Achievement!',
            'One hundred hours of dedication! You\'re a learning champion!',
            '🏆'
        );
    }
    
    // Check for streak milestones
    if (streak === 7 && !gamification.milestones.find(m => m.type === 'streak_7')) {
        showMilestoneCelebration(
            'Week Streak!',
            'You\'ve studied for 7 days in a row! Keep the momentum going!',
            '🔥'
        );
    } else if (streak === 30 && !gamification.milestones.find(m => m.type === 'streak_30')) {
        showMilestoneCelebration(
            'Month Streak!',
            'Thirty days of consistent studying! You\'re unstoppable!',
            '💪'
        );
    } else if (streak === 100 && !gamification.milestones.find(m => m.type === 'streak_100')) {
        showMilestoneCelebration(
            '100 Day Streak!',
            'One hundred days of dedication! You\'re a legend!',
            '⚡'
        );
    }
}

// ===== Service Worker Registration =====
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then((registration) => {
                // Service worker registered successfully
            })
            .catch((error) => {
                console.error('Service worker registration failed:', error);
            });
    });
}

// Listen for service worker messages
if ('serviceWorker' in navigator) {
    navigator.serviceWorker.addEventListener('message', (event) => {
        if (event.data.type === 'SYNC_DATA') {
            // Handle data sync
        }
    });
}
