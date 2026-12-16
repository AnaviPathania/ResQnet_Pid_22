import { useEffect, useState } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';

// --- MEMBER 1 (Your Work - Public & Shared Components) ---
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import IntroSplash from './components/IntroSplash';
import LandingPage from './pages/public/LandingPage';
import About from './pages/public/About';
import Contact from './pages/public/Contact';
import Login from './pages/Login';
import NotFound from './pages/NotFound';
import Register from "./pages/Register.jsx";

// --- MEMBER 3 (Facility Dashboards & Sub-pages) ---
import HospitalDashboard from './pages/hospital/HospitalDashboard';
import BedInventory from './pages/hospital/BedInventory';
import HospitalRequests from './pages/hospital/Requests';

import AmbulanceDashboard from './pages/ambulance/AmbulanceDashboard';
import ActiveTrip from './pages/ambulance/ActiveTrip';
import Dispatch from './pages/ambulance/Dispatch';
import Fleet from './pages/ambulance/Fleet';
import AmbulanceHistory from './pages/ambulance/History';

import BloodBankDashboard from './pages/bloodbank/BloodBankDashboard';
import BloodInventory from './pages/bloodbank/BloodInventory';
import BloodRequests from './pages/bloodbank/BloodRequests';
import DonorRecall from './pages/bloodbank/DonorRecall';

import HospitalInventoryPage from "./pages/provider/HospitalInventoryPage";
import BloodInventoryPage from "./pages/provider/BloodInventoryPage";
import DonorRecallPage from "./pages/provider/DonorRecallPage";


import HospitalEmergencyRequestsPage from "./pages/provider/HospitalEmergencyRequestsPage";
import BloodBankEmergencyRequestsPage from "./pages/provider/BloodBankEmergencyRequestsPage";

// --- MEMBER 4 (Admin & Donor Modules) ---
import AdminLayout from './pages/admin/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import Analytics from './pages/admin/Analytics';
import ResourceMap from './pages/admin/ResourceMap';
import ShortagesAlerts from './pages/admin/ShortagesAlerts';

import DonorLayout from './pages/donor/DonorLayout';
import DonorDashboard from './pages/donor/DonorDashboard';
import DonorProfile from './pages/donor/DonorProfile';
import DonorImpact from './pages/donor/DonorImpact';
import DonationHistory from './pages/donor/DonationHistory';
import Eligibility from './pages/donor/Eligibility';
import DonorShortages from './pages/donor/Shortages';
import DonorNotifications from './pages/donor/Notifications';
import DonationDetail from './pages/donor/DonationDetail';

// --- Protected Route (guards /admin/*) ---
import ProtectedRoute from './components/ProtectedRoute';

// --- MEMBER 2 (Emergency Module) ---
// The emergency gate is the single entry point for the public emergency flow.
import EmergencyGate from './pages/emergency/EmergencyAccess';
import LocationSelection from './pages/emergency/LocationSelection';
import EmergencyDashboard from './pages/emergency/EmergencyDashboard';
import EmergencySOS from './pages/emergency/EmergencySOS';
import FindBed from './pages/emergency/FindBed';
import FindBlood from './pages/emergency/FindBlood';
import FindAmbulance from './pages/emergency/FindAmbulance';
import ResourceDetails from './pages/emergency/ResourceDetails';
import Matching from './pages/emergency/Matching';
import EmergencyChain from './pages/emergency/EmergencyChain';
import TrackRequest from './pages/emergency/TrackRequest';
import RequestHistory from './pages/emergency/RequestHistory';

function App() {
  // Shows once per browser session (see IntroSplash.jsx) — checked with a
  // lazy initializer so it never flashes on screen before disappearing.
  const location = useLocation();
  const [showIntro, setShowIntro] = useState(
    () => !window.sessionStorage.getItem('resqnet-intro-seen')
  );

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  if (showIntro) {
    return <IntroSplash onDone={() => setShowIntro(false)} />;
  }

  const isEmergencyRoute = location.pathname.startsWith('/emergency');

  return (
    <>
      {!isEmergencyRoute && <Navbar />}
      <main style={{ minHeight: '80vh' }}>
        {/* Route changes start at the top; page transitions are intentionally kept still. */}
        <div key={location.pathname} className="page-transition">
        <Routes>
          {/* Member 1 Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/emergency-access" element={<EmergencyGate />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Member 3 Routes */}
          
{/* Hospital routes — provider accounts only */}

{/* Hospital routes */}
<Route
  path="/hospital"
  element={
    <ProtectedRoute
      allowedRoles={["provider"]}
      allowedProviderTypes={["hospital"]}
    >
      <HospitalDashboard />
    </ProtectedRoute>
  }
/>

<Route
  path="/hospital/beds"
  element={
    <ProtectedRoute allowedRoles={["provider"]} providerType="hospital">
      <HospitalInventoryPage />
    </ProtectedRoute>
  }
/>

<Route
  path="/hospital/emergency-requests"
  element={
    <ProtectedRoute allowedRoles={["provider"]} providerType="hospital">
      <HospitalEmergencyRequestsPage />
    </ProtectedRoute>
  }
/>

<Route path="/hospital/requests" element={
  <ProtectedRoute allowedRoles={["provider"]} allowedProviderTypes={["hospital"]}>
    <HospitalRequests />
  </ProtectedRoute>
} />

{/* Ambulance routes */}
<Route path="/ambulance" element={
  <ProtectedRoute allowedRoles={["provider"]} allowedProviderTypes={["ambulance_service"]}>
    <AmbulanceDashboard />
  </ProtectedRoute>
} />

<Route path="/ambulance/active-trip" element={
  <ProtectedRoute allowedRoles={["provider"]} allowedProviderTypes={["ambulance_service"]}>
    <ActiveTrip />
  </ProtectedRoute>
} />

<Route path="/ambulance/dispatch" element={
  <ProtectedRoute allowedRoles={["provider"]} allowedProviderTypes={["ambulance_service"]}>
    <Dispatch />
  </ProtectedRoute>
} />

<Route path="/ambulance/fleet" element={
  <ProtectedRoute allowedRoles={["provider"]} allowedProviderTypes={["ambulance_service"]}>
    <Fleet />
  </ProtectedRoute>
} />

<Route path="/ambulance/history" element={
  <ProtectedRoute allowedRoles={["provider"]} allowedProviderTypes={["ambulance_service"]}>
    <AmbulanceHistory />
  </ProtectedRoute>
} />

{/* Blood bank routes */}
<Route path="/bloodbank" element={
  <ProtectedRoute allowedRoles={["provider"]} allowedProviderTypes={["blood_bank"]}>
    <BloodBankDashboard />
  </ProtectedRoute>
} />

<Route
  path="/bloodbank/inventory"
  element={
    <ProtectedRoute allowedRoles={["provider"]} providerType="blood_bank">
      <BloodInventoryPage />
    </ProtectedRoute>
  }
/>

<Route
  path="/bloodbank/emergency-requests"
  element={
    <ProtectedRoute allowedRoles={["provider"]} providerType="blood_bank">
      <BloodBankEmergencyRequestsPage />
    </ProtectedRoute>
  }
/>

<Route path="/bloodbank/requests" element={
  <ProtectedRoute allowedRoles={["provider"]} allowedProviderTypes={["blood_bank"]}>
    <BloodRequests />
  </ProtectedRoute>
} />

<Route
  path="/bloodbank/donor-recall"
  element={
    <ProtectedRoute allowedRoles={["provider"]} providerType="blood_bank">
      <DonorRecallPage />
    </ProtectedRoute>
  }
/>


          {/* Member 4 Admin Routes (nested under AdminLayout, protected) */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
              <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<AdminDashboard />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="map" element={<ResourceMap />} />
            <Route path="alerts" element={<ShortagesAlerts />} />
          </Route>

          {/* Member 4 Donor Routes (nested under DonorLayout) */}
          <Route path="/donor" element={<DonorLayout />}>
            <Route index element={<DonorDashboard />} />
            <Route path="profile" element={<DonorProfile />} />
            <Route path="impact" element={<DonorImpact />} />
            <Route path="history" element={<DonationHistory />} />
            <Route path="history/:id" element={<DonationDetail />} />
            <Route path="eligibility" element={<Eligibility />} />
            <Route path="shortages" element={<DonorShortages />} />
            <Route path="notifications" element={<DonorNotifications />} />
          </Route>

                    {/* Member 2 Routes — Emergency module */}
          <Route path="/emergency" element={<EmergencyGate />} />
          <Route path="/emergency/location" element={<LocationSelection />} />
          <Route path="/emergency/dashboard" element={<EmergencyDashboard />} />
          <Route path="/emergency/history" element={<RequestHistory />} />
          <Route path="/emergency/sos" element={<EmergencySOS />} />
          <Route path="/emergency/bed" element={<FindBed />} />
          <Route path="/emergency/blood" element={<FindBlood />} />
          <Route path="/emergency/ambulance" element={<FindAmbulance />} />
          <Route path="/emergency/resource/:id" element={<ResourceDetails />} />
          <Route path="/emergency/matching" element={<Matching />} />
          <Route path="/emergency/chain" element={<EmergencyChain />} />
          <Route path="/emergency/track" element={<TrackRequest />} />
          

          {/* Fallback Route */}
          <Route path="*" element={<NotFound />} />
        </Routes>
        </div>
      </main>
      {!isEmergencyRoute && <Footer />}
    </>
  );
}

export default App;