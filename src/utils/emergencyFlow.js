import { hospitalsData } from '../data/hospitals.js';
import { bloodBanksData } from '../data/bloodBanks.js';
import { ambulancesData } from '../data/ambulances.js';

export const ACTIVE_REQUEST_KEY = 'resqnet-active-request';
export const REQUEST_HISTORY_KEY = 'resqnet-request-history';

export function getEmergencyLocation() {
  try {
    const location = JSON.parse(localStorage.getItem('emergencyLocation') || 'null');
    return location && typeof location === 'object' ? location : null;
  } catch {
    return null;
  }
}

const areaOrder = ['Model Town', 'Civil Lines', 'Guru Nanak Nagar'];

function getAreaRank(area) {
  const index = areaOrder.indexOf(area);
  return index === -1 ? areaOrder.length : index;
}

function getAreaDistance(resource, selectedArea) {
  if (resource.area === selectedArea) return Number(resource.distance || 1);
  const difference = Math.abs(getAreaRank(resource.area) - getAreaRank(selectedArea));
  return Number(resource.distance || 1) + difference * 2.5;
}

function scoreResource({ distance, available, freshness = 1 }) {
  const proximity = Math.max(0, 1 - distance / 15);
  return Math.round((proximity * 45 + (available ? 40 : 0) + freshness * 15));
}

function findHospital(request) {
  if (request.location.city !== 'Ludhiana') return { status: 'Unavailable', message: 'Resources for this city are not available yet. Please choose Ludhiana.' };
  const candidates = hospitalsData
    .map((hospital) => {
      const bedCount = request.bedType === 'General'
        ? hospital.generalBeds
        : request.bedType === 'Ventilator'
          ? hospital.ventilators
          : hospital.icuBeds;
      return { ...hospital, availableBeds: bedCount, matchDistance: getAreaDistance(hospital, request.location.area) };
    })
    .filter((hospital) => hospital.availableBeds > 0)
    .sort((a, b) => a.matchDistance - b.matchDistance);

  const selected = candidates.find((item) => item.id === request.preferredHospitalId) || candidates[0];
  if (!selected) return { status: 'Unavailable', message: `No ${request.bedType} bed is currently available.` };

  const expanded = selected.area !== request.location.area;
  return {
    status: expanded ? 'Alternative found' : 'Matched',
    name: selected.name,
    area: selected.area,
    distance: selected.matchDistance.toFixed(1),
    availableBeds: selected.availableBeds,
    matchScore: scoreResource({ distance: selected.matchDistance, available: true, freshness: Math.max(0, 1 - (selected.updatedMinutesAgo || 60) / 60) }),
    reason: `${request.bedType} availability${expanded ? ` in ${selected.area} after expanding the search` : ' in your selected area'}, with the closest available option in the sample data. Record updated ${selected.updatedMinutesAgo} minutes ago.`,
    expanded,
  };
}

function findBloodBank(request) {
  if (request.location.city !== 'Ludhiana') return { status: 'Unavailable', message: 'Resources for this city are not available yet. Please choose Ludhiana.' };
  const candidates = bloodBanksData
    .map((bank) => ({ ...bank, units: Number(bank.bloodStock?.[request.bloodGroup] || 0), matchDistance: getAreaDistance(bank, request.location.area) }))
    .filter((bank) => bank.units >= request.units)
    .sort((a, b) => a.matchDistance - b.matchDistance);

  const selected = candidates.find((item) => item.id === request.preferredBloodBankId) || candidates[0];
  if (!selected) return { status: 'Unavailable', message: `No blood bank currently has ${request.units} units of ${request.bloodGroup}.` };

  const expanded = selected.area !== request.location.area;
  return {
    status: expanded ? 'Alternative found' : 'Matched',
    name: selected.name,
    area: selected.area,
    distance: selected.matchDistance.toFixed(1),
    units: selected.units,
    matchScore: scoreResource({ distance: selected.matchDistance, available: true, freshness: Math.max(0, 1 - (selected.updatedMinutesAgo || 60) / 60) }),
    reason: `${selected.units} units of ${request.bloodGroup} in stock${expanded ? ` in ${selected.area} after area expansion` : ' in your selected area'}. Record updated ${selected.updatedMinutesAgo} minutes ago.`,
    expanded,
  };
}

function findAmbulance(request) {
  if (request.location.city !== 'Ludhiana') return { status: 'Unavailable', message: 'Resources for this city are not available yet. Please choose Ludhiana.' };
  const candidates = ambulancesData
    .filter((ambulance) => ambulance.status === 'Available')
    .map((ambulance) => ({ ...ambulance, matchDistance: getAreaDistance(ambulance, request.location.area) }))
    .sort((a, b) => a.matchDistance - b.matchDistance);

  const selected = candidates.find((item) => item.id === request.preferredAmbulanceId) || candidates[0];
  if (!selected) return { status: 'Unavailable', message: 'No ambulance is currently available.' };

  const expanded = selected.area !== request.location.area;
  const eta = Math.max(4, Math.round(selected.matchDistance * 3));
  return {
    status: expanded ? 'Alternative found' : 'Matched',
    name: selected.vehicleNumber,
    driver: selected.driver,
    area: selected.area,
    distance: selected.matchDistance.toFixed(1),
    eta: `${eta} min`,
    matchScore: scoreResource({ distance: selected.matchDistance, available: true, freshness: Math.max(0, 1 - (selected.updatedMinutesAgo || 60) / 60) }),
    reason: `Available vehicle${expanded ? ` in ${selected.area} after area expansion` : ' in your selected area'}; record updated ${selected.updatedMinutesAgo} minutes ago.`,
    expanded,
  };
}

export function createEmergencyRequest(input) {
  const location = input.location || {};
  const request = {
    id: `RQ-${Date.now().toString().slice(-8)}-${Math.floor(Math.random() * 900 + 100)}`,
    createdAt: new Date().toISOString(),
    emergencyType: input.emergencyType,
    message: input.message || '',
    location,
    resources: input.resources,
    bedType: input.bedType,
    bloodGroup: input.bloodGroup,
    units: Number(input.units || 1),
    preferredHospitalId: input.preferredHospitalId,
    preferredBloodBankId: input.preferredBloodBankId,
    preferredAmbulanceId: input.preferredAmbulanceId,
    matches: {},
  };

  if (request.resources.hospital) request.matches.hospital = findHospital(request);
  if (request.resources.blood) request.matches.blood = findBloodBank(request);
  if (request.resources.ambulance) request.matches.ambulance = findAmbulance(request);

  const selectedMatches = Object.values(request.matches);
  const successful = selectedMatches.filter((match) => match.status !== 'Unavailable').length;
  request.status = successful === selectedMatches.length ? 'Resources matched' : successful > 0 ? 'Partially matched' : 'No resources matched';
  request.timeline = [
    { title: 'Request created', description: 'Your emergency details were recorded.', done: true },
    { title: 'Resource matching', description: `${successful} of ${selectedMatches.length} requested resource types matched.`, done: true },
    { title: 'Facility confirmation', description: 'Awaiting confirmation from the relevant service dashboards.', done: false },
    { title: 'Request completed', description: 'This status is updated once the request is completed.', done: false },
  ];

  localStorage.setItem(ACTIVE_REQUEST_KEY, JSON.stringify(request));
  let history = [];
  try { const saved = JSON.parse(localStorage.getItem(REQUEST_HISTORY_KEY) || '[]'); history = Array.isArray(saved) ? saved : []; } catch { /* start a fresh history if stored data is invalid */ }
  localStorage.setItem(REQUEST_HISTORY_KEY, JSON.stringify([request, ...history].slice(0, 20)));
  return request;
}

export function getActiveEmergencyRequest() {
  try {
    return JSON.parse(localStorage.getItem(ACTIVE_REQUEST_KEY) || 'null');
  } catch {
    return null;
  }
}

export function updateEmergencyRequest(updates) {
  const current = getActiveEmergencyRequest();
  if (!current) return null;
  const updated = { ...current, ...updates };
  localStorage.setItem(ACTIVE_REQUEST_KEY, JSON.stringify(updated));
  const history = JSON.parse(localStorage.getItem(REQUEST_HISTORY_KEY) || '[]');
  localStorage.setItem(REQUEST_HISTORY_KEY, JSON.stringify(history.map((item) => item.id === updated.id ? updated : item)));
  return updated;
}
