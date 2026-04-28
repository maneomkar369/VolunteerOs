# Deployment Guide for VolunteerOS

## Prerequisites
- Node.js (v16+)
- Firebase CLI installed (`npm install -g firebase-tools`)
- Firebase Project created on Firebase Console
- Twilio account (for SMS)
- EmailJS account (for OTP emails)
- Google Gemini API key
- Google Maps API key

## Step-by-Step Deployment

### 1. Setup Firebase Project

```bash
# Login to Firebase
firebase login

# Initialize Firebase in your project
firebase init

# Select:
# - Firestore
# - Functions
# - Hosting
```

### 2. Configure Environment Variables

```bash
# Copy the example env file
cp .env.example .env.local

# Edit .env.local with your actual credentials
# Add:
# - Firebase config
# - EmailJS keys
# - Gemini API key
# - Google Maps API key
# - Twilio credentials
```

### 3. Install Dependencies

```bash
# Frontend dependencies
npm install

# Functions dependencies
cd functions
npm install
cd ..
```

### 4. Deploy Firestore Rules

```bash
# Deploy security rules
firebase deploy --only firestore:rules

# Deploy indexes (if any)
firebase deploy --only firestore:indexes
```

### 5. Deploy Cloud Functions

```bash
# Set environment variables for functions
firebase functions:config:set twilio.account_sid="YOUR_ACCOUNT_SID"
firebase functions:config:set twilio.auth_token="YOUR_AUTH_TOKEN"
firebase functions:config:set twilio.phone_number="YOUR_PHONE_NUMBER"

# Deploy functions
firebase deploy --only functions
```

### 6. Build and Deploy Frontend

```bash
# Build the React app
npm run build

# Deploy to Firebase Hosting
firebase deploy --only hosting
```

### 7. Full Deployment

```bash
# Deploy everything
firebase deploy
```

## Database Schema Setup

### Create Indexes in Firestore Console:

1. Go to Firebase Console > Firestore > Indexes
2. Create composite indexes as defined in `firestore.indexes.yaml`
3. Or use Firebase CLI: `firebase deploy --only firestore:indexes`

### Initialize Collections:

The app automatically creates the first documents when users register. You can pre-populate campaign types:

```javascript
// In Firebase Console > Firestore:
// Collection: campaignTypes
// Add documents with fields: id, name, icon, description
```

## Email Template Setup (EmailJS)

1. Go to EmailJS Console
2. Create Service (Gmail recommended)
3. Create Template with variables: `otp_code`, `user_type`
4. Copy Service ID and Template ID to .env.local

## Google Maps Setup

1. Go to Google Cloud Console
2. Enable Maps JavaScript API
3. Enable Geocoding API
4. Create API key
5. Add to .env.local as `REACT_APP_GOOGLE_MAPS_API_KEY`

## Verification Steps

```bash
# Test Firebase connection
firebase emulators:start

# In another terminal, run frontend
npm start

# Test deployment
firebase hosting:channel:deploy preview-site
```

## Monitoring & Debugging

```bash
# View Firebase logs
firebase functions:log

# View Firestore real-time database
firebase emulators:start

# Check deployment status
firebase status
```

## Rollback Deployment

```bash
# List all deployed versions
firebase deploy:list

# Rollback to previous version
firebase deploy --only hosting:revert <version_id>
```

## Common Issues & Solutions

### OTP not sending?
- Check EmailJS credentials in .env
- Verify email template ID matches
- Check Firebase email service is enabled

### Maps not showing?
- Verify Google Maps API key is valid
- Check API quota in Google Cloud Console
- Enable required APIs

### Functions failing?
- Check Twilio credentials
- Verify Firestore rules allow function access
- Review function logs: `firebase functions:log`

### Authentication issues?
- Clear browser cache and cookies
- Check Firebase Auth is enabled in Console
- Verify custom claims are set for roles

## Performance Optimization

1. Enable caching in Firestore
2. Use Cloud CDN for static assets
3. Implement lazy loading for campaigns
4. Use Cloud Tasks for heavy operations
5. Monitor function execution time

## Security Checklist

- [ ] Firestore rules are restrictive
- [ ] API keys are in environment variables
- [ ] No sensitive data logged
- [ ] HTTPS enforced
- [ ] CORS properly configured
- [ ] Admin SDK credentials secured
- [ ] Rate limiting implemented
- [ ] Input validation on all endpoints

## Support & Resources

- Firebase Docs: https://firebase.google.com/docs
- EmailJS Docs: https://www.emailjs.com/docs
- Google Maps API: https://developers.google.com/maps
- Twilio Docs: https://www.twilio.com/docs
- Gemini API: https://ai.google.dev
