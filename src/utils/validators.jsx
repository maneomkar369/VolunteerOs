/**
 * Validation Utilities
 */

/**
 * Validate email format
 */
export const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Validate password strength
 */
export const validatePassword = (password) => {
  if (password.length < 8) {
    return { valid: false, message: 'Password must be at least 8 characters' };
  }
  if (!/[A-Z]/.test(password)) {
    return { valid: false, message: 'Password must contain at least one uppercase letter' };
  }
  if (!/[a-z]/.test(password)) {
    return { valid: false, message: 'Password must contain at least one lowercase letter' };
  }
  if (!/[0-9]/.test(password)) {
    return { valid: false, message: 'Password must contain at least one number' };
  }
  return { valid: true, message: 'Password is strong' };
};

/**
 * Validate phone number
 */
export const validatePhone = (phone) => {
  const phoneRegex = /^[0-9]{10}$/;
  return phoneRegex.test(phone.replace(/[-\s]/g, ''));
};

/**
 * Validate OTP format
 */
export const validateOTP = (otp) => {
  return /^\d{6}$/.test(otp);
};

/**
 * Validate campaign data
 */
export const validateCampaignData = (data) => {
  const errors = {};

  if (!data.title || data.title.trim().length === 0) {
    errors.title = 'Campaign title is required';
  }

  if (!data.description || data.description.trim().length === 0) {
    errors.description = 'Campaign description is required';
  }

  if (!data.type) {
    errors.type = 'Campaign type is required';
  }

  if (!data.startDate) {
    errors.startDate = 'Start date is required';
  }

  if (!data.endDate) {
    errors.endDate = 'End date is required';
  }

  if (new Date(data.startDate) > new Date(data.endDate)) {
    errors.dates = 'Start date must be before end date';
  }

  if (!data.address || data.address.trim().length === 0) {
    errors.address = 'Location address is required';
  }

  if (data.volunteersNeeded <= 0) {
    errors.volunteersNeeded = 'Volunteers needed must be greater than 0';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors
  };
};

/**
 * Validate NGO registration data
 */
export const validateNGOData = (data) => {
  const errors = {};

  if (!data.name || data.name.trim().length === 0) {
    errors.name = 'Organization name is required';
  }

  if (!validateEmail(data.email)) {
    errors.email = 'Valid email is required';
  }

  if (!validatePassword(data.password).valid) {
    errors.password = validatePassword(data.password).message;
  }

  if (!validatePhone(data.phone)) {
    errors.phone = 'Valid 10-digit phone number is required';
  }

  if (!data.address || data.address.trim().length === 0) {
    errors.address = 'Address is required';
  }

  if (!data.focusAreas || data.focusAreas.length === 0) {
    errors.focusAreas = 'At least one focus area is required';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors
  };
};

/**
 * Validate Volunteer registration data
 */
export const validateVolunteerData = (data) => {
  const errors = {};

  if (!data.name || data.name.trim().length === 0) {
    errors.name = 'Name is required';
  }

  if (!validateEmail(data.email)) {
    errors.email = 'Valid email is required';
  }

  if (!validatePassword(data.password).valid) {
    errors.password = validatePassword(data.password).message;
  }

  if (!validatePhone(data.phone)) {
    errors.phone = 'Valid 10-digit phone number is required';
  }

  if (!data.district) {
    errors.district = 'District is required';
  }

  if (!data.skills || data.skills.length === 0) {
    errors.skills = 'At least one skill is required';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors
  };
};

/**
 * Validate coordinates
 */
export const validateCoordinates = (lat, lng) => {
  const latValid = lat >= -90 && lat <= 90;
  const lngValid = lng >= -180 && lng <= 180;
  return latValid && lngValid;
};
