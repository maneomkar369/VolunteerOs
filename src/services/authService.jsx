import { auth, db } from '../firebase';
import emailjs from '@emailjs/browser';
import {
  doc,
  setDoc,
  getDoc,
  addDoc,
  collection,
  serverTimestamp,
  updateDoc,
  query,
  where,
  getDocs,
  orderBy,
  limit,
  deleteDoc,
  Timestamp
} from 'firebase/firestore';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendEmailVerification,
  updateProfile,
  signOut as firebaseSignOut,
  updatePassword as firebaseUpdatePassword,
  reauthenticateWithCredential,
  EmailAuthProvider
} from 'firebase/auth';

/**
 * Update user settings in Firestore
 */
export const updateUserSettings = async (uid, settings) => {
  try {
    const userRef = doc(db, 'users', uid);
    await updateDoc(userRef, {
      settings: settings
    });
    return { success: true };
  } catch (error) {
    console.error('Error updating user settings:', error);
    throw error;
  }
};

/**
 * Log login history to Firestore
 */
export const logLoginHistory = async (uid) => {
  try {
    const historyRef = collection(db, 'users', uid, 'login_history');
    await addDoc(historyRef, {
      timestamp: serverTimestamp(),
      userAgent: navigator.userAgent,
      platform: navigator.platform,
      language: navigator.language
    });
  } catch (error) {
    console.error('Error logging login history:', error);
  }
};

/**
 * Get login history for a user
 */
export const getLoginHistory = async (uid) => {
  try {
    const historyRef = collection(db, 'users', uid, 'login_history');
    const q = query(historyRef, orderBy('timestamp', 'desc'), limit(10));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error('Error fetching login history:', error);
    throw error;
  }
};

/**
 * Update user password
 */
export const updateUserPassword = async (currentPassword, newPassword) => {
  try {
    const user = auth.currentUser;
    if (!user) throw new Error('No user authenticated');

    const credential = EmailAuthProvider.credential(user.email, currentPassword);
    await reauthenticateWithCredential(user, credential);
    await firebaseUpdatePassword(user, newPassword);
    return { success: true };
  } catch (error) {
    console.error('Error updating password:', error);
    throw error;
  }
};

/**
 * Reset user settings in Firestore
 */
export const resetUserSettings = async (uid) => {
  try {
    const defaultSettings = {
      notifications: { email: true, sms: false, push: true },
      security: { twoFactor: false },
      privacy: { publicProfile: true, shareImpact: true },
      appearance: { theme: 'light', language: 'English (US)' }
    };
    const userRef = doc(db, 'users', uid);
    await updateDoc(userRef, { settings: defaultSettings });
    return { success: true, settings: defaultSettings };
  } catch (error) {
    console.error('Error resetting user settings:', error);
    throw error;
  }
};

/**
 * Delete user account and data
 */
export const deleteUserAccount = async (currentPassword) => {
  try {
    const user = auth.currentUser;
    if (!user) throw new Error('No user authenticated');

    const credential = EmailAuthProvider.credential(user.email, currentPassword);
    await reauthenticateWithCredential(user, credential);
    
    // Delete Firestore data first
    await deleteDoc(doc(db, 'users', user.uid));
    
    // Delete user from Auth
    await user.delete();
    
    return { success: true };
  } catch (error) {
    console.error('Error deleting account:', error);
    throw error;
  }
};

export const signUp = async (email, password, userData) => {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Update profile with additional data
    await updateProfile(user, {
      displayName: `${userData.firstName} ${userData.lastName}`
    });

    // Send email verification (Bypassed for development)
    // await sendEmailVerification(user);

    // Create user document in Firestore
    console.log('Creating user document in Firestore for UID:', user.uid);
    const userDocPromise = setDoc(doc(db, 'users', user.uid), {
      ...userData,
      uid: user.uid,
      email: user.email,
      role: userData.role, // 'ngo' or 'volunteer'
      createdAt: new Date().toISOString(),
      isEmailVerified: false,
      isPhoneVerified: false
    });

    // Add a timeout for Firestore operation
    const timeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error('Firestore operation timed out. Please check if Firestore is enabled in your console.')), 10000)
    );

    await Promise.race([userDocPromise, timeoutPromise]);
    console.log('User document created successfully');

    return { user };
  } catch (error) {
    throw error;
  }
};

export const signIn = async (email, password) => {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Get user data from Firestore
    const userDoc = await getDoc(doc(db, 'users', user.uid));
    const userData = userDoc.exists() ? userDoc.data() : null;

    return { user, userData };
  } catch (error) {
    throw error;
  }
};

export const signOutUser = async () => {
  try {
    await firebaseSignOut(auth);
  } catch (error) {
    throw error;
  }
};

/**
 * Send OTP via EmailJS
 */
export const sendOTPVerification = async (email, role) => {
  try {
    console.log('OTP verification bypassed for development. Email:', email);
    return { success: true };
  } catch (error) {
    console.error('Error sending OTP:', error);
    throw error;
  }
};

/**
 * Verify OTP from Firestore
 */
export const verifyOTP = async (email, otp) => {
  try {
    console.log('OTP verification bypassed for development.');
    return { success: true };
  } catch (error) {
    console.error('Error verifying OTP:', error);
    throw error;
  }
};
