import { 
  getDoc, 
  getDocs, 
  setDoc, 
  updateDoc, 
  addDoc, 
  runTransaction 
} from 'firebase/firestore';

/**
 * Utility for executing Firestore operations with exponential backoff retry logic.
 * Handles temporary network failures and contention.
 */
const DEFAULT_MAX_RETRIES = 3;
const DEFAULT_INITIAL_DELAY = 1000; // 1 second

export const withRetry = async (operation, maxRetries = DEFAULT_MAX_RETRIES) => {
  let lastError;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;
      
      // Don't retry for permission errors or invalid arguments
      if (error.code === 'permission-denied' || error.code === 'invalid-argument') {
        throw error;
      }

      if (attempt < maxRetries) {
        const delay = DEFAULT_INITIAL_DELAY * Math.pow(2, attempt);
        console.warn(`Firestore operation failed (attempt ${attempt + 1}). Retrying in ${delay}ms...`, error.code);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }
  throw lastError;
};

/**
 * Optimized query runner that includes retry logic
 */
export const fetchDocsWithRetry = (query) => withRetry(() => getDocs(query));
export const fetchDocWithRetry = (docRef) => withRetry(() => getDoc(docRef));
export const addDocWithRetry = (collectionRef, data) => withRetry(() => addDoc(collectionRef, data));
export const updateDocWithRetry = (docRef, data) => withRetry(() => updateDoc(docRef, data));
export const setDocWithRetry = (docRef, data, options) => withRetry(() => setDoc(docRef, data, options));
