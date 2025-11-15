# 🌟 LumaStudy - Emotion-Aware Study Companion

> An intelligent study companion that adapts to your mood, helping you learn more effectively with personalized study sessions, flashcards, quizzes, and comprehensive analytics.

## ✨ Features

### 📚 Core Learning Tools
- **Smart Flashcards** - Create, organize, and review flashcards with SM-2 spaced repetition algorithm
- **Interactive Quizzes** - Build custom quizzes with multiple question types and instant feedback
- **Study Sessions** - Mood-adaptive Pomodoro timer with customizable durations
- **Syllabus Management** - Organize your courses, units, and topics hierarchically

### 🎯 Intelligent Features
- **Mood-Based Adaptation** - Study sessions adjust based on your current emotional state
- **Spaced Repetition** - Scientifically-proven SM-2 algorithm for optimal retention
- **Progress Tracking** - Comprehensive analytics and insights into your learning journey
- **Deck Sharing** - Export and import flashcard decks with friends

### 🎨 User Experience
- **Glassmorphism Design** - Modern, beautiful UI with smooth animations
- **Fully Responsive** - Optimized for mobile, tablet, and desktop
- **Accessibility First** - WCAG 2.1 AA compliant with keyboard navigation
- **Offline Support** - Service worker enables offline functionality
- **Dark Mode** - Eye-friendly design optimized for extended study sessions

## 🚀 Quick Start

### Prerequisites
- Modern web browser (Chrome, Firefox, Safari, Edge)
- No installation required - runs entirely in the browser!

### Getting Started
1. Open `index.html` in your web browser
2. Create an account or continue as guest
3. Start creating flashcards, quizzes, or begin a study session
4. Track your progress on the dashboard

## 📱 Technology Stack

- **Frontend**: Pure HTML5, CSS3, JavaScript (ES6+)
- **Storage**: LocalStorage for client-side data persistence
- **PWA**: Service Worker for offline support and caching
- **Design**: Custom glassmorphism CSS with CSS Grid and Flexbox
- **Charts**: Chart.js for analytics visualization

## 🎓 How to Use

### Creating Flashcards
1. Navigate to Flashcards → Create New Deck
2. Add a title and description for your deck
3. Add cards with questions and answers
4. Start reviewing with spaced repetition

### Taking Quizzes
1. Go to Quizzes → Create New Quiz
2. Add multiple-choice questions
3. Take the quiz and get instant feedback
4. Review your results and track progress

### Study Sessions
1. Select your current mood
2. Start a Pomodoro session (duration adapts to your mood)
3. Focus during work periods
4. Take breaks when prompted
5. Track your study time and patterns

### Managing Syllabi
1. Create a syllabus for your course
2. Add units and topics
3. Link flashcards and quizzes to topics
4. Track completion progress

## 🎨 Customization

### Themes
- Multiple color schemes available
- Custom theme creation
- Mood-based color adaptation

### Study Settings
- Adjustable session durations
- Custom break intervals
- Notification preferences
- Ambient sound options

## 📊 Analytics

Track your learning with comprehensive analytics:
- Study time breakdown
- Flashcard mastery rates
- Quiz performance trends
- Mood-performance correlations
- Weekly and monthly reports

## ♿ Accessibility

LumaStudy is built with accessibility in mind:
- Full keyboard navigation support
- Screen reader compatible
- ARIA labels and roles
- High contrast mode support
- Reduced motion preferences
- Minimum 44px touch targets on mobile

## 🔒 Privacy & Data

- All data stored locally in your browser
- No server-side storage or tracking
- Export your data anytime
- Complete data portability
- No account required (optional)

## 📱 Mobile Support

Fully optimized for mobile devices:
- Responsive design (320px - 2560px+)
- Touch-optimized interactions
- Landscape and portrait modes
- iOS and Android compatible
- Progressive Web App (PWA) ready

## 🌐 Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Opera 76+

## 🛠️ Development

### Project Structure
```
lumastudy/
├── index.html              # Landing page
├── style.css               # Main stylesheet
├── script.js               # Core JavaScript
├── sw.js                   # Service worker
├── pages/                  # Application pages
│   ├── dashboard.html
│   ├── flashcards-home.html
│   ├── quiz-home.html
│   ├── session-home.html
│   └── ...
├── components/             # Reusable components
│   ├── header.html
│   └── footer.html
└── README.md
```

### Key Features Implementation

#### Spaced Repetition (SM-2 Algorithm)
```javascript
// Implemented in flashcard-review.html
function updateCardWithSM2(card, quality) {
    // Quality: 0=Again, 1=Hard, 2=Good, 3=Easy
    // Updates ease factor, interval, and next review date
}
```

#### Mood Adaptation
```javascript
// Implemented in script.js
function getMoodAdaptation() {
    // Returns adapted session duration based on mood
    // Sleepy: 15min sessions, 10min breaks
    // Stressed: 20min sessions, 5min breaks
    // Energized: 45min sessions, 5min breaks
    // Distracted: 10min sessions, 3min breaks
}
```

## 🤝 Contributing

Contributions are welcome! Areas for improvement:
- Additional quiz question types
- More theme options
- Enhanced analytics
- Social features
- Mobile app version

## 📄 License

This project is open source and available under the MIT License.

## 🙏 Acknowledgments

- Inspired by evidence-based learning techniques
- SM-2 algorithm by Piotr Wozniak
- Pomodoro Technique by Francesco Cirillo
- Modern glassmorphism design trends

## 📞 Support

For issues, questions, or suggestions:
- Open an issue on GitHub
- Check the FAQ section
- Review the documentation

## 🗺️ Roadmap

### Upcoming Features
- [ ] Cloud sync (optional)
- [ ] Collaborative study groups
- [ ] AI-powered study recommendations
- [ ] Voice input for flashcards
- [ ] Gamification and achievements
- [ ] Study buddy matching
- [ ] Advanced analytics with ML insights

## 📈 Performance

- Lighthouse Score: 90+ (all categories)
- First Contentful Paint: < 1.5s
- Time to Interactive: < 3.5s
- Fully responsive and accessible
- Offline-capable with service worker

## 🎯 Use Cases

- **Students**: Organize course materials and study efficiently
- **Professionals**: Learn new skills with spaced repetition
- **Teachers**: Create study materials for students
- **Lifelong Learners**: Track progress across multiple subjects

---

**Made with ❤️ for learners everywhere**

*Study smarter, not harder with LumaStudy* ✨
