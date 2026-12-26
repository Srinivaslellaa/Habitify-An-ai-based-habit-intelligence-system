# Habitify - AI-Powered Habit Tracker

A modern, futuristic habit tracker application with AI integration for intelligent habit suggestions, analytics, and personalized productivity insights.

## 🚀 Features

### Core Habit Management
- **Add/Edit/Delete Habits**: Full CRUD operations for personal habits
- **Category Organization**: Pre-built categories (Diet, Exercise, Study, Gardening, Sleep, Meditation, etc.) + custom categories
- **Daily Tracking**: Mark habits as complete for each day with streak tracking
- **Habit Templates**: Quick-start templates for common habit categories
- **Flexible Scheduling**: Daily, weekly, or custom frequency options

### AI Intelligence (Gemini Integration)
- **Smart Habit Suggestions**: AI-powered habit recommendations based on user goals
- **Personalized Insights**: Intelligent analysis of habit patterns and suggestions
- **Motivational Messages**: Context-aware encouragement based on user progress
- **Optimization Tips**: AI suggestions for improving habit consistency
- **Goal Analysis**: Analyze habit data to provide actionable productivity insights

### Analytics & Visualization
- **Progress Dashboard**: Visual overview of habit completion rates
- **Streak Tracking**: Monitor and visualize habit streaks
- **Category Analytics**: Breakdown of performance by habit category
- **Trend Analysis**: Weekly/monthly progress trends
- **Missing Habit Detection**: Identify patterns of skipped habits
- **Productivity Score**: Overall productivity metric based on habit consistency
- **Calendar View**: Visual calendar showing habit completion history

### User Experience
- **Offline-First Architecture**: Full functionality without internet connection
- **Responsive Design**: Optimized for desktop, tablet, and mobile devices
- **Dark/Light Mode**: Modern theme switching
- **Gamification**: Achievement badges, level progression, and rewards
- **Reminders**: Custom notification times for habit reminders
- **Quick Actions**: One-tap habit completion and management

### Data Management
- **Local Storage**: Offline data persistence using IndexedDB
- **Data Export**: Export habit data for backup
- **Data Import**: Import habit data from backup files
- **Privacy First**: All data stored locally on user device

## 🛠️ Tech Stack

### Frontend Framework
- **React 18+**: Modern UI library with hooks
- **TypeScript**: Type-safe development
- **Vite**: Fast build tool and development server

### UI Components & Styling
- **shadcn/ui**: Modern, accessible component library
- **Tailwind CSS**: Utility-first CSS framework
- **Framer Motion**: Smooth animations and transitions
- **Lucide Icons**: Modern icon set

### Data & State Management
- **IndexedDB (via Dexie.js)**: Offline database for habit data
- **Zustand**: Lightweight state management
- **React Query**: Data fetching and caching (for future online features)

### Analytics & Visualization
- **Recharts**: Beautiful, responsive charts
- **Chart.js**: Additional visualization options
- **D3.js**: Advanced data visualization (if needed)

### AI Integration
- **Google Gemini API**: AI suggestions, habit analysis, and coaching
- **Express proxy**: Keeps the Gemini API key server-side

### Build & Development
- **Vite**: Build tool and dev server
- **ESLint**: Code linting
- **Prettier**: Code formatting
- **TypeScript**: Static type checking

## 📁 Project Structure

```
habitify/
├── public/
│   └── assets/
│       ├── icons/
│       └── images/
├── src/
│   ├── components/
│   │   ├── ui/                    # shadcn/ui components
│   │   ├── habits/
│   │   │   ├── HabitCard.tsx
│   │   │   ├── HabitForm.tsx
│   │   │   ├── HabitList.tsx
│   │   │   └── CategorySelector.tsx
│   │   ├── analytics/
│   │   │   ├── Dashboard.tsx
│   │   │   ├── ProgressChart.tsx
│   │   │   ├── StreakDisplay.tsx
│   │   │   └── CalendarView.tsx
│   │   ├── ai/
│   │   │   ├── AISuggestions.tsx
│   │   │   ├── InsightPanel.tsx
│   │   │   └── ChatInterface.tsx
│   │   ├── layout/
│   │   │   ├── Header.tsx
│   │   │   ├── Sidebar.tsx
│   │   │   └── ThemeToggle.tsx
│   │   └── common/
│   │       ├── Button.tsx
│   │       ├── Modal.tsx
│   │       └── Notification.tsx
│   ├── hooks/
│   │   ├── useHabits.ts
│   │   ├── useAnalytics.ts
│   │   ├── useAI.ts
│   │   └── useLocalStorage.ts
│   ├── lib/
│   │   ├── db/
│   │   │   ├── index.ts             # IndexedDB setup
│   │   │   ├── schema.ts            # Database schema
│   │   │   └── migrations.ts        # Database migrations
│   │   ├── ai/
│   │   │   ├── gemini.ts            # Gemini client
│   │   │   ├── prompts.ts           # AI prompt templates
│   │   │   └── types.ts             # AI-related types
│   │   ├── utils/
│   │   │   ├── dateHelpers.ts
│   │   │   ├── analytics.ts
│   │   │   └── validation.ts
│   │   └── constants.ts
│   ├── store/
│   │   ├── habitStore.ts
│   │   ├── userStore.ts
│   │   └── uiStore.ts
│   ├── types/
│   │   ├── habit.ts
│   │   ├── category.ts
│   │   ├── user.ts
│   │   └── analytics.ts
│   ├── pages/
│   │   ├── Dashboard.tsx
│   │   ├── Habits.tsx
│   │   ├── Analytics.tsx
│   │   ├── Settings.tsx
│   │   └── AIAssistant.tsx
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── .env.example
├── .env.local
├── .gitignore
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.js
├── components.json                   # shadcn/ui config
└── README.md
```

## 🗄️ Data Schema

### Habit
```typescript
interface Habit {
  id: string;
  name: string;
  description: string;
  categoryId: string;
  frequency: 'daily' | 'weekly' | 'custom';
  targetDays: number[];              // Days of week for weekly habits
  createdAt: Date;
  updatedAt: Date;
  isActive: boolean;
  color: string;
  icon: string;
  reminderTime?: string;             // HH:MM format
  difficulty: 'easy' | 'medium' | 'hard';
}
```

### Category
```typescript
interface Category {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  isDefault: boolean;
  habits: string[];                 // Habit IDs
}
```

### HabitLog
```typescript
interface HabitLog {
  id: string;
  habitId: string;
  date: Date;                       // Completion date
  completedAt: Date;
  note?: string;
  mood?: 'great' | 'good' | 'okay' | 'bad';
}
```

### User
```typescript
interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  preferences: {
    theme: 'light' | 'dark' | 'system';
    timezone: string;
    weekStart: 'sunday' | 'monday';
  };
  createdAt: Date;
}
```

### AIInsight
```typescript
interface AIInsight {
  id: string;
  type: 'suggestion' | 'insight' | 'motivation' | 'warning';
  content: string;
  habitIds: string[];
  createdAt: Date;
  isRead: boolean;
}
```

## 🔐 Authentication & Authorization (Future Online Version)

### Planned Features
- **Email/Password Authentication**: Traditional auth
- **OAuth Integration**: Google, GitHub, etc.
- **Session Management**: Secure token-based auth
- **Role-Based Access**: Admin, user roles
- **Data Synchronization**: Cross-device sync
- **Cloud Backup**: Secure cloud storage

### Implementation Plan
1. Integrate Supabase or Firebase for authentication
2. Implement JWT token management
3. Add API endpoints for user management
4. Create data synchronization logic
5. Implement conflict resolution for offline changes

## 📊 Analytics Features

### Metrics Tracked
- **Completion Rate**: Percentage of habits completed
- **Streak Count**: Current and best streaks
- **Category Performance**: Breakdown by habit type
- **Weekly Trends**: Week-over-week progress
- **Habit Consistency**: Most/least consistent habits
- **Productivity Score**: Overall performance metric

### Visualizations
- **Line Charts**: Progress over time
- **Bar Charts**: Category comparison
- **Heat Maps**: Activity patterns
- **Pie Charts**: Habit distribution
- **Calendar View**: Daily completion history

## 🤖 AI Integration Architecture

### Gemini API Usage
1. **Habit Suggestions**: Generate personalized habit recommendations
2. **Pattern Analysis**: Analyze habit completion patterns
3. **Motivational Content**: Generate context-aware encouragement
4. **Optimization Tips**: Suggest improvements for habit consistency
5. **Goal Breakdown**: Break down large goals into actionable habits

The browser sends requests to the local `/api/gemini` route. During development, Vite forwards
these requests to the Express proxy in `server/gemini-proxy`; the proxy reads `GEMINI_API_KEY`
from the server-side `.env.local` file and calls Gemini. Do not expose this key with a `VITE_`
environment variable.

## 🎨 UI/UX Design Principles

### Design Philosophy
- **Futuristic & Modern**: Clean, minimal design with subtle animations
- **Accessibility**: WCAG AA compliant contrast ratios
- **Responsive**: Mobile-first approach
- **Intuitive**: Clear navigation and user flows
- **Performance**: Fast load times and smooth interactions

### Color Palette
- **Primary**: Deep blue/purple gradient
- **Accent**: Vibrant green for success, orange for warnings
- **Neutral**: Slate grays for text and backgrounds
- **Dark Mode**: Deep navy with neon accents

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn package manager
- Gemini API key (for AI features)

### Installation
```bash
# Clone the repository
git clone https://github.com/yourusername/habitify.git
cd habitify

# Install dependencies
npm install

# Copy environment file
cp .env.example .env.local

# Add your Gemini API key to the server-side .env.local file.
# Keep this key unprefixed (do not use VITE_).
# GEMINI_API_KEY=your_gemini_api_key

# Start the web app and Gemini proxy together
npm run dev:ai
```

### Build for Production
```bash
npm run build
npm run preview
```

## 📱 Responsive Breakpoints
- **Mobile**: < 640px
- **Tablet**: 640px - 1024px  
- **Desktop**: > 1024px

## 🔧 Future Enhancements

### Phase 2 (Online Features)
- Cloud synchronization
- Social features (friend challenges, leaderboards)
- Advanced AI with personalization
- Web and mobile apps (React Native)

### Phase 3 (Enterprise)
- Team habit tracking
- Admin dashboard
- Advanced analytics
- API for third-party integrations

## 📄 License

MIT License - feel free to use this project for personal or commercial purposes.

## 🤝 Contributing

Contributions are welcome! Please read our contributing guidelines before submitting PRs.

## 📞 Support

For support, email support@habitify.com or open an issue on GitHub.

---

Built with React, TypeScript, and Google Gemini
