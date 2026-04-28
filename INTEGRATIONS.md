# VolunteerOS - API Integrations & Configuration

This document outlines the third-party integrations implemented in VolunteerOS and their configuration requirements.

## 1. Google Gemini AI Integration
- **Purpose**: Automated campaign description generation and A/B variant testing.
- **Service**: Google Generative AI (@google/generative-ai)
- **Configuration**:
  - `VITE_GEMINI_API_KEY`: API Key from Google AI Studio.
- **Implementation**: [aiService.js](src/services/aiService.js)
- **Review Workflow**: NGO staff can review, edit, and approve AI-generated content before publishing.

## 2. Twilio WhatsApp Business API
- **Purpose**: Campaign notifications and volunteer alerts.
- **Service**: Twilio Messaging API
- **Configuration**:
  - `TWILIO_ACCOUNT_SID`
  - `TWILIO_AUTH_TOKEN`
  - `TWILIO_WHATSAPP_NUMBER`
- **Fallback**: Automatically falls back to SMS if WhatsApp delivery fails.
- **Compliance**: Uses approved message templates and implements a rate limiter (80 msgs/sec).

## 3. EmailJS Integration
- **Purpose**: Automated delivery of thank-you certificates.
- **Service**: EmailJS Browser SDK
- **Configuration**:
  - `VITE_EMAILJS_SERVICE_ID`
  - `VITE_EMAILJS_TEMPLATE_ID`
  - `VITE_EMAILJS_PUBLIC_KEY`
- **Implementation**: [certificateService.js](src/services/certificateService.js)

## 4. Firebase & Firestore
- **Purpose**: Real-time database, Auth, and Storage.
- **Offline-First**: 
  - Enabled IndexedDB persistence for rural connectivity.
  - Sync queue management and basic conflict resolution (last writer wins with merge).
- **Security**: Firestore Rules should be configured to allow only authorized NGO staff to manage their campaigns.

## 5. Google Maps API
- **Purpose**: Real-time heatmap and campaign location mapping.
- **Configuration**:
  - `VITE_GOOGLE_MAPS_API_KEY`: Must have 'Maps JavaScript API' and 'Visualization' library enabled.

---

## Security Audit & Load Testing
- **Security**: All API keys are restricted via environment variables and should be restricted to specific domains in production.
- **Load Testing**:
  - Firestore listeners are optimized with queries and limits.
  - Heatmap layers are capped at 1000 data points for performance.
  - WhatsApp notifications are rate-limited to avoid API throttling.
