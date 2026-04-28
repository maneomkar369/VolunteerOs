import React, { useState, useEffect } from 'react';
import { FaCloud, FaCloudDownloadAlt, FaExclamationTriangle } from 'react-icons/fa';

const ConnectivityIndicator = () => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Simulate sync status - in a real app, you'd use Firestore snapshots to track pending writes
    const interval = setInterval(() => {
      if (navigator.onLine) {
        // Simple heuristic for demo purposes
        setIsSyncing(prev => !prev);
        setTimeout(() => setIsSyncing(false), 2000);
      }
    }, 10000);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      clearInterval(interval);
    };
  }, []);

  if (!isOnline) {
    return (
      <div className="flex items-center space-x-2 text-yellow-600 bg-yellow-50 px-3 py-1 rounded-full border border-yellow-200">
        <FaExclamationTriangle className="animate-pulse" />
        <span className="text-xs font-semibold">Offline Mode</span>
      </div>
    );
  }

  return (
    <div className="flex items-center space-x-2 text-green-600 bg-green-50 px-3 py-1 rounded-full border border-green-200">
      {isSyncing ? (
        <>
          <FaCloudDownloadAlt className="animate-bounce" />
          <span className="text-xs font-semibold">Syncing...</span>
        </>
      ) : (
        <>
          <FaCloud />
          <span className="text-xs font-semibold">Synced</span>
        </>
      )}
    </div>
  );
};

export default ConnectivityIndicator;
