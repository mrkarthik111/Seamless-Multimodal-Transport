# SMT - Smart Mobility Transport

A full-stack web application for managing transport journeys, user authentication, and payment processing with real-time route mapping and vehicle tracking.

## Features

- 🔐 **User Authentication**: Signup, login, and password recovery with Firebase Authentication
- 🗺️ **Journey Search & Mapping**: Search transport routes with interactive map visualization
- 🚗 **Active Vehicle Tracking**: Monitor and view real-time vehicle availability
- 💳 **Payment Processing**: Integrated payment modal for journey bookings
- 📱 **Responsive Design**: Mobile-first UI with Tailwind CSS
- ✨ **Smooth Animations**: Engaging UI animations and transitions
- 💬 **Feedback System**: User feedback collection and management

## Tech Stack

### Frontend
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **UI Framework**: Capacitor (for mobile)
- **Linting**: ESLint

### Backend
- **Runtime**: Node.js with Express
- **Database**: Firebase Firestore
- **Authentication**: Firebase Auth
- **Storage**: Firebase Storage
- **Hosting**: Firebase Hosting

## Project Structure

```
smt/
├── project/                    # Main React application
│   ├── src/
│   │   ├── components/        # React components
│   │   │   ├── auth/          # Authentication forms
│   │   │   ├── transport/     # Transport/journey components
│   │   │   ├── payment/       # Payment modal
│   │   │   ├── feedback/      # Feedback section
│   │   │   └── layout/        # Layout components
│   │   ├── contexts/          # React Context providers
│   │   ├── pages/             # Page components
│   │   ├── data/              # Mock data
│   │   ├── types/             # TypeScript type definitions
│   │   ├── App.tsx            # Main app component
│   │   ├── firebase.ts        # Firebase configuration
│   │   └── main.tsx           # Entry point
│   └── vite.config.ts         # Vite configuration
├── server.js                   # Backend Express server
├── firebase.json               # Firebase configuration
├── firestore.rules             # Firestore security rules
├── storage.rules               # Storage security rules
└── package.json                # Dependencies
```

## Getting Started

### Prerequisites
- Node.js 16+ 
- npm or yarn
- Firebase account and project

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd smt
   ```

2. **Install dependencies**
   ```bash
   npm install
   cd project && npm install && cd ..
   ```

3. **Set up Firebase**
   - Create a Firebase project at [firebase.google.com](https://firebase.google.com)
   - Update `project/src/firebase.ts` with your Firebase configuration
   - Deploy security rules:
     ```bash
     firebase deploy --only firestore:rules,storage
     ```

4. **Environment Configuration**
   - Create `.env` file in the project root with necessary variables
   - Add Firebase credentials and API keys

### Running the Application

**Development Mode:**
```bash
# Terminal 1 - Start backend server
node server.js

# Terminal 2 - Start frontend development server
cd project
npm run dev
```

The frontend will be available at `http://localhost:5173` (or the port shown by Vite)

**Production Build:**
```bash
cd project
npm run build
```

**Deploy to Firebase:**
```bash
firebase deploy
```

## Scripts

### Frontend (project/)
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

### Backend
- `node server.js` - Start Express server

## Key Components

### Authentication
- `LoginForm` - User login
- `SignupForm` - User registration
- `ForgotPasswordForm` - Password reset

### Transport
- `JourneySearchForm` - Search for journeys
- `RouteMap` - Interactive map display
- `ActiveVehicles` - View available vehicles
- `JourneyResults` - Display search results

### Payment
- `PaymentModal` - Payment processing interface

## Configuration Files

- `tsconfig.json` - TypeScript configuration
- `vite.config.ts` - Vite build configuration
- `tailwind.config.js` - Tailwind CSS customization
- `eslint.config.js` - ESLint rules
- `firebase.json` - Firebase project settings

## Deployment

### Firebase Hosting
```bash
firebase deploy
```

### Environment Setup
Set environment variables for:
- Firebase API keys
- Backend API endpoints
- Payment processor credentials

## Contributing

1. Create a feature branch (`git checkout -b feature/amazing-feature`)
2. Commit changes (`git commit -m 'Add amazing feature'`)
3. Push to branch (`git push origin feature/amazing-feature`)
4. Open a Pull Request

## License

This project is licensed under the MIT License - see LICENSE file for details.

## Support

For issues and questions, please create an issue in the repository or contact the development team.

---

**Last Updated**: June 2025
