/**
 * AI Service
 * Integrates with Google Gemini API for intelligent recommendations
 */
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY);

/**
 * Generate campaign description using AI
 */
export const generateCampaignDescription = async (title, type, location, objectives) => {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

    const prompt = `
      Generate a compelling and professional campaign description for a volunteer campaign.
      
      Campaign Title: ${title}
      Campaign Type: ${type}
      Location: ${location}
      Objectives: ${objectives}
      
      Provide:
      1. A 2-3 sentence engaging description suitable for volunteers
      2. Key benefits of participating
      3. Expected impact
      
      Keep it under 200 words.
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error('Error generating campaign description:', error);
    throw error;
  }
};

/**
 * Generate multiple campaign description variants for A/B testing
 */
export const generateCampaignDescriptionVariants = async (title, type, location, objectives, count = 2) => {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

    const prompt = `
      Generate ${count} different compelling and professional campaign description variants for a volunteer campaign in India.
      
      Campaign Title: ${title}
      Campaign Type: ${type}
      Location: ${location}
      Objectives: ${objectives}
      
      Requirements for each variant:
      1. A 2-3 sentence engaging description suitable for volunteers in rural and urban India.
      2. Key benefits of participating.
      3. Expected impact in terms of community growth.
      4. Use professional but accessible language.
      
      Format the response as a JSON array of strings, where each string is a complete variant.
      Only return the JSON array.
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    // Clean and parse JSON
    const jsonStr = text.match(/\[.*\]/s)?.[0] || '[]';
    return JSON.parse(jsonStr);
  } catch (error) {
    console.error('Error generating campaign description variants:', error);
    // Fallback to single generation if JSON fails
    const single = await generateCampaignDescription(title, type, location, objectives);
    return [single];
  }
};

/**
 * Match volunteers to campaigns
 */
export const matchVolunteersToCampaigns = async (volunteerSkills, campaignRequiredSkills, volunteerDistrict, campaignLocation) => {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

    const prompt = `
      Analyze volunteer-campaign match based on the following:
      
      Volunteer Skills: ${volunteerSkills.join(', ')}
      Campaign Required Skills: ${campaignRequiredSkills.join(', ')}
      Volunteer District: ${volunteerDistrict}
      Campaign Location: ${campaignLocation}
      
      Provide a match score (0-100) and explain the reasoning.
      Also suggest which of the volunteer's skills would be most valuable for this campaign.
      
      Format: 
      MATCH_SCORE: [number]
      REASONING: [explanation]
      BEST_SKILLS: [skills]
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    // Parse the response
    const matchScoreLine = text.split('\n').find(line => line.includes('MATCH_SCORE:'));
    const reasoningLine = text.split('\n').find(line => line.includes('REASONING:'));
    const skillsLine = text.split('\n').find(line => line.includes('BEST_SKILLS:'));

    const matchScore = matchScoreLine ? parseInt(matchScoreLine.split(':')[1].trim()) : 0;
    const reasoning = reasoningLine ? reasoningLine.split(':')[1].trim() : '';
    const bestSkills = skillsLine ? skillsLine.split(':')[1].split(',').map(s => s.trim()) : [];

    return {
      matchScore,
      reasoning,
      bestSkills,
      rawResponse: text
    };
  } catch (error) {
    console.error('Error matching volunteers to campaigns:', error);
    throw error;
  }
};

/**
 * Suggest best campaign types for a region
 */
export const suggestCampaignTypes = async (region, demographics, currentNeeds) => {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

    const prompt = `
      Suggest the most impactful campaign types for a region based on:
      
      Region: ${region}
      Demographics: ${demographics}
      Current Needs: ${currentNeeds}
      
      Available Campaign Types:
      - Food Distribution
      - Water & Sanitation
      - Education & Skill Training
      - Health & Medical Camp
      - Women's Empowerment
      - Blood Donation Drive
      - Other
      
      Provide:
      1. Top 3 recommended campaign types with priority order
      2. Reasoning for each recommendation
      3. Expected impact metrics
      
      Format as JSON
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    
    try {
      return JSON.parse(response.text());
    } catch {
      return {
        suggestions: response.text(),
        rawResponse: response.text()
      };
    }
  } catch (error) {
    console.error('Error suggesting campaign types:', error);
    throw error;
  }
};

/**
 * Predict campaign turnout
 */
export const predictCampaignTurnout = async (campaignType, location, volunteersInvited, pastTurnoutRate) => {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

    const prompt = `
      Predict the volunteer turnout for a campaign based on:
      
      Campaign Type: ${campaignType}
      Location: ${location}
      Volunteers Invited: ${volunteersInvited}
      Past Turnout Rate: ${pastTurnoutRate}%
      
      Provide:
      1. Predicted turnout percentage (0-100)
      2. Expected number of volunteers
      3. Confidence level (high/medium/low)
      4. Recommendations to improve turnout
      
      Format as JSON with keys: predictedPercentage, expectedVolunteers, confidenceLevel, recommendations
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    
    try {
      return JSON.parse(response.text());
    } catch {
      return {
        prediction: response.text(),
        rawResponse: response.text()
      };
    }
  } catch (error) {
    console.error('Error predicting turnout:', error);
    throw error;
  }
};

/**
 * Get AI insights about volunteer engagement
 */
export const getEngagementInsights = async (ngoId, campaignStats, volunteerFeedback) => {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

    const prompt = `
      Provide insights to improve volunteer engagement based on:
      
      Campaign Statistics: ${JSON.stringify(campaignStats)}
      Volunteer Feedback: ${volunteerFeedback}
      
      Provide:
      1. Current engagement score (0-100)
      2. Key strengths in engagement
      3. Areas for improvement
      4. Top 3 actionable recommendations
      5. Expected impact of implementing recommendations
      
      Format as structured text
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error('Error getting engagement insights:', error);
    throw error;
  }
};

/**
 * General AI Assistant Chat
 */
export const chatWithAIAssistant = async (message, chatHistory = [], userData = {}) => {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

    const chat = model.startChat({
      history: chatHistory,
      generationConfig: {
        maxOutputTokens: 500,
      },
    });

    // Provide context about the platform and the user
    const systemPrompt = `
      You are the VolunteerOS AI Assistant. Your goal is to help users (NGOs and Volunteers) navigate the platform, 
      manage campaigns, find opportunities, and answer questions about volunteering and social impact.
      
      User Context:
      - Name: ${userData.name || 'User'}
      - Role: ${userData.role || 'Guest'}
      - Location: ${userData.district || 'Not specified'}
      
      Platform Context:
      VolunteerOS is a comprehensive platform for managing volunteer campaigns, tracking impact, 
      matching volunteers to opportunities, and facilitating communication between NGOs and volunteers.
      
      Current User Message: ${message}
      
      Respond in a helpful, professional, and encouraging tone. If the user asks about something you cannot do 
      (like directly editing database records), explain how they can do it themselves through the platform UI.
    `;

    const result = await chat.sendMessage(systemPrompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error('Error in AI Assistant chat:', error);
    throw error;
  }
};
