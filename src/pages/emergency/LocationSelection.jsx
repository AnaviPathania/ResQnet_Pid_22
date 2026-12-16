import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './LocationSelection.css';

function LocationSelection() {
  const navigate = useNavigate();
  const cityAreas = {
    Ludhiana: ['Model Town', 'Civil Lines', 'Guru Nanak Nagar', 'Sarabha Nagar', 'Dugri'],
    Chandigarh: ['Sector 17', 'Sector 22', 'Sector 35', 'Manimajra'],
    Mohali: ['Phase 3B2', 'Sector 67', 'Sector 68', 'Sector 70'],
    Patiala: ['Model Town', 'Urban Estate', 'Leela Bhawan', 'Tripuri'],
    Delhi: ['Connaught Place', 'Dwarka', 'Rohini', 'Saket'],
  };
  const [city, setCity] = useState('Ludhiana');
  const [area, setArea] = useState('');
  const [error, setError] = useState('');

  const handleContinue = () => {
    if (!city || !area) {
      setError('Please select both your city and area.');
      return;
    }
    localStorage.setItem('emergencyLocation', JSON.stringify({ city, area }));
    navigate('/emergency/dashboard');
  };

  return (
    <div className="location-page">
      <div className="location-card">
        <p className="small-heading">RESQNET • EMERGENCY MODE</p>
        <h1>Where do you need help?</h1>
        <p className="description">Select your city and area so we can find emergency resources near you.</p>
        <div className="form-section">
          <label htmlFor="location-city">City</label>
          <select id="location-city" value={city} onChange={(event) => { setCity(event.target.value); setArea(''); setError(''); }}>
            <option value="">Select your city</option>
            {Object.keys(cityAreas).map((name) => <option key={name} value={name}>{name}</option>)}
          </select>
          <label htmlFor="location-area">Area / locality</label>
          <select id="location-area" value={area} disabled={!city} onChange={(event) => { setArea(event.target.value); setError(''); }}>
            <option value="">Select your area</option>
            {(cityAreas[city] || []).map((name) => <option key={name} value={name}>{name}</option>)}
          </select>
        </div>
        {error && <p className="location-error" role="alert">{error}</p>}
        <button className="continue-button" onClick={handleContinue}>Continue to Emergency Dashboard →</button>
      </div>
    </div>
  );
}

export default LocationSelection;
