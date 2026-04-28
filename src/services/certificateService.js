import { jsPDF } from 'jspdf';
import emailjs from '@emailjs/browser';
import { db } from '../firebase';
import { collection, addDoc, serverTimestamp, query, where, getDocs } from 'firebase/firestore';

/**
 * Certificate Service
 * Handles PDF generation and automated delivery via EmailJS
 */

// EmailJS Configuration (In a real app, these would be in environment variables)
const EMAILJS_SERVICE_ID = 'service_volunteer_os';
const EMAILJS_TEMPLATE_ID = 'template_certificate';
const EMAILJS_PUBLIC_KEY = 'public_key_placeholder';

/**
 * Generate a PDF certificate for a volunteer
 */
export const generateCertificatePDF = (data) => {
  const { volunteerName, campaignTitle, hours, date, orgName, signatureName } = data;
  
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4'
  });

  // Background and Border
  doc.setDrawColor(79, 70, 229); // Indigo 600
  doc.setLineWidth(2);
  doc.rect(10, 10, 277, 190);
  doc.setLineWidth(0.5);
  doc.rect(12, 12, 273, 186);

  // Logo Placeholder
  doc.setFontSize(30);
  doc.setTextColor(79, 70, 229);
  doc.text('VolunteerOS', 148.5, 40, { align: 'center' });

  // Title
  doc.setFontSize(40);
  doc.setTextColor(15, 23, 42); // Slate 900
  doc.text('CERTIFICATE OF APPRECIATION', 148.5, 70, { align: 'center' });

  // Subtitle
  doc.setFontSize(16);
  doc.setTextColor(100, 116, 139); // Slate 500
  doc.text('This certificate is proudly presented to', 148.5, 85, { align: 'center' });

  // Volunteer Name
  doc.setFontSize(32);
  doc.setTextColor(79, 70, 229);
  doc.text(volunteerName.toUpperCase(), 148.5, 105, { align: 'center' });

  // Impact Statement
  doc.setFontSize(16);
  doc.setTextColor(15, 23, 42);
  doc.text(`For contributing ${hours} hours of dedicated service to`, 148.5, 120, { align: 'center' });
  
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text(campaignTitle, 148.5, 135, { align: 'center' });

  // Date and Organization
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(14);
  doc.text(`Date: ${date}`, 60, 165, { align: 'center' });
  doc.text(`Organization: ${orgName}`, 237, 165, { align: 'center' });

  // Signature
  doc.line(200, 180, 270, 180);
  doc.setFontSize(12);
  doc.text(signatureName || 'Authorized Signatory', 235, 187, { align: 'center' });

  return doc;
};

/**
 * Send certificate via EmailJS
 */
export const sendCertificateEmail = async (volunteerEmail, volunteerName, campaignTitle, pdfBase64) => {
  try {
    const templateParams = {
      to_email: volunteerEmail,
      to_name: volunteerName,
      campaign_title: campaignTitle,
      content: pdfBase64 // EmailJS allows sending attachments as base64 or links
    };

    const response = await emailjs.send(
      EMAILJS_SERVICE_ID,
      EMAILJS_TEMPLATE_ID,
      templateParams,
      EMAILJS_PUBLIC_KEY
    );

    return response;
  } catch (error) {
    console.error('Error sending certificate email:', error);
    throw error;
  }
};

/**
 * Automated Certificate Issuance Trigger
 * Called when a campaign is completed or hours are validated
 */
export const issueCertificate = async (applicationId, appData, campaignData, volunteerData) => {
  try {
    // 1. Check if certificate already issued to prevent duplicates
    const certsRef = collection(db, 'certificates');
    const q = query(certsRef, where('applicationId', '==', applicationId));
    const existingCerts = await getDocs(q);
    
    if (!existingCerts.empty) {
      console.log('Certificate already issued for this application');
      return { alreadyIssued: true };
    }

    // 2. Generate PDF
    const pdfDoc = generateCertificatePDF({
      volunteerName: volunteerData.name,
      campaignTitle: campaignData.title,
      hours: appData.hoursContributed || 0,
      date: new Date().toLocaleDateString(),
      orgName: campaignData.orgName || 'VolunteerOS Partner NGO',
      signatureName: campaignData.organizerName || 'Program Coordinator'
    });

    const pdfBase64 = pdfDoc.output('datauristring');

    // 3. Send Email
    await sendCertificateEmail(
      volunteerData.email,
      volunteerData.name,
      campaignData.title,
      pdfBase64
    );

    // 4. Track certificate in Firestore
    await logCertificate({
      volunteerId: volunteerData.id,
      campaignId: campaignData.id,
      applicationId: applicationId,
      pdfUrl: 'issued_via_email'
    });

    return { success: true };
  } catch (error) {
    console.error('Error issuing certificate:', error);
    throw error;
  }
};

/**
 * Track certificate in Firestore
 */
export const logCertificate = async (data) => {
  const { volunteerId, campaignId, applicationId, pdfUrl } = data;
  return await addDoc(collection(db, 'certificates'), {
    volunteerId,
    campaignId,
    applicationId,
    pdfUrl,
    issuedAt: serverTimestamp()
  });
};
