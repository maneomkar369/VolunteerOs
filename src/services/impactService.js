import { db } from '../firebase';
import { 
  collection, 
  query, 
  orderBy, 
  limit, 
  onSnapshot,
  getDocs,
  where
} from 'firebase/firestore';

/**
 * Get top volunteers by hours contributed
 */
export const subscribeToTopVolunteers = (callback) => {
  const q = query(
    collection(db, 'users'),
    where('role', '==', 'volunteer'),
    orderBy('totalHours', 'desc'),
    limit(5)
  );

  return onSnapshot(q, (snapshot) => {
    const volunteers = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
    callback(volunteers);
  }, (error) => {
    console.error('Error subscribing to top volunteers:', error);
    callback([]); // Return empty list on error
  });
};

/**
 * Get impact metrics by district
 */
export const getDistrictImpactData = async () => {
  try {
    const campaignsRef = collection(db, 'campaigns');
    const querySnapshot = await getDocs(campaignsRef);
    
    const districtImpact = {};
    
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      const district = data.district;
      if (district) {
        if (!districtImpact[district]) {
          districtImpact[district] = {
            name: district,
            campaigns: 0,
            volunteers: 0,
            hours: 0
          };
        }
        districtImpact[district].campaigns += 1;
        districtImpact[district].volunteers += (data.volunteersAssigned || 0);
        districtImpact[district].hours += (data.totalHoursContributed || 0);
      }
    });
    
    return Object.values(districtImpact).sort((a, b) => b.hours - a.hours);
  } catch (error) {
    console.error('Error fetching district impact data:', error);
    throw error;
  }
};

/**
 * Cache for heatmap data to prevent redundant fetches
 */
let heatmapCache = {
  data: null,
  timestamp: 0
};
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

/**
 * Get aggregated heatmap data for check-ins across all campaigns.
 * Implements caching and data thinning for performance with 100+ campaigns.
 */
export const getAggregatedHeatmapData = async (forceRefresh = false) => {
  const now = Date.now();
  if (!forceRefresh && heatmapCache.data && (now - heatmapCache.timestamp < CACHE_DURATION)) {
    return heatmapCache.data;
  }

  try {
    const checkinsRef = collection(db, 'checkins');
    // For large datasets, we could limit or filter by recent time
    const q = query(checkinsRef, orderBy('timestamp', 'desc'), limit(1000));
    const snapshot = await getDocs(q);
    
    const checkins = snapshot.docs.map(doc => {
      const data = doc.data();
      return {
        lat: data.location.latitude,
        lng: data.location.longitude,
        weight: 1 // Could be adjusted based on duration/impact
      };
    });

    // Simple clustering/thinning if data is too dense
    // In a real production app, this would be done server-side via Cloud Functions
    const aggregatedData = thinDataPoints(checkins, 0.001); // 0.001 deg precision (~100m)

    heatmapCache = {
      data: aggregatedData,
      timestamp: now
    };

    return aggregatedData;
  } catch (error) {
    console.error('Error fetching heatmap data:', error);
    return [];
  }
};

/**
 * Utility to thin out data points for performance
 */
const thinDataPoints = (points, precision) => {
  const grid = {};
  points.forEach(p => {
    const lat = Math.round(p.lat / precision) * precision;
    const lng = Math.round(p.lng / precision) * precision;
    const key = `${lat},${lng}`;
    if (!grid[key]) {
      grid[key] = { lat, lng, weight: 0 };
    }
    grid[key].weight += p.weight;
  });
  return Object.values(grid);
};

/**
 * Generate social media card data for a volunteer
 */
export const generateSocialCardData = (volunteer) => {
  return {
    title: `Volunteer Hero: ${volunteer.name}`,
    description: `I've contributed ${volunteer.totalHours} hours to social causes through VolunteerOS! Join me in making an impact.`,
    image: `https://ui-avatars.com/api/?name=${volunteer.name}&background=4F46E5&color=fff&size=512`,
    url: `https://volunteer-os.web.app/profile/${volunteer.id}`
  };
};
