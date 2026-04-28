# VolunteerOS - The Operating System for Volunteer Management

**Tagline:** Organize. Empower. Create Impact.

A scalable, production-ready full-stack web application that connects NGOs with volunteers, manages campaigns, tracks impact, and leverages AI for intelligent recommendations.

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [API Documentation](#api-documentation)
- [Database Schema](#database-schema)
- [AI Features](#ai-features)
- [Security](#security)
- [Deployment](#deployment)
- [Contributing](#contributing)

## ✨ Features

### For NGOs
- **Campaign Management**: Create, edit, and delete volunteer campaigns
- **Volunteer Management**: View, filter, and approve volunteer applications
- **Smart Matching**: AI-powered volunteer-to-campaign matching
- **Communication Hub**: Send SMS and email notifications to volunteers
- **Impact Tracking**: Real-time campaign progress and impact metrics
- **Analytics Dashboard**: Engagement rates, turnout predictions, performance insights
- **Interactive Map**: View campaigns on Google Maps with heatmap visualization

### For Volunteers
- **Campaign Discovery**: Browse campaigns with AI recommendations
- **Smart Matching**: Get campaigns matched to your skills and availability
- **Campaign Management**: Track campaigns you've joined
- **Contribution Tracking**: Monitor hours and impact created
- **Calendar View**: Visualize campaign schedules
- **Profile Management**: Update skills, availability, and preferences
- **Notifications**: Real-time SMS and email updates

### AI-Powered Features (Gemini)
- Match volunteers to campaigns based on skills, location, availability
- Generate compelling campaign descriptions
- Predict turnout rates
- Suggest best campaign types per region
- Provide engagement insights and recommendations

### Integrations
- **Google Maps**: Campaign location mapping with heatmaps
- **Google Gemini AI**: Campaign recommendations & predictions
- **EmailJS**: OTP verification and email notifications
- **Twilio**: SMS notifications and reminders
- **Firebase**: Authentication, real-time database, hosting

## 🏗️ Tech Stack

### Frontend
- **React 19** - UI framework
- **React Router v7** - Client-side routing
- **TailwindCSS** - Responsive styling
- **React Icons** - Icon library
- **React Google Maps** - Map integration
- **EmailJS** - Client-side email

### Backend & Services
- **Firebase Authentication** - User management & OTP verification
- **Firestore** - Real-time NoSQL database
- **Firebase Hosting** - Application hosting
- **Firebase Cloud Functions** - Serverless backend
- **Firebase Storage** - File storage

### External APIs
- **Google Gemini API** - AI recommendations
- **Google Maps API** - Location mapping
- **Twilio** - SMS notifications
- **EmailJS** - Email service

### DevOps & Tools
- **Node.js** - Backend runtime
- **npm** - Package management
- **Firebase CLI** - Deployment
- **Firestore Security Rules** - Database security

## 📁 Project Structure

```
VolunteerOS/
├── volunteer-os/                    # Main React application
│   ├── public/                      # Static files
│   ├── src/
│   │   ├── components/              # Reusable React components
│   │   │   ├── Button.js            # Button component
│   │   │   ├── Card.js              # Card component
│   │   │   ├── Input.js             # Form input component
│   │   │   ├── Select.js            # Select dropdown component
│   │   │   ├── Navbar.js            # Navigation bar
│   │   │   ├── Badge.js             # Status badge
│   │   │   ├── Spinner.js           # Loading spinner
│   │   │   ├── Toast.js             # Toast notifications
│   │   │   └── index.js             # Component exports
│   │   ├── pages/                   # Page components
│   │   │   ├── Landing.js           # Landing page
│   │   │   ├── Login.js             # Login page
│   │   │   ├── NGORegister.js       # NGO registration
│   │   │   ├── VolunteerRegister.js # Volunteer registration
│   │   │   ├── NGODashboard.js      # NGO dashboard
│   │   │   ├── VolunteerDashboard.js# Volunteer dashboard
│   │   │   └── ProtectedRoute.js    # Auth guard
│   │   ├── services/                # API & database services
│   │   │   ├── authService.js       # Authentication & OTP
│   │   │   ├── campaignService.js   # Campaign CRUD operations
│   │   │   ├── applicationService.js# Volunteer applications
│   │   │   └── aiService.js         # Gemini AI integration
│   │   ├── context/                 # React context
│   │   │   └── AuthContext.js       # Auth state management
│   │   ├── hooks/                   # Custom React hooks
│   │   ├── utils/                   # Utility functions
│   │   │   ├── constants.js         # App constants & colors
│   │   │   ├── validators.js        # Form validation
│   │   │   └── helpers.js           # Helper functions
│   │   ├── config/                  # Configuration
│   │   │   └── firebase.js          # Firebase initialization
│   │   ├── assets/                  # Images, icons, fonts
│   │   ├── App.js                   # Main app component
│   │   ├── App.css                  # Global styles
│   │   └── index.js                 # React entry point
│   ├── functions/                   # Firebase Cloud Functions
│   │   ├── index.js                 # Function handlers
│   │   └── package.json             # Function dependencies
│   ├── .env.example                 # Environment template
│   ├── .env.local                   # Environment variables (create)
│   ├── firestore.rules              # Firestore security rules
│   ├── firestore.indexes.yaml       # Firestore indexes
│   ├── firebase.json                # Firebase configuration
│   ├── package.json                 # Project dependencies
│   ├── tailwind.config.js           # Tailwind configuration
│   ├── postcss.config.js            # PostCSS configuration
│   ├── DEPLOYMENT.md                # Deployment guide
│   └── README.md                    # This file
├── CLAUDE.md                        # Development notes
└── npm-cache/                       # npm cache (ignored)
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v16+)
- npm or yarn
- Firebase account
- Gmail account (for EmailJS)
- Google Cloud Project
- Twilio account (optional for SMS)
- Gemini API key

### Installation

```bash
# 1. Clone the repository
cd VolunteerOS/volunteer-os

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.example .env.local
# Edit .env.local with your credentials

# 4. Install Firebase CLI
npm install -g firebase-tools

# 5. Login to Firebase
firebase login

# 6. Initialize Firebase project
firebase init
```

### Development

```bash
# Start development server
npm start

# The app will open at http://localhost:3000

# In another terminal, start Firebase emulator (optional)
firebase emulators:start
```

### Testing

```bash
# Run tests
npm test

# Create accounts:
# NGO: email@ngo.com / Password123
# Volunteer: email@volunteer.com / Password123
```

### Build

```bash
# Build for production
npm run build

# Deploy to Firebase Hosting
firebase deploy --only hosting
```

## 📚 API Documentation

### Authentication Service

#### Register NGO
```javascript
import { signup, sendOTP, verifyOTP, createNGOProfile } from './services/authService';

await sendOTP(email, 'ngo');
await verifyOTP(email, otp);
const user = await signup(email, password);
await createNGOProfile(user.uid, ngoData);
```

#### Register Volunteer
```javascript
await sendOTP(email, 'volunteer');
await verifyOTP(email, otp);
const user = await signup(email, password);
await createVolunteerProfile(user.uid, volunteerData);
```

#### Login
```javascript
import { useAuth } from './context/AuthContext';

const { login } = useAuth();
await login(email, password);
```

### Campaign Service

```javascript
import {
  createCampaign,
  getCampaign,
  getNGOCampaigns,
  getActiveCampaigns,
  getCampaignsByLocation,
  updateCampaign,
  deleteCampaign
} from './services/campaignService';

// Create campaign
const campaign = await createCampaign(ngoId, campaignData);

// Get campaigns
const activeCampaigns = await getActiveCampaigns();
const ngosCampaigns = await getNGOCampaigns(ngoId);
const locationCampaigns = await getCampaignsByLocation('Bengaluru');

// Update/Delete
await updateCampaign(campaignId, updates);
await deleteCampaign(campaignId);
```

### Application Service

```javascript
import {
  createApplication,
  getCampaignApplications,
  getVolunteerApplications,
  approveApplication,
  rejectApplication
} from './services/applicationService';

// Create application
const app = await createApplication(volunteerId, campaignId);

// Manage applications
const campaignApps = await getCampaignApplications(campaignId);
await approveApplication(applicationId);
await rejectApplication(applicationId, reason);
```

### AI Service

```javascript
import {
  generateCampaignDescription,
  matchVolunteersToCampaigns,
  suggestCampaignTypes,
  predictCampaignTurnout
} from './services/aiService';

// Generate description
const description = await generateCampaignDescription(title, type, location);

// Match volunteers
const match = await matchVolunteersToCampaigns(skills, reqSkills, district, location);

// Get suggestions
const suggestions = await suggestCampaignTypes(region, demographics, needs);

// Predict turnout
const prediction = await predictCampaignTurnout(type, location, invited, pastRate);
```

## 🗄️ Database Schema

### Users Collection
```javascript
{
  uid: string,
  role: 'ngo' | 'volunteer',
  email: string,
  phone: string,
  
  // For NGO
  name: string,
  address: string,
  focusAreas: string[],
  description: string,
  website: string,
  
  // For Volunteer
  name: string,
  district: string,
  skills: string[],
  availability: {
    days: string[],
    hours: string[]
  },
  campaignPreferences: string[],
  
  // Common
  profileImage: string | null,
  verified: boolean,
  stats: {
    activeCampaigns?: number,
    completedCampaigns?: number,
    campaignsJoined?: number,
    hoursContributed?: number,
    impactCreated?: number
  },
  createdAt: timestamp,
  updatedAt: timestamp
}
```

### Campaigns Collection
```javascript
{
  ngoId: string,
  title: string,
  description: string,
  type: string,
  startDate: date,
  endDate: date,
  location: {
    address: string,
    coordinates: { lat: number, lng: number },
    district: string
  },
  requiredSkills: string[],
  volunteersNeeded: number,
  volunteersAssigned: number,
  status: 'upcoming' | 'ongoing' | 'completed',
  description_ai: string | null,
  predictedTurnout: number | null,
  impact: {
    reach: number,
    beneficiaries: number,
    description: string
  },
  createdAt: timestamp,
  updatedAt: timestamp
}
```

### Applications Collection
```javascript
{
  volunteerId: string,
  campaignId: string,
  status: 'pending' | 'approved' | 'rejected' | 'withdrawn',
  appliedAt: timestamp,
  approvedAt: timestamp | null,
  rejectedAt: timestamp | null,
  hoursContributed: number,
  feedback: string | null,
  rating: number | null
}
```

## 🤖 AI Features

All AI features use Google Gemini API (gemini-1.5-flash):

1. **Campaign Description Generation**
   - Analyzes title, type, location, objectives
   - Generates compelling descriptions for volunteers

2. **Volunteer-Campaign Matching**
   - Matches based on skills, location, availability
   - Provides match score (0-100)
   - Suggests best skills for campaign

3. **Campaign Type Suggestions**
   - Analyzes regional needs and demographics
   - Recommends top 3 campaign types
   - Prioritizes by expected impact

4. **Turnout Prediction**
   - Analyzes campaign type, location, history
   - Predicts volunteer attendance percentage
   - Provides recommendations to improve turnout

5. **Engagement Insights**
   - Analyzes campaign performance
   - Identifies improvement areas
   - Suggests actionable recommendations

## 🔐 Security

### Firestore Rules
- Users can only read their own documents
- NGOs can only manage their campaigns
- Volunteers can only manage their applications
- Communications are private
- Sensitive data is restricted

### Authentication
- Firebase Authentication with email/password
- OTP verification for registration
- Secure session management
- Role-based access control (RBAC)

### Data Protection
- All API calls over HTTPS
- Sensitive credentials in environment variables
- API keys restricted to specific APIs
- CORS properly configured

### Best Practices
- Input validation on all forms
- Rate limiting on sensitive operations
- Secure password requirements (8+ chars, mixed case, numbers)
- Audit logging for important operations
- Regular security audits

## 📊 Analytics & Monitoring

### Metrics Tracked
- Active campaigns
- Total volunteers
- Campaign completion rate
- Volunteer engagement
- Average hours contributed
- Impact reach

### Real-time Monitoring
- Firebase Console dashboard
- Firestore operations log
- Cloud Functions monitoring
- Error tracking and alerting

## 🚀 Performance Optimization

- Lazy loading for campaigns
- Image optimization
- Firestore query optimization
- Cloud CDN caching
- Code splitting & bundling
- Service Workers for offline support

## 📝 Environment Variables

See `.env.example` for all required variables:

```
REACT_APP_FIREBASE_*    # Firebase credentials
REACT_APP_EMAILJS_*     # EmailJS configuration
REACT_APP_GEMINI_*      # Google Gemini API key
REACT_APP_GOOGLE_MAPS_* # Google Maps API key
REACT_APP_TWILIO_*      # Twilio credentials (optional)
REACT_APP_API_BASE_URL  # Backend URL
```

## 📖 Documentation

- [Deployment Guide](./DEPLOYMENT.md) - Step-by-step deployment
- [Architecture Guide](./ARCHITECTURE.md) - System design
- [API Reference](./API.md) - Detailed API docs
- [Contributing Guide](./CONTRIBUTING.md) - How to contribute

## 🛠️ Troubleshooting

### OTP Not Sending?
- Check EmailJS service and template IDs
- Verify email credentials in .env
- Check Firestore rules allow OTP collection

### Maps Not Loading?
- Verify Google Maps API key is valid
- Check API quota in Google Cloud Console
- Verify Maps JavaScript API is enabled

### Firebase Connection Issues?
- Check internet connection
- Verify Firebase project exists
- Check .env variables match Firebase Console
- Clear browser cache

### AI Features Not Working?
- Verify Gemini API key is valid
- Check API quota
- Verify request formatting
- Check error logs in browser console

## 🤝 Contributing

Contributions are welcome! Please:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Write/update tests
5. Submit a pull request

## 📄 License

MIT License - feel free to use this project

## 📞 Support

For issues, questions, or suggestions:
- Open an issue on GitHub
- Check documentation
- Contact: support@volunteerios.com

## 🙏 Acknowledgments

- Built with React, Firebase, TailwindCSS
- Powered by Google Gemini AI
- Icons from React Icons
- Maps from Google Maps
- SMS from Twilio

---

**Made with ❤️ to empower volunteering globally.**

*VolunteerOS - Organize. Empower. Create Impact.*
