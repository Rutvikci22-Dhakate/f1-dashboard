# 🏎️ F1 Dashboard

A modern, interactive Formula 1 dashboard built with **Next.js 14**, **TypeScript**, and **Tailwind CSS**. Features real-time race schedules, driver information, and comprehensive F1 data visualization.

![F1 Dashboard Preview](./public/preview.png)

## ✨ Features

### 📅 Race Schedule
- **Complete 2025 F1 Season** - All 24 Grand Prix races
- **Session Details** - FP1, FP2, FP3, Qualifying, Sprint, and Race sessions
- **Live Timing** - UTC timestamps for all sessions
- **Sprint Weekends** - Special sprint race formatting for 6 sprint weekends

### 🏁 Driver & Team Info
- **Driver Profiles** - Detailed driver information and statistics
- **Team Data** - All 10 F1 constructors
- **Historical Results** - Past performance data

### 🎨 Modern UI/UX
- **Dark/Light Mode** - Seamless theme switching
- **Responsive Design** - Mobile-first approach
- **Smooth Animations** - Framer Motion powered transitions
- **Interactive Components** - Built with Radix UI and shadcn/ui

### ⚡ Performance
- **CSV-Based Data** - Fast, reliable data source
- **Caching Layer** - Redis-based caching for optimal performance
- **TypeScript** - Full type safety across frontend and backend

## 🛠️ Tech Stack

### Frontend
- **Next.js 14** - React framework with App Router
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first CSS framework
- **shadcn/ui** - Beautiful, accessible UI components
- **Framer Motion** - Animation library
- **Radix UI** - Headless UI primitives

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **TypeScript** - Type-safe server development
- **MongoDB Atlas** - Cloud database (optional)
- **CSV Parser** - Direct file-based data processing

### Development Tools
- **ESLint** - Code linting
- **Prettier** - Code formatting
- **Husky** - Git hooks
- **pnpm** - Package manager
- **Nodemon** - Development auto-reload

## 🚀 Quick Start

### Prerequisites
- **Node.js** 18+ 
- **pnpm** (or npm/yarn)
- **Git**

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/f1-dashboard.git
   cd f1-dashboard
   ```

2. **Install frontend dependencies**
   ```bash
   pnpm install
   ```

3. **Install backend dependencies**
   ```bash
   cd server
   pnpm install
   ```

4. **Set up environment variables**
   ```bash
   # In /server directory
   cp .env.example .env
   ```
   
   Update `.env` with your configuration:
   ```env
   NODE_ENV=development
   PORT=4000
   CORS_ORIGIN=http://localhost:3000
   
   # Optional: MongoDB Atlas (if using database features)
   MONGODB_URI=mongodb+srv://your-connection-string
   MONGODB_DB_NAME=f1-dashboard
   ```

5. **Start the development servers**
   
   **Backend** (Terminal 1):
   ```bash
   cd server
   pnpm run dev
   ```
   
   **Frontend** (Terminal 2):
   ```bash
   pnpm run dev
   ```

6. **Open your browser**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:4000

## 📊 Data Management

### CSV Data Source
The application uses a CSV file for race schedule data:

**File Location:** `server/data/f1_2025_schedule_partial.csv`

**Format:**
```csv
round,GrandPrix,circuit,session,datetimeUTC
1,Australian GP,Melbourne,FP1,2025-03-14T01:30:00Z
1,Australian GP,Melbourne,Race,2025-03-16T04:00:00Z
...
```

### Updating Race Data
1. Edit the CSV file directly in `server/data/f1_2025_schedule_partial.csv`
2. Changes are automatically detected within 30 minutes (cache expiration)
3. For immediate updates, restart the backend server

### Data Validation
- **Schema Validation** - Ensures CSV format correctness
- **Error Handling** - Graceful failure without server crashes
- **Type Safety** - TypeScript interfaces for all data structures

## 🌐 API Endpoints

### Race Schedule
```http
GET /api/schedule
```
Returns complete F1 season schedule with all sessions.

**Response Example:**
```json
{
  "MRData": {
    "RaceTable": {
      "season": "2025",
      "Races": [
        {
          "round": "1",
          "raceName": "Australian GP",
          "Circuit": {
            "circuitName": "Melbourne",
            "Location": { "country": "Australia" }
          },
          "date": "2025-03-16",
          "time": "04:00:00",
          "sessions": [
            {
              "session": "Race",
              "date": "2025-03-16",
              "time": "04:00:00",
              "dateTime": "2025-03-16T04:00:00Z"
            }
          ]
        }
      ]
    }
  }
}
```

### Health Check
```http
GET /api/health
```
Returns server status and configuration.

### Additional Endpoints
- `GET /api/drivers` - Driver information
- `GET /api/drivers/:driverId` - Specific driver details  
- `GET /api/sessions` - Session data (if using MongoDB)

## 📁 Project Structure

```
f1-dashboard/
├── app/                        # Next.js App Router
│   ├── drivers/               # Driver pages
│   ├── schedule/              # Schedule pages
│   ├── globals.css           # Global styles
│   ├── layout.tsx            # Root layout
│   └── page.tsx              # Home page
├── components/                # Reusable UI components
│   ├── ui/                   # shadcn/ui components
│   ├── navigation.tsx        # Navigation component
│   └── theme-provider.tsx    # Theme management
├── server/                    # Backend API server
│   ├── src/
│   │   ├── routes/           # API route handlers
│   │   ├── services/         # Business logic services
│   │   ├── models/           # Data models (MongoDB)
│   │   └── server.ts         # Express server setup
│   ├── data/                 # CSV data files
│   └── package.json          # Backend dependencies
├── public/                    # Static assets
├── styles/                    # Additional stylesheets
├── lib/                       # Utility functions
├── hooks/                     # Custom React hooks
└── components.json            # shadcn/ui configuration
```

## 🔧 Configuration

### Frontend Configuration
- **Next.js Config:** `next.config.mjs`
- **Tailwind Config:** `tailwind.config.ts`
- **TypeScript Config:** `tsconfig.json`

### Backend Configuration
- **Environment Variables:** `.env`
- **Package Configuration:** `server/package.json`
- **TypeScript Config:** `server/tsconfig.json`

## 🎯 Deployment

### Vercel (Recommended for Frontend)
1. Connect your GitHub repository to Vercel
2. Configure build settings:
   - **Build Command:** `pnpm run build`
   - **Output Directory:** `.next`
   - **Install Command:** `pnpm install`

### Railway/Heroku (Backend)
1. Create a new project
2. Connect your repository
3. Set environment variables
4. Deploy the `/server` directory

### Environment Variables for Production
```env
NODE_ENV=production
PORT=4000
CORS_ORIGIN=https://your-frontend-domain.com
MONGODB_URI=mongodb+srv://your-production-db
```

## 🤝 Contributing

We welcome contributions! Please follow these steps:

1. **Fork the repository**
2. **Create a feature branch**
   ```bash
   git checkout -b feature/amazing-feature
   ```
3. **Make your changes**
4. **Commit with conventional commits**
   ```bash
   git commit -m "feat: add amazing feature"
   ```
5. **Push to your branch**
   ```bash
   git push origin feature/amazing-feature
   ```
6. **Open a Pull Request**

### Development Guidelines
- Follow TypeScript best practices
- Write comprehensive tests
- Maintain consistent code formatting
- Update documentation for new features

## 📝 License

This project is licensed under the **MIT License** - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Formula 1** - For the amazing sport and data
- **Ergast API** - For F1 data inspiration
- **Next.js Team** - For the incredible framework
- **shadcn** - For the beautiful UI components
- **Vercel** - For hosting and deployment platform

## 📞 Support

- **Issues:** [GitHub Issues](https://github.com/yourusername/f1-dashboard/issues)
- **Discussions:** [GitHub Discussions](https://github.com/yourusername/f1-dashboard/discussions)
- **Email:** your.email@example.com

---

<div align="center">

**Built with ❤️ for F1 fans worldwide**

⭐ Star this repo if you found it helpful!

</div>
