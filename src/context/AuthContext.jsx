import React, { createContext, useContext, useState, useEffect } from 'react';
import { auth, db } from '../firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';

const AuthContext = createContext();

export const useAuth = () => {
  return useContext(AuthContext);
};

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchUserData = async (user) => {
    try {
      console.log('Fetching user data from Firestore for UID:', user.uid);
      const userRef = doc(db, 'users', user.uid);
      const userDoc = await getDoc(userRef);
      
      let userData = null;
      if (userDoc.exists()) {
        userData = userDoc.data();
        console.log('User data fetched: found');
      } else {
        console.log('User data fetched: not found. Creating default profile...');
        // Proactively create a default volunteer profile if missing
        userData = {
          uid: user.uid,
          email: user.email,
          displayName: user.displayName || 'Volunteer',
          role: 'volunteer', // Default role
          createdAt: new Date().toISOString(),
          status: 'active'
        };
        try {
          await setDoc(userRef, userData);
          console.log('Default profile created successfully');
        } catch (createError) {
          console.warn('Could not create default profile (likely permission denied):', createError);
        }
      }

      setCurrentUser({
        uid: user.uid,
        email: user.email,
        ...userData
      });
    } catch (error) {
      console.error('Error fetching user data:', error);
      setCurrentUser({
        uid: user.uid,
        email: user.email
      });
    }
  };

  const refreshUserData = async () => {
    if (auth.currentUser) {
      await fetchUserData(auth.currentUser);
    }
  };

  useEffect(() => {
    console.log('Initializing Auth State Listener...');
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      console.log('Auth State Changed. User:', user ? user.uid : 'null');
      if (user) {
        await fetchUserData(user);
      } else {
        setCurrentUser(null);
      }
      setLoading(false);
      console.log('Auth Initialization Complete');
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <AuthContext.Provider value={{ currentUser, userData: currentUser, loading, refreshUserData }}>
      {children}
    </AuthContext.Provider>
  );
};
