import { db } from '../firebase';
import { 
  collection, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  getDocs, 
  getDoc, 
  query, 
  where, 
  orderBy,
  limit,
  serverTimestamp
} from 'firebase/firestore';
import { generateCertificatePDF, sendCertificateEmail, logCertificate } from './certificateService';

export const completeCampaign = async (campaignId, volunteers) => {
  try {
    const campaignRef = doc(db, 'campaigns', campaignId);
    const campaignSnap = await getDoc(campaignRef);
    const campaignData = campaignSnap.data();

    await updateDoc(campaignRef, {
      status: 'completed',
      completedAt: serverTimestamp()
    });

    // Send thank you certificates via EmailJS
    const certificatePromises = volunteers.map(async (volunteer) => {
      if (volunteer.email && (volunteer.hoursContributed > 0 || volunteer.hours > 0)) {
        try {
          // Generate PDF
          const pdfDoc = generateCertificatePDF({
            volunteerName: volunteer.name,
            campaignTitle: campaignData.title,
            hours: volunteer.hoursContributed || volunteer.hours || 0,
            date: new Date().toLocaleDateString(),
            orgName: campaignData.orgName || 'VolunteerOS Partner NGO',
            signatureName: campaignData.organizerName || 'Program Coordinator'
          });

          const pdfBase64 = pdfDoc.output('datauristring');

          // Send Email
          await sendCertificateEmail(
            volunteer.email,
            volunteer.name,
            campaignData.title,
            pdfBase64
          );

          // Log issuance
          await logCertificate({
            volunteerId: volunteer.id || volunteer.volunteerId,
            campaignId: campaignId,
            applicationId: volunteer.applicationId || volunteer.id,
            pdfUrl: 'issued_via_email' // In a real app, upload to storage first
          });

          return { success: true, volunteer: volunteer.name };
        } catch (err) {
          console.error(`Failed to issue certificate to ${volunteer.email}:`, err);
          return { success: false, volunteer: volunteer.name, error: err.message };
        }
      }
      return { success: false, volunteer: volunteer.name, error: 'No email or zero hours' };
    });

    const results = await Promise.all(certificatePromises);
    return { success: true, results };
  } catch (error) {
    console.error('Error completing campaign:', error);
    throw error;
  }
};

export const createCampaign = async (campaignData) => {
  try {
    const docRef = await addDoc(collection(db, 'campaigns'), {
      ...campaignData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      status: 'upcoming', // upcoming, ongoing, completed
      volunteerCount: 0
    });
    return { id: docRef.id, ...campaignData };
  } catch (error) {
    throw error;
  }
};

export const getCampaigns = async (filters = {}) => {
  try {
    let campaignsRef = collection(db, 'campaigns');
    
    // Apply filters
    if (filters.status) {
      campaignsRef = query(campaignsRef, where('status', '==', filters.status));
    }
    
    if (filters.ngoId) {
      campaignsRef = query(campaignsRef, where('ngoId', '==', filters.ngoId));
    }
    
    if (filters.campaignType) {
      campaignsRef = query(campaignsRef, where('campaignType', '==', filters.campaignType));
    }
    
    // Order by creation date
    campaignsRef = query(campaignsRef, orderBy('createdAt', 'desc'));
    
    // Limit if specified
    if (filters.limit) {
      campaignsRef = query(campaignsRef, limit(filters.limit));
    }
    
    const querySnapshot = await getDocs(campaignsRef);
    const campaigns = [];
    
    querySnapshot.forEach((doc) => {
      campaigns.push({ id: doc.id, ...doc.data() });
    });
    
    return campaigns;
  } catch (error) {
    throw error;
  }
};

export const getCampaignById = async (campaignId) => {
  try {
    const docRef = doc(db, 'campaigns', campaignId);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() };
    } else {
      throw new Error('Campaign not found');
    }
  } catch (error) {
    throw error;
  }
};

export const updateCampaign = async (campaignId, updateData) => {
  try {
    const docRef = doc(db, 'campaigns', campaignId);
    await updateDoc(docRef, {
      ...updateData,
      updatedAt: new Date().toISOString()
    });
    return { id: campaignId, ...updateData };
  } catch (error) {
    throw error;
  }
};

export const deleteCampaign = async (campaignId) => {
  try {
    const docRef = doc(db, 'campaigns', campaignId);
    await deleteDoc(docRef);
    return { success: true };
  } catch (error) {
    throw error;
  }
};

export const joinCampaign = async (campaignId, volunteerId) => {
  try {
    // Add application to applications collection
    await addDoc(collection(db, 'applications'), {
      campaignId,
      volunteerId,
      status: 'pending', // pending, approved, rejected
      appliedAt: new Date().toISOString()
    });
    
    // Increment volunteer count in campaign
    const campaignRef = doc(db, 'campaigns', campaignId);
    const campaignDoc = await getDoc(campaignRef);
    
    if (campaignDoc.exists()) {
      const currentCount = campaignDoc.data().volunteerCount || 0;
      await updateDoc(campaignRef, {
        volunteerCount: currentCount + 1
      });
    }
    
    return { success: true };
  } catch (error) {
    throw error;
  }
};

export const getCampaignApplications = async (campaignId) => {
  try {
    const applicationsRef = query(
      collection(db, 'applications'),
      where('campaignId', '==', campaignId)
    );
    
    const querySnapshot = await getDocs(applicationsRef);
    const applications = [];
    
    querySnapshot.forEach((doc) => {
      applications.push({ id: doc.id, ...doc.data() });
    });
    
    return applications;
  } catch (error) {
    throw error;
  }
};

export const updateApplicationStatus = async (applicationId, status) => {
  try {
    const docRef = doc(db, 'applications', applicationId);
    await updateDoc(docRef, {
      status,
      updatedAt: new Date().toISOString()
    });
    return { id: applicationId, status };
  } catch (error) {
    throw error;
  }
};
