import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { IconSiren } from '../../components/Icons.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import {
  createEmergencyRequest,
  getEmergencyLocation,
  updateEmergencyRequest,
} from '../../utils/emergencyFlow.js';
import './EmergencySOS.css';

function EmergencySOS() {
  const [emergencyType, setEmergencyType] = useState('');
  const [message, setMessage] = useState('');
  const [resources, setResources] = useState({ hospital: true, blood: true, ambulance: true });
  const [bedType, setBedType] = useState('ICU');
  const [bloodGroup, setBloodGroup] = useState('O-');
  const [units, setUnits] = useState('2');
  const navigate = useNavigate();
  const showToast = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const toggleResource = (key) => setResources((current) => ({ ...current, [key]: !current[key] }));

  
const handleSOS = async () => {
  if (isSubmitting) return;

  if (!emergencyType) {
    showToast('Please select the type of emergency.', 'error');
    return;
  }

  if (!Object.values(resources).some(Boolean)) {
    showToast('Select at least one resource to coordinate.', 'error');
    return;
  }

  const location = getEmergencyLocation();

  if (!location?.city || !location?.area) {
    showToast('Please select your city and area first.', 'error');
    navigate('/emergency/location');
    return;
  }

  const bloodUnits = Number(units);

  if (resources.blood && (!Number.isInteger(bloodUnits) || bloodUnits < 1 || bloodUnits > 20)) {
    showToast('Enter a valid blood quantity between 1 and 20.', 'error');
    return;
  }

  const items = [];

  if (resources.ambulance) {
    items.push({
      resource_id: 1,
      requested_quantity: 1,
    });
  }

  if (resources.hospital) {
    const bedResourceIds = {
      ICU: 2,
      General: 3,
      Ventilator: 5,
    };

    items.push({
      resource_id: bedResourceIds[bedType],
      requested_quantity: 1,
    });
  }

  if (resources.blood) {
    items.push({
      resource_id: 4,
      requested_quantity: bloodUnits,
      blood_group: bloodGroup,
    });
  }

  setIsSubmitting(true);

  try {
    const response = await fetch('http://localhost:5000/api/emergency', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        emergency_type: emergencyType,
        description: message,
        location_text: `${location.area}, ${location.city}`,
        area: location.area,
        city: location.city,
        items,
      }),
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || 'Could not create emergency request.');
    }

    // Temporary compatibility with the existing matching page.
    const localRequest = createEmergencyRequest({
      emergencyType,
      message,
      location,
      resources,
      bedType,
      bloodGroup,
      units: resources.blood ? bloodUnits : 1,
    });

    updateEmergencyRequest({
      backendRequestId: result.request_id,
      publicRequestCode: result.public_request_code,
      databaseSaved: true,
    });

    showToast(
      `Request ${result.public_request_code} saved successfully.`,
      'success'
    );

    navigate('/emergency/matching');
  } catch (error) {
    console.error('Emergency submission error:', error);
    showToast(error.message || 'Unable to connect to the backend.', 'error');
  } finally {
    setIsSubmitting(false);
  }
};

  return (
    <div className="sos-page">
      <div className="siren-bar" aria-hidden="true"><span /><span /><span /><span /></div>
      <header className="sos-header">
        <div className="sos-logo">ResQ<span>Net</span></div>
        <span className="sos-mode-badge"><IconSiren className="sos-mode-icon" /> EMERGENCY MODE</span>
      </header>
      <main className="sos-content">
        <div className="sos-title">
          <p>COORDINATED RESPONSE</p>
          <h1>Emergency SOS</h1>
          <h2>Tell us what help is required.</h2>
          <p>Choose one or more resources. ResQNet will match them with available resources near you.</p>
        </div>
        <div className="sos-card">
          <label htmlFor="emergency-type">Type of emergency</label>
          <select id="emergency-type" value={emergencyType} onChange={(event) => setEmergencyType(event.target.value)}>
            <option value="">Select emergency type</option>
            <option value="Accident">Accident</option>
            <option value="Critical Illness">Critical Illness</option>
            <option value="Cardiac Emergency">Cardiac Emergency</option>
            <option value="Surgery">Surgery</option>
            <option value="Other">Other</option>
          </select>

          <fieldset className="sos-resource-fieldset">
            <legend>What resources are needed?</legend>
            <div className="sos-resource-options">
              <label className="sos-resource-option"><input type="checkbox" checked={resources.ambulance} onChange={() => toggleResource('ambulance')} /> <span>🚑 Ambulance</span></label>
              <label className="sos-resource-option"><input type="checkbox" checked={resources.hospital} onChange={() => toggleResource('hospital')} /> <span>🏥 Hospital bed</span></label>
              <label className="sos-resource-option"><input type="checkbox" checked={resources.blood} onChange={() => toggleResource('blood')} /> <span>🩸 Blood</span></label>
            </div>
          </fieldset>

          {resources.hospital && <div className="sos-extra-field">
            <label htmlFor="bed-type">Required bed type</label>
            <select id="bed-type" value={bedType} onChange={(event) => setBedType(event.target.value)}>
              <option>ICU</option><option>General</option><option>Ventilator</option>
            </select>
          </div>}

          {resources.blood && <div className="sos-blood-fields">
            <div><label htmlFor="blood-group">Blood group</label>
              <select id="blood-group" value={bloodGroup} onChange={(event) => setBloodGroup(event.target.value)}>
                {['A+','A-','B+','B-','AB+','AB-','O+','O-'].map((group) => <option key={group}>{group}</option>)}
              </select>
            </div>
            <div><label htmlFor="blood-units">Units required</label>
              <input id="blood-units" type="number" min="1" max="20" value={units} onChange={(event) => setUnits(event.target.value)} />
            </div>
          </div>}

          <label htmlFor="emergency-message">Additional information (optional)</label>
          <textarea id="emergency-message" placeholder="Add any useful information for this request..." value={message} onChange={(event) => setMessage(event.target.value)} />
          <div className="sos-warning">
            <strong>In a life-threatening emergency</strong>
            <p>Call 112 immediately.</p>
          </div>
          <button
  className="send-sos-button"
  onClick={handleSOS}
  disabled={isSubmitting}
>
  <IconSiren className="send-sos-button-icon" />
  {isSubmitting ? 'Creating Request...' : 'Create Emergency Request'}
</button>
        </div>
      </main>
    </div>
  );
}

export default EmergencySOS;
