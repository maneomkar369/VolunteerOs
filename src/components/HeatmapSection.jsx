import React, { useState, useEffect, useMemo } from 'react';
import { GoogleMap, useJsApiLoader, HeatmapLayer } from '@react-google-maps/api';
import { db } from '../firebase';
import { collection, onSnapshot, query, where, limit } from 'firebase/firestore';
import Spinner from './Spinner';
import Card from './Card';
import { COLORS } from '../utils/constants';

const mapContainerStyle = {
  width: '100%',
  height: '400px',
  borderRadius: '0.5rem'
};

const center = {
  lat: 20.5937,
  lng: 78.9629
};

const libraries = ['visualization'];

const HeatmapSection = ({ campaignId = null }) => {
  const [checkins, setCheckins] = useState([]);
  const [loading, setLoading] = useState(true);

  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY,
    libraries
  });

  useEffect(() => {
    let q = query(collection(db, 'checkins'), limit(1000));
    if (campaignId) {
      q = query(collection(db, 'checkins'), where('campaignId', '==', campaignId), limit(1000));
    }

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })).filter(c => c.location?.latitude && c.location?.longitude);
      
      setCheckins(data);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [campaignId]);

  const heatmapData = useMemo(() => {
    if (!window.google || !checkins.length) return [];
    return checkins.map(c => new window.google.maps.LatLng(c.location.latitude, c.location.longitude));
  }, [checkins]);

  if (!isLoaded || loading) return <Spinner />;

  return (
    <Card title="Real-time Volunteer Presence" subtitle="Heatmap of recent check-ins across campaign sites">
      <GoogleMap
        mapContainerStyle={mapContainerStyle}
        center={center}
        zoom={campaignId ? 12 : 5}
        options={{
          styles: [
            { "featureType": "all", "elementType": "labels", "stylers": [{ "visibility": "off" }] },
            { "featureType": "landscape", "stylers": [{ "color": "#f5f5f5" }] },
            { "featureType": "water", "stylers": [{ "color": "#e9e9e9" }] }
          ],
          disableDefaultUI: true,
          zoomControl: true
        }}
      >
        {heatmapData.length > 0 && (
          <HeatmapLayer
            data={heatmapData}
            options={{
              radius: 20,
              opacity: 0.6,
              gradient: [
                'rgba(0, 255, 255, 0)',
                'rgba(0, 255, 255, 1)',
                'rgba(0, 191, 255, 1)',
                'rgba(0, 127, 255, 1)',
                'rgba(0, 63, 255, 1)',
                'rgba(0, 0, 255, 1)',
                'rgba(0, 0, 223, 1)',
                'rgba(0, 0, 191, 1)',
                'rgba(0, 0, 159, 1)',
                'rgba(0, 0, 127, 1)',
                'rgba(63, 0, 91, 1)',
                'rgba(127, 0, 63, 1)',
                'rgba(191, 0, 31, 1)',
                'rgba(255, 0, 0, 1)'
              ]
            }}
          />
        )}
      </GoogleMap>
      {checkins.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center bg-white/50 pointer-events-none">
          <p className="text-slate-500 font-medium">Waiting for check-in data...</p>
        </div>
      )}
    </Card>
  );
};

export default HeatmapSection;
