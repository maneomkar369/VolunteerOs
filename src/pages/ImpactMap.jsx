import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { GoogleMap, useJsApiLoader, Marker, InfoWindow, HeatmapLayer } from '@react-google-maps/api';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { db } from '../firebase';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { Spinner, Card, Badge } from '../components';
import { COLORS } from '../utils/constants';
import { FaFilter, FaLayerGroup, FaMapMarkedAlt, FaInfoCircle } from 'react-icons/fa';
import { toast } from 'react-toastify';

const mapContainerStyle = {
  width: '100%',
  height: 'calc(100vh - 220px)',
  borderRadius: '1.25rem',
  boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.05), 0 10px 10px -5px rgba(0, 0, 0, 0.02)'
};

const premiumMapStyles = [
  {
    "featureType": "all",
    "elementType": "labels.text.fill",
    "stylers": [{ "color": "#1f2937" }]
  },
  {
    "featureType": "landscape",
    "elementType": "all",
    "stylers": [{ "color": "#f9fafb" }]
  },
  {
    "featureType": "poi",
    "elementType": "all",
    "stylers": [{ "visibility": "off" }]
  },
  {
    "featureType": "road",
    "elementType": "all",
    "stylers": [{ "saturation": -100 }, { "lightness": 45 }]
  },
  {
    "featureType": "road.highway",
    "elementType": "all",
    "stylers": [{ "visibility": "simplified" }]
  },
  {
    "featureType": "transit",
    "elementType": "all",
    "stylers": [{ "visibility": "off" }]
  },
  {
    "featureType": "water",
    "elementType": "all",
    "stylers": [{ "color": "#e5edff" }, { "visibility": "on" }]
  }
];

const LIBRARIES = ['places', 'visualization'];

const ImpactMap = () => {
  const { userData } = useAuth();
  const navigate = useNavigate();
  const [campaigns, setCampaigns] = useState([]);
  const [filteredCampaigns, setFilteredCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCampaign, setSelectedCampaign] = useState(null);
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [statusFilter, setStatusFilter] = useState('all');
  const [map, setMap] = useState(null);

  const { isLoaded, loadError } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY,
    libraries: LIBRARIES
  });

  useEffect(() => {
    const q = query(collection(db, 'campaigns'), orderBy('createdAt', 'desc'));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));

      // If no data, use mock data for testing
      const displayData = data.length > 0 ? data : [
        {
          id: 'mock-1',
          title: 'Food Drive Bengaluru',
          description: 'Distributing food to those in need in Bengaluru city.',
          status: 'ongoing',
          volunteerCount: 45,
          location: {
            address: 'MG Road, Bengaluru',
            coordinates: { lat: 12.9716, lng: 77.5946 }
          }
        },
        {
          id: 'mock-2',
          title: 'Pune Education Camp',
          description: 'Skill training for rural youth in Pune district.',
          status: 'upcoming',
          volunteerCount: 20,
          location: {
            address: 'Shivajinagar, Pune',
            coordinates: { lat: 18.5204, lng: 73.8567 }
          }
        },
        {
          id: 'mock-3',
          title: 'Mumbai Health Camp',
          description: 'Free medical checkup camp in Dharavi.',
          status: 'completed',
          volunteerCount: 120,
          location: {
            address: 'Dharavi, Mumbai',
            coordinates: { lat: 19.0330, lng: 72.8515 }
          }
        }
      ];

      const validCampaigns = displayData.filter(c => c.location?.coordinates?.lat && c.location?.coordinates?.lng);
      setCampaigns(validCampaigns);
      setFilteredCampaigns(validCampaigns);
      setLoading(false);
    }, (error) => {
      console.error('Error listening to campaigns:', error);
      toast.error('Failed to sync real-time data');
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (statusFilter === 'all') {
      setFilteredCampaigns(campaigns);
    } else {
      setFilteredCampaigns(campaigns.filter(c => c.status === statusFilter));
    }
  }, [statusFilter, campaigns]);

  const onLoad = useCallback(function callback(map) {
    setMap(map);
  }, []);

  const onUnmount = useCallback(function callback(map) {
    setMap(null);
  }, []);

  const heatmapData = useMemo(() => {
    if (!window.google || !filteredCampaigns.length) return [];
    return filteredCampaigns.map(c => ({
      location: new window.google.maps.LatLng(c.location.coordinates.lat, c.location.coordinates.lng),
      weight: c.volunteerCount || 1
    }));
  }, [filteredCampaigns]);

  const center = useMemo(() => {
    if (filteredCampaigns.length > 0) {
      return {
        lat: filteredCampaigns[0].location.coordinates.lat,
        lng: filteredCampaigns[0].location.coordinates.lng
      };
    }
    return { lat: 20.5937, lng: 78.9629 }; // Center of India
  }, [filteredCampaigns]);

  if (loadError) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
        <Card className="max-w-md text-center">
          <div className="text-error text-5xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold mb-2">Map Load Error</h2>
          <p className="text-text-light mb-6">There was a problem loading the Google Maps API. Please check your API key and connection.</p>
          <button 
            onClick={() => window.location.reload()}
            className="btn-premium w-full bg-primary text-white"
          >
            Retry
          </button>
        </Card>
      </div>
    );
  }

  if (!isLoaded || loading) {
    return <Spinner fullPage />;
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-primary flex items-center gap-3">
            <FaMapMarkedAlt className="text-accent" /> Impact Map
          </h1>
          <p className="text-text-light mt-1">Visualize volunteer initiatives and their reach across regions.</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex bg-white rounded-xl p-1 shadow-sm border border-border">
            {['all', 'ongoing', 'upcoming', 'completed'].map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                  statusFilter === status 
                    ? 'bg-primary text-white shadow-md' 
                    : 'text-text-light hover:bg-slate-50'
                }`}
              >
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </button>
            ))}
          </div>

          <button 
            onClick={() => setShowHeatmap(!showHeatmap)}
            className={`btn-premium flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold border transition-all ${
              showHeatmap 
                ? 'bg-accent border-accent text-white shadow-accent/20' 
                : 'bg-white border-border text-text-dark hover:border-primary/30'
            }`}
          >
            <FaLayerGroup /> {showHeatmap ? 'View Markers' : 'View Heatmap'}
          </button>
        </div>
      </div>

      {/* Map Container */}
      <div className="relative group">
        <div className="absolute inset-0 bg-primary/5 rounded-[1.25rem] blur-2xl group-hover:bg-primary/10 transition-colors duration-500 -z-10"></div>
        <GoogleMap
          mapContainerStyle={mapContainerStyle}
          center={center}
          zoom={5}
          onLoad={onLoad}
          onUnmount={onUnmount}
          options={{
            styles: premiumMapStyles,
            disableDefaultUI: true,
            zoomControl: true,
            streetViewControl: false,
            mapTypeControl: false,
            fullscreenControl: true,
          }}
        >
          {showHeatmap ? (
            <HeatmapLayer
              data={heatmapData}
              options={{
                radius: 30,
                opacity: 0.8,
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
          ) : (
            filteredCampaigns.map((campaign) => (
              <Marker
                key={campaign.id}
                position={{
                  lat: campaign.location.coordinates.lat,
                  lng: campaign.location.coordinates.lng
                }}
                onClick={() => setSelectedCampaign(campaign)}
                icon={{
                  path: window.google?.maps.SymbolPath.CIRCLE,
                  fillColor: campaign.status === 'ongoing' ? COLORS.success : 
                             campaign.status === 'upcoming' ? COLORS.info : 
                             COLORS.error,
                  fillOpacity: 1,
                  strokeWeight: 3,
                  strokeColor: '#FFFFFF',
                  scale: 10,
                }}
              />
            ))
          )}

          {selectedCampaign && (
            <InfoWindow
              position={{
                lat: selectedCampaign.location.coordinates.lat,
                lng: selectedCampaign.location.coordinates.lng
              }}
              onCloseClick={() => setSelectedCampaign(null)}
            >
              <div className="p-3 min-w-[240px] animate-in slide-in-from-bottom-2 duration-300">
                <div className="flex justify-between items-start mb-3">
                  <Badge 
                    label={selectedCampaign.status.toUpperCase()}
                    type={selectedCampaign.status === 'ongoing' ? 'success' : selectedCampaign.status === 'upcoming' ? 'info' : 'warning'}
                    variant="light"
                  />
                  <div className="flex items-center gap-1 text-xs font-bold text-text-light">
                    <span className="w-2 h-2 rounded-full bg-accent animate-pulse"></span>
                    {selectedCampaign.volunteerCount || 0} active
                  </div>
                </div>
                
                <h3 className="font-bold text-lg text-primary mb-1 leading-tight">{selectedCampaign.title}</h3>
                <p className="text-text-light text-sm mb-4 line-clamp-2 leading-relaxed">{selectedCampaign.description}</p>
                
                <div className="flex items-center gap-2 text-xs text-text-dark bg-slate-50 p-2 rounded-lg mb-4">
                  <span className="text-base">📍</span>
                  <span className="font-medium">{selectedCampaign.location.address}</span>
                </div>

                <button 
                  onClick={() => navigate(`/campaigns/${selectedCampaign.id}`)}
                  className="w-full py-2.5 bg-primary text-white rounded-xl text-xs font-bold hover:shadow-lg hover:shadow-primary/20 transition-all active:scale-95"
                >
                  View Full Details
                </button>
              </div>
            </InfoWindow>
          )}
        </GoogleMap>

        {/* Floating Legend */}
        <div className="absolute bottom-8 left-8 bg-white/80 backdrop-blur-xl p-5 rounded-2xl shadow-premium border border-white/20 hidden lg:block animate-in slide-in-from-left-4 duration-700">
          <h4 className="text-text-dark font-bold text-sm mb-4 flex items-center gap-2">
            <div className="w-1.5 h-4 bg-primary rounded-full"></div>
            Campaign Map Legend
          </h4>
          <div className="space-y-3">
            {[
              { label: 'Ongoing Initiatives', color: COLORS.success, count: campaigns.filter(c => c.status === 'ongoing').length },
              { label: 'Upcoming Events', color: COLORS.info, count: campaigns.filter(c => c.status === 'upcoming').length },
              { label: 'Completed Missions', color: COLORS.error, count: campaigns.filter(c => c.status === 'completed').length },
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between gap-8 group">
                <div className="flex items-center gap-3">
                  <div 
                    className="w-3.5 h-3.5 rounded-full border-2 border-white shadow-sm ring-1 ring-slate-100" 
                    style={{ backgroundColor: item.color }}
                  ></div>
                  <span className="text-text-light text-xs font-medium group-hover:text-text-dark transition-colors">{item.label}</span>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 bg-slate-100 text-text-light rounded-full">{item.count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Map Tip */}
        <div className="absolute top-8 left-1/2 -translate-x-1/2 bg-white/90 backdrop-blur-md px-4 py-2 rounded-full shadow-lg border border-white/20 flex items-center gap-2 animate-bounce-slow">
          <FaInfoCircle className="text-primary" />
          <span className="text-[11px] font-bold text-text-dark tracking-wide uppercase">Click on markers for campaign insights</span>
        </div>
      </div>

      {/* Stats Summary Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="group">
          <div className="flex items-center gap-5">
            <div className="p-4 rounded-2xl bg-primary/10 text-primary group-hover:bg-primary group-hover:text-white transition-all duration-300">
              <FaMapMarkedAlt className="text-2xl" />
            </div>
            <div>
              <p className="text-xs font-bold text-text-light uppercase tracking-wider">Total Impact Zones</p>
              <h3 className="text-3xl font-black text-text-dark mt-1">{campaigns.length}</h3>
            </div>
          </div>
        </Card>
        
        <Card className="group">
          <div className="flex items-center gap-5">
            <div className="p-4 rounded-2xl bg-success/10 text-success group-hover:bg-success group-hover:text-white transition-all duration-300">
              <FaInfoCircle className="text-2xl" />
            </div>
            <div>
              <p className="text-xs font-bold text-text-light uppercase tracking-wider">Live Initiatives</p>
              <h3 className="text-3xl font-black text-text-dark mt-1">
                {campaigns.filter(c => c.status === 'ongoing').length}
              </h3>
            </div>
          </div>
        </Card>

        <Card className="group">
          <div className="flex items-center gap-5">
            <div className="p-4 rounded-2xl bg-accent/10 text-accent group-hover:bg-accent group-hover:text-white transition-all duration-300">
              <FaLayerGroup className="text-2xl" />
            </div>
            <div>
              <p className="text-xs font-bold text-text-light uppercase tracking-wider">Visualization Mode</p>
              <h3 className="text-2xl font-black text-text-dark mt-1">
                {showHeatmap ? 'Heatmap Density' : 'Strategic Markers'}
              </h3>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default ImpactMap;
