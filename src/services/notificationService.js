/**
 * Notification Service
 * Handles SMS, Email, and In-app notifications
 */
import { db } from '../firebase';
import { collection, addDoc, serverTimestamp, query, where, getDocs, orderBy } from 'firebase/firestore';

/**
 * Send SMS to a list of phone numbers
 * (In a real app, this would trigger a Cloud Function that uses Twilio)
 */
export const sendSMS = async (phoneNumbers, message, senderId) => {
  try {
    // Log the notification in Firestore
    const notificationRef = collection(db, 'notifications');
    await addDoc(notificationRef, {
      type: 'sms',
      recipients: phoneNumbers,
      content: message,
      senderId: senderId,
      status: 'sent', // In reality, this would be 'pending' until the provider confirms
      timestamp: serverTimestamp()
    });

    console.log(`Sending SMS to ${phoneNumbers.length} recipients: ${message}`);
    return { success: true, count: phoneNumbers.length };
  } catch (error) {
    console.error('Error sending SMS:', error);
    throw error;
  }
};

/**
 * Send Email to a list of email addresses
 * (In a real app, this would trigger a Cloud Function that uses SendGrid/AWS SES)
 */
export const sendEmail = async (emails, subject, body, senderId) => {
  try {
    // Log the notification in Firestore
    const notificationRef = collection(db, 'notifications');
    await addDoc(notificationRef, {
      type: 'email',
      recipients: emails,
      subject: subject,
      content: body,
      senderId: senderId,
      status: 'sent',
      timestamp: serverTimestamp()
    });

    console.log(`Sending Email to ${emails.length} recipients: ${subject}`);
    return { success: true, count: emails.length };
  } catch (error) {
    console.error('Error sending Email:', error);
    throw error;
  }
};

// Simulated Rate Limiter (WhatsApp Business API limit: 80 msgs/sec for Tier 1)
const rateLimiter = {
  lastSent: 0,
  minInterval: 100, // ms
  async wait() {
    const now = Date.now();
    const waitTime = Math.max(0, this.minInterval - (now - this.lastSent));
    if (waitTime > 0) await new Promise(r => setTimeout(r, waitTime));
    this.lastSent = Date.now();
  }
};

/**
 * Send WhatsApp message to a list of phone numbers
 * (Uses Twilio WhatsApp API via Cloud Functions in production)
 * Includes fallback to SMS on failure and rate limiting
 */
export const sendWhatsApp = async (phoneNumbers, message, senderId, templateId = null) => {
  const results = {
    whatsapp: [],
    sms: [],
    failed: []
  };

  for (const phone of phoneNumbers) {
    try {
      await rateLimiter.wait();

      // 1. Attempt WhatsApp delivery (simulated)
      console.log(`[Twilio WhatsApp] Sending to ${phone} using template ${templateId || 'none'}: ${message}`);
      
      // Log the notification in Firestore
      const notificationRef = collection(db, 'notifications');
      await addDoc(notificationRef, {
        type: 'whatsapp',
        recipient: phone,
        content: message,
        senderId: senderId,
        templateId: templateId,
        status: 'sent',
        timestamp: serverTimestamp()
      });
      
      results.whatsapp.push(phone);
    } catch (error) {
      console.warn(`WhatsApp failed for ${phone}, falling back to SMS:`, error);
      
      // 2. Fallback to SMS
      try {
        await sendSMS([phone], message, senderId);
        results.sms.push(phone);
      } catch (smsError) {
        console.error(`SMS fallback also failed for ${phone}:`, smsError);
        results.failed.push(phone);
      }
    }
  }

  return { 
    success: results.failed.length === 0, 
    whatsappCount: results.whatsapp.length,
    smsFallbackCount: results.sms.length,
    failedCount: results.failed.length
  };
};

/**
 * WhatsApp Message Templates
 */
export const WHATSAPP_TEMPLATES = {
  CAMPAIGN_UPDATE: (campaignTitle, update) => 
    `📢 Update for ${campaignTitle}: ${update}. Reply STOP to opt-out.`,
  CAMPAIGN_ALERT: (campaignTitle, alert) => 
    `🚨 ALERT: ${campaignTitle} - ${alert}. Please check the app for details.`,
  VOLUNTEER_WELCOME: (volunteerName, campaignTitle) => 
    `Welcome ${volunteerName}! You've been approved for ${campaignTitle}. We're excited to have you!`,
  CERTIFICATE_READY: (volunteerName, campaignTitle) => 
    `Congratulations ${volunteerName}! Your certificate for ${campaignTitle} is ready. View it here: [URL]`
};

/**
 * Get notification history for an NGO
 */
export const getNotificationHistory = async (ngoId) => {
  try {
    const q = query(
      collection(db, 'notifications'),
      where('senderId', '==', ngoId),
      orderBy('timestamp', 'desc')
    );
    
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error('Error getting notification history:', error);
    return [];
  }
};
