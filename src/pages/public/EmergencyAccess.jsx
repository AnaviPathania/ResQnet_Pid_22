import { Navigate } from 'react-router-dom';

// Keep the legacy URL safe: all public SOS entry points use the same workflow.
function EmergencyAccess() {
  return <Navigate to="/emergency/location" replace />;
}

export default EmergencyAccess;
