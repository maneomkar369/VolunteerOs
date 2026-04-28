# VolunteerOS API Reference

## Base URL
- Development: `http://localhost:3000`
- Production: `https://your-project.firebaseapp.com`

## All operations use Firestore collections (no traditional REST API)

## Authentication

### Register NGO
```javascript
// 1. Send OTP
sendOTP(email, 'ngo')

// 2. Verify OTP
verifyOTP(email, otpCode)

// 3. Signup
signup(email, password)

// 4. Create NGO Profile
createNGOProfile(uid, {
  name: string,
  email: string,
  phone: string,
  address: string,
  focusAreas: string[],
  description?: string,
  website?: string
})
```

### Register Volunteer
```javascript
sendOTP(email, 'volunteer')
verifyOTP(email, otpCode)
signup(email, password)
createVolunteerProfile(uid, {
  name: string,
  email: string,
  phone: string,
  district: string,
  skills: string[],
  availability: {
    days: string[],
    hours: string[]
  },
  campaignPreferences?: string[]
})
```

### Login
```javascript
login(email, password)
// Returns: Firebase user object
```

### Logout
```javascript
logout()
```

## Campaigns

### Create Campaign
```javascript
createCampaign(ngoId, {
  title: string,
  description: string,
  type: string,
  startDate: date,
  endDate: date,
  address: string,
  coordinates: { lat: number, lng: number },
  district: string,
  requiredSkills: string[],
  volunteersNeeded: number,
  impactDescription?: string,
  description_ai?: string
})

// Returns: { id, title, ... }
```

### Get Campaigns

#### Get All Active Campaigns
```javascript
getActiveCampaigns()
// Returns: Campaign[] (where status = 'ongoing' or 'upcoming')
```

#### Get Campaign by ID
```javascript
getCampaign(campaignId)
// Returns: Campaign object
```

#### Get NGO's Campaigns
```javascript
getNGOCampaigns(ngoId)
// Returns: Campaign[]
```

#### Get Campaigns by Location
```javascript
getCampaignsByLocation(district)
// Returns: Campaign[] (in that district, active status)
```

### Update Campaign
```javascript
updateCampaign(campaignId, {
  title?: string,
  description?: string,
  status?: 'upcoming' | 'ongoing' | 'completed',
  volunteersAssigned?: number,
  // ... other fields
})

// Returns: boolean
```

### Delete Campaign
```javascript
deleteCampaign(campaignId)
// Returns: boolean
```

### Get Campaign Statistics
```javascript
getCampaignStats(ngoId)
// Returns: {
//   totalCampaigns: number,
//   activeCampaigns: number,
//   completedCampaigns: number,
//   totalVolunteerAssignments: number
// }
```

## Applications

### Create Application
```javascript
createApplication(volunteerId, campaignId)
// Returns: { id, volunteerId, campaignId, status: 'pending' }
```

### Get Applications

#### Get Campaign Applications
```javascript
getCampaignApplications(campaignId)
// Returns: Application[] (with appliedAt descending)
```

#### Get Volunteer Applications
```javascript
getVolunteerApplications(volunteerId)
// Returns: Application[]
```

#### Get Single Application
```javascript
getApplication(applicationId)
// Returns: Application object
```

### Update Application

#### Approve Application
```javascript
approveApplication(applicationId)
// Returns: boolean
// Updates status to 'approved' and increments volunteersAssigned
```

#### Reject Application
```javascript
rejectApplication(applicationId, reason?)
// Returns: boolean
// Updates status to 'rejected'
```

#### Update Hours
```javascript
updateHoursContributed(applicationId, hours)
// Returns: boolean
```

#### Add Feedback
```javascript
addApplicationFeedback(applicationId, feedback, rating)
// Returns: boolean
// feedback: string, rating: 0-5
```

## AI Features

### Generate Campaign Description
```javascript
generateCampaignDescription(title, type, location, objectives)
// Returns: string (AI-generated description)
```

### Match Volunteers to Campaign
```javascript
matchVolunteersToCampaigns(
  volunteerSkills: string[],
  campaignRequiredSkills: string[],
  volunteerDistrict: string,
  campaignLocation: string
)
// Returns: {
//   matchScore: 0-100,
//   reasoning: string,
//   bestSkills: string[],
//   rawResponse: string
// }
```

### Suggest Campaign Types
```javascript
suggestCampaignTypes(region, demographics, currentNeeds)
// Returns: {
//   suggestions: [
//     { type: string, priority: number, reasoning: string, expectedImpact: string }
//   ]
// }
```

### Predict Campaign Turnout
```javascript
predictCampaignTurnout(campaignType, location, volunteersInvited, pastTurnoutRate)
// Returns: {
//   predictedPercentage: number,
//   expectedVolunteers: number,
//   confidenceLevel: 'high' | 'medium' | 'low',
//   recommendations: string[]
// }
```

### Get Engagement Insights
```javascript
getEngagementInsights(ngoId, campaignStats, volunteerFeedback)
// Returns: string (AI insights and recommendations)
```

## Communications (Cloud Functions)

### Send SMS
```javascript
functions.httpsCallable('sendSMS')({
  phoneNumber: string,
  message: string
})
// Returns: { success: boolean, messageId: string }
```

### Send Bulk Campaign Notification
```javascript
functions.httpsCallable('sendCampaignNotification')({
  campaignId: string,
  message: string
})
// Returns: { success: boolean, messagesSent: number }
```

## Real-time Listeners

### Listen to Campaign Updates
```javascript
const unsubscribe = onSnapshot(
  query(
    collection(db, 'campaigns'),
    where('status', 'in', ['upcoming', 'ongoing'])
  ),
  (snapshot) => {
    // Handle updates
  },
  (error) => {
    // Handle error
  }
);

// Cleanup: unsubscribe() when component unmounts
```

### Listen to Application Changes
```javascript
const unsubscribe = onSnapshot(
  doc(db, 'applications', applicationId),
  (doc) => {
    // Handle updates
  }
);
```

## Error Handling

All functions throw errors with meaningful messages:

```javascript
try {
  await createCampaign(ngoId, campaignData);
} catch (error) {
  console.error(error.message);
  // Possible errors:
  // - "Campaign title is required"
  // - "Firebase error: permission-denied"
  // - "Failed to call Gemini API"
}
```

## Rate Limiting

- OTP Sending: 1 per minute per email
- OTP Verification Attempts: 5 per 24 hours
- Password Reset: 1 per 5 minutes per user

## Pagination

For large datasets, use Firestore pagination:

```javascript
import { query, limit, startAfter, getDocs } from 'firebase/firestore';

// First page
const first = query(
  collection(db, 'campaigns'),
  limit(10)
);
const docs = await getDocs(first);

// Next page
const next = query(
  collection(db, 'campaigns'),
  startAfter(docs.docs[docs.docs.length - 1]),
  limit(10)
);
```

## Response Formats

### Campaign Object
```javascript
{
  id: string,
  ngoId: string,
  title: string,
  description: string,
  type: string,
  startDate: timestamp,
  endDate: timestamp,
  location: {
    address: string,
    coordinates: { lat: number, lng: number },
    district: string
  },
  requiredSkills: string[],
  volunteersNeeded: number,
  volunteersAssigned: number,
  status: 'upcoming' | 'ongoing' | 'completed',
  impact: {
    reach: number,
    beneficiaries: number,
    description: string
  },
  createdAt: timestamp,
  updatedAt: timestamp
}
```

### Application Object
```javascript
{
  id: string,
  volunteerId: string,
  campaignId: string,
  status: 'pending' | 'approved' | 'rejected' | 'withdrawn',
  appliedAt: timestamp,
  approvedAt: timestamp | null,
  hoursContributed: number,
  feedback: string | null,
  rating: number | null
}
```

### User Object
```javascript
{
  uid: string,
  role: 'ngo' | 'volunteer',
  email: string,
  phone: string,
  name: string,
  
  // NGO specific
  address?: string,
  focusAreas?: string[],
  website?: string,
  
  // Volunteer specific
  district?: string,
  skills?: string[],
  availability?: { days: string[], hours: string[] },
  
  // Common
  stats: object,
  createdAt: timestamp,
  verified: boolean
}
```

## Constants

### Campaign Types
```javascript
[
  'Food Distribution',
  'Water & Sanitation',
  'Education & Skill Training',
  'Health & Medical Camp',
  "Women's Empowerment",
  'Blood Donation Drive',
  'Other'
]
```

### Districts
```javascript
[
  'Bengaluru', 'Pune', 'Mumbai', 'Delhi', 'Chennai',
  'Kolkata', 'Hyderabad', 'Ahmedabad', 'Jaipur', 'Lucknow',
  // ... more districts
]
```

### Skills
```javascript
[
  'Teaching', 'Medical Knowledge', 'Construction', 'Driving',
  'Cooking', 'Social Work', 'IT Support', 'First Aid',
  'Counseling', 'Leadership', 'Photography', 'Event Management',
  'Content Writing', 'Environmental Science', 'Sports Coaching'
]
```

## Status Codes & Errors

Firebase errors are automatically handled. Common errors:

| Error | Cause | Solution |
|-------|-------|----------|
| permission-denied | User lacks authorization | Check Firestore rules |
| not-found | Document doesn't exist | Verify ID is correct |
| already-exists | Document already exists | Use update instead of create |
| unauthenticated | User not logged in | Require authentication |
| invalid-argument | Bad input data | Validate data before sending |

## Best Practices

1. **Always validate input** before sending to services
2. **Use real-time listeners** for live updates
3. **Handle errors** with try-catch
4. **Clean up listeners** in useEffect cleanup
5. **Use batch operations** for multiple updates
6. **Implement loading states** for async operations
7. **Cache results** to reduce API calls
8. **Use pagination** for large datasets

---

For more details, see [README.md](./README.md) and [ARCHITECTURE.md](./ARCHITECTURE.md)
