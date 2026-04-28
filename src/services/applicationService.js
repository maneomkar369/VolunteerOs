/**
 * Application Service
 * Handles volunteer applications and assignments to campaigns
 */
import { db } from '../firebase';
import {
  collection,
  doc,
  addDoc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  arrayUnion,
  arrayRemove
} from 'firebase/firestore';

/**
 * Create a campaign application
 */
export const createApplication = async (volunteerId, campaignId) => {
  try {
    const applicationsRef = collection(db, 'applications');
    const docRef = await addDoc(applicationsRef, {
      volunteerId,
      campaignId,
      status: 'pending', // pending, approved, rejected, withdrawn
      appliedAt: serverTimestamp(),
      approvedAt: null,
      rejectedAt: null,
      hoursContributed: 0,
      feedback: null,
      rating: null
    });

    return {
      id: docRef.id,
      volunteerId,
      campaignId,
      status: 'pending'
    };
  } catch (error) {
    console.error('Error creating application:', error);
    throw error;
  }
};

/**
 * Get applications for a campaign
 */
export const getCampaignApplications = async (campaignId) => {
  try {
    const applicationsRef = collection(db, 'applications');
    const q = query(
      applicationsRef,
      where('campaignId', '==', campaignId),
      orderBy('appliedAt', 'desc')
    );

    const querySnapshot = await getDocs(q);
    const applications = [];

    querySnapshot.forEach((doc) => {
      applications.push({
        id: doc.id,
        ...doc.data()
      });
    });

    return applications;
  } catch (error) {
    console.error('Error fetching campaign applications:', error);
    throw error;
  }
};

/**
 * Log volunteer check-in via QR code
 * Includes anti-fraud measures: location verification and duplicate scan prevention
 */
export const logVolunteerCheckin = async (volunteerId, campaignId, latitude, longitude) => {
  try {
    // 1. Get campaign details to verify location
    const campaignRef = doc(db, 'campaigns', campaignId);
    const campaignSnap = await getDoc(campaignRef);
    
    if (!campaignSnap.exists()) {
      throw new Error('Campaign not found');
    }
    
    const campaignData = campaignSnap.data();
    
    // 2. Location verification (simple radius check, e.g., 500m)
    if (latitude && longitude && campaignData.location?.lat && campaignData.location?.lng) {
      const distance = calculateDistance(
        latitude, longitude, 
        campaignData.location.lat, campaignData.location.lng
      );
      
      if (distance > 0.5) { // 0.5 km = 500 meters
        throw new Error('You are too far from the campaign site to check-in.');
      }
    }

    // 3. Prevent duplicate scans within a short period (e.g., 1 hour)
    const checkinsRef = collection(db, 'checkins');
    const oneHourAgo = new Date(Date.now() - 3600000);
    const q = query(
      checkinsRef,
      where('volunteerId', '==', volunteerId),
      where('campaignId', '==', campaignId),
      where('timestamp', '>', oneHourAgo)
    );
    
    const recentCheckins = await getDocs(q);
    if (!recentCheckins.empty) {
      throw new Error('You have already checked in recently for this campaign.');
    }

    // 4. Log the check-in
    const checkinDoc = await addDoc(checkinsRef, {
      volunteerId,
      campaignId,
      timestamp: serverTimestamp(),
      location: { latitude, longitude },
      status: 'verified'
    });

    // 5. Update volunteer hours (auto-log, e.g., 2 hours per check-in or based on session)
    const applicationsRef = collection(db, 'applications');
    const appQuery = query(
      applicationsRef,
      where('volunteerId', '==', volunteerId),
      where('campaignId', '==', campaignId)
    );
    
    const appSnap = await getDocs(appQuery);
    if (!appSnap.empty) {
      const appDoc = appSnap.docs[0];
      const currentHours = appDoc.data().hoursContributed || 0;
      await updateDoc(doc(db, 'applications', appDoc.id), {
        hoursContributed: currentHours + 2, // Default 2 hours for check-in
        lastCheckinAt: serverTimestamp()
      });
    }

    return { success: true, checkinId: checkinDoc.id };
  } catch (error) {
    console.error('Error logging check-in:', error);
    throw error;
  }
};

/**
 * Helper to calculate distance between two coordinates in km
 */
const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Radius of the earth in km
  const dLat = deg2rad(lat2 - lat1);
  const dLon = deg2rad(lon2 - lon1);
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) * 
    Math.sin(dLon/2) * Math.sin(dLon/2)
    ; 
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)); 
  const d = R * c; // Distance in km
  return d;
};

const deg2rad = (deg) => deg * (Math.PI/180);

/**
 * Check-in a volunteer to a campaign
 */
export const checkInVolunteer = async (volunteerId, campaignId) => {
  try {
    const applicationsRef = collection(db, 'applications');
    const q = query(
      applicationsRef,
      where('volunteerId', '==', volunteerId),
      where('campaignId', '==', campaignId)
    );

    const querySnapshot = await getDocs(q);
    
    if (querySnapshot.empty) {
      // Auto-join if not already applied? Let's do that for better UX in rural areas
      const newApp = await createApplication(volunteerId, campaignId);
      const appRef = doc(db, 'applications', newApp.id);
      await updateDoc(appRef, {
        status: 'approved',
        checkedIn: true,
        checkInTime: serverTimestamp(),
        hoursContributed: 4 // Default hours for a session
      });
    } else {
      const appDoc = querySnapshot.docs[0];
      const appRef = doc(db, 'applications', appDoc.id);
      
      // Update existing application
      await updateDoc(appRef, {
        checkedIn: true,
        checkInTime: serverTimestamp(),
        hoursContributed: (appDoc.data().hoursContributed || 0) + 4
      });
    }

    // Update campaign volunteer count for heatmap
    const campaignRef = doc(db, 'campaigns', campaignId);
    const campaignSnap = await getDoc(campaignRef);
    if (campaignSnap.exists()) {
      await updateDoc(campaignRef, {
        volunteerCount: (campaignSnap.data().volunteerCount || 0) + 1
      });
    }

    return { success: true };
  } catch (error) {
    console.error('Error checking in volunteer:', error);
    throw error;
  }
};

/**
 * Approve application
 */
export const approveApplication = async (applicationId) => {
  try {
    const appDocRef = doc(db, 'applications', applicationId);
    const appDocSnap = await getDoc(appDocRef);

    if (!appDocSnap.exists()) {
      throw new Error('Application not found');
    }

    const { campaignId, volunteerId } = appDocSnap.data();

    // Update application status
    await updateDoc(appDocRef, {
      status: 'approved',
      approvedAt: serverTimestamp()
    });

    // Add volunteer to campaign's volunteer list
    const campaignDocRef = doc(db, 'campaigns', campaignId);
    await updateDoc(campaignDocRef, {
      volunteersAssigned: appDocSnap.data().volunteersAssigned ? 
        appDocSnap.data().volunteersAssigned + 1 : 1
    });

    return true;
  } catch (error) {
    console.error('Error approving application:', error);
    throw error;
  }
};

/**
 * Reject application
 */
export const rejectApplication = async (applicationId, reason) => {
  try {
    const appDocRef = doc(db, 'applications', applicationId);
    await updateDoc(appDocRef, {
      status: 'rejected',
      rejectedAt: serverTimestamp(),
      rejectionReason: reason || null
    });

    return true;
  } catch (error) {
    console.error('Error rejecting application:', error);
    throw error;
  }
};

/**
 * Get application by ID
 */
export const getApplication = async (applicationId) => {
  try {
    const appDocRef = doc(db, 'applications', applicationId);
    const appDocSnap = await getDoc(appDocRef);

    if (!appDocSnap.exists()) {
      throw new Error('Application not found');
    }

    return {
      id: appDocSnap.id,
      ...appDocSnap.data()
    };
  } catch (error) {
    console.error('Error fetching application:', error);
    throw error;
  }
};

/**
 * Update hours contributed
 */
export const updateHoursContributed = async (applicationId, hours) => {
  try {
    const appDocRef = doc(db, 'applications', applicationId);
    await updateDoc(appDocRef, {
      hoursContributed: hours
    });

    return true;
  } catch (error) {
    console.error('Error updating hours:', error);
    throw error;
  }
};

/**
 * Add feedback and rating
 */
export const addApplicationFeedback = async (applicationId, feedback, rating) => {
  try {
    const appDocRef = doc(db, 'applications', applicationId);
    await updateDoc(appDocRef, {
      feedback,
      rating,
      feedbackAt: serverTimestamp()
    });

    return true;
  } catch (error) {
    console.error('Error adding feedback:', error);
    throw error;
  }
};
