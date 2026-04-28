import { db } from '../firebase';
import { 
  doc, 
  getDocFromCache, 
  getDocFromServer, 
  updateDoc, 
  runTransaction,
  serverTimestamp 
} from 'firebase/firestore';

/**
 * Persistence Service
 * Manages offline data, sync queue status, and conflict resolution
 */

/**
 * Resolve conflicts for a document update
 * Strategy: Merge local changes with server state if server state has changed
 * @param {string} collectionName 
 * @param {string} docId 
 * @param {Object} localChanges 
 */
export const resolveConflictUpdate = async (collectionName, docId, localChanges) => {
  const docRef = doc(db, collectionName, docId);
  
  try {
    return await runTransaction(db, async (transaction) => {
      const sfDoc = await transaction.get(docRef);
      if (!sfDoc.exists()) {
        throw new Error("Document does not exist!");
      }

      const serverData = sfDoc.data();
      const lastModifiedServer = serverData.lastModified?.toMillis() || 0;
      const lastModifiedLocal = localChanges.lastModified || 0;

      // Simple resolution: If server was modified after we last saw it, 
      // we merge but keep server values for fields we didn't change.
      // In a real app, you might use field-level timestamps.
      
      const mergedData = {
        ...serverData,
        ...localChanges,
        lastModified: serverTimestamp(),
        syncStatus: 'synced'
      };

      transaction.update(docRef, mergedData);
      return mergedData;
    });
  } catch (error) {
    console.error("Conflict resolution failed: ", error);
    // Fallback: overwrite if transaction fails (standard Firestore behavior)
    await updateDoc(docRef, {
      ...localChanges,
      lastModified: serverTimestamp(),
      syncStatus: 'synced'
    });
  }
};

/**
 * Check if a document is cached locally
 */
export const isDocCached = async (collectionName, docId) => {
  const docRef = doc(db, collectionName, docId);
  try {
    await getDocFromCache(docRef);
    return true;
  } catch (e) {
    return false;
  }
};

/**
 * Force sync a document from server
 */
export const forceSyncDoc = async (collectionName, docId) => {
  const docRef = doc(db, collectionName, docId);
  try {
    return await getDocFromServer(docRef);
  } catch (e) {
    console.warn("Could not sync from server, using cache if available.");
    return null;
  }
};
