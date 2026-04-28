/**
 * Firebase Cloud Functions
 * Deploy to Firebase using: firebase deploy --only functions
 */

const functions = require('firebase-functions');
const admin = require('firebase-admin');
const twilio = require('twilio');

admin.initializeApp();

// Twilio Configuration
const twilioClient = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

/**
 * Send SMS Notification
 */
exports.sendSMS = functions.https.onCall(async (data, context) => {
  // Verify user is authenticated
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'User must be authenticated');
  }

  try {
    const { phoneNumber, message } = data;

    const result = await twilioClient.messages.create({
      body: message,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: phoneNumber
    });

    // Log SMS in database
    const db = admin.firestore();
    await db.collection('communications').add({
      type: 'sms',
      senderID: context.auth.uid,
      phoneNumber,
      message,
      status: 'sent',
      messageId: result.sid,
      timestamp: admin.firestore.FieldValue.serverTimestamp()
    });

    return {
      success: true,
      messageId: result.sid
    };
  } catch (error) {
    console.error('Error sending SMS:', error);
    throw new functions.https.HttpsError('internal', 'Failed to send SMS');
  }
});

/**
 * Send Campaign Notification to All Volunteers
 */
exports.sendCampaignNotification = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'User must be authenticated');
  }

  try {
    const { campaignId, message } = data;
    const db = admin.firestore();

    // Get campaign details
    const campaignDoc = await db.collection('campaigns').doc(campaignId).get();
    if (!campaignDoc.exists) {
      throw new functions.https.HttpsError('not-found', 'Campaign not found');
    }

    // Get all applications for this campaign
    const applications = await db
      .collection('applications')
      .where('campaignId', '==', campaignId)
      .get();

    const promises = [];

    applications.forEach((appDoc) => {
      const app = appDoc.data();
      
      // Get volunteer details
      const volunteerPromise = db
        .collection('users')
        .doc(app.volunteerId)
        .get()
        .then((volunteerDoc) => {
          if (volunteerDoc.exists) {
            const volunteer = volunteerDoc.data();
            // Send SMS if phone available
            if (volunteer.phone) {
              return twilioClient.messages.create({
                body: message,
                from: process.env.TWILIO_PHONE_NUMBER,
                to: '+91' + volunteer.phone
              });
            }
          }
        });

      promises.push(volunteerPromise);
    });

    await Promise.all(promises);

    return {
      success: true,
      messagesSent: applications.size
    };
  } catch (error) {
    console.error('Error sending notifications:', error);
    throw new functions.https.HttpsError('internal', 'Failed to send notifications');
  }
});

/**
 * Calculate Engagement Metrics (Scheduled)
 */
exports.updateEngagementMetrics = functions.pubsub
  .schedule('every 24 hours')
  .onRun(async (context) => {
    try {
      const db = admin.firestore();

      // Get all NGOs
      const ngos = await db.collection('users').where('role', '==', 'ngo').get();

      for (const ngoDoc of ngos.docs) {
        const ngoId = ngoDoc.id;

        // Calculate stats
        const campaigns = await db
          .collection('campaigns')
          .where('ngoId', '==', ngoId)
          .get();

        let activeCampaigns = 0;
        let completedCampaigns = 0;
        let totalVolunteerAssignments = 0;

        campaigns.forEach((campDoc) => {
          const camp = campDoc.data();
          if (camp.status === 'upcoming' || camp.status === 'ongoing') {
            activeCampaigns++;
          } else if (camp.status === 'completed') {
            completedCampaigns++;
          }
          totalVolunteerAssignments += camp.volunteersAssigned || 0;
        });

        // Update NGO stats
        await db.collection('users').doc(ngoId).update({
          stats: {
            activeCampaigns,
            completedCampaigns,
            totalVolunteerAssignments,
            lastUpdated: admin.firestore.FieldValue.serverTimestamp()
          }
        });
      }

      console.log('Engagement metrics updated');
      return null;
    } catch (error) {
      console.error('Error updating metrics:', error);
      return null;
    }
  });

/**
 * Auto-update campaign status based on dates
 */
exports.updateCampaignStatus = functions.pubsub
  .schedule('every 6 hours')
  .onRun(async (context) => {
    try {
      const db = admin.firestore();
      const now = new Date();

      // Update to ongoing
      await db
        .collection('campaigns')
        .where('startDate', '<=', now)
        .where('endDate', '>=', now)
        .where('status', '==', 'upcoming')
        .get()
        .then((snapshot) => {
          const batch = db.batch();
          snapshot.forEach((doc) => {
            batch.update(doc.ref, { status: 'ongoing' });
          });
          return batch.commit();
        });

      // Update to completed
      await db
        .collection('campaigns')
        .where('endDate', '<', now)
        .where('status', 'in', ['upcoming', 'ongoing'])
        .get()
        .then((snapshot) => {
          const batch = db.batch();
          snapshot.forEach((doc) => {
            batch.update(doc.ref, { status: 'completed' });
          });
          return batch.commit();
        });

      console.log('Campaign statuses updated');
      return null;
    } catch (error) {
      console.error('Error updating campaign status:', error);
      return null;
    }
  });
