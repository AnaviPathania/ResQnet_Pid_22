
import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "../context/AuthContext";

const API_URL = "http://localhost:5000/api";

function getStoredFacilityId(providerType) {
  try {
    return localStorage.getItem(
      `resqnet_selected_${providerType}_provider_id`
    );
  } catch {
    return null;
  }
}

function getAvailableQuantity(item) {
  return Number(item?.available_quantity ?? item?.availableQuantity ?? 0);
}

export default function useProviderFacilities(providerType) {
  const { user, loading: authLoading } = useAuth();

  const [facilities, setFacilities] = useState([]);
  const [selectedProviderId, setSelectedProviderId] = useState(
    () => getStoredFacilityId(providerType)
  );
  const [inventory, setInventory] = useState([]);

  const [facilitiesLoading, setFacilitiesLoading] = useState(true);
  const [inventoryLoading, setInventoryLoading] = useState(false);
  const [error, setError] = useState("");

  const token = localStorage.getItem("resqnet_token");

  const selectedFacility = useMemo(
    () =>
      facilities.find(
        (facility) =>
          String(facility.provider_id) === String(selectedProviderId)
      ) || null,
    [facilities, selectedProviderId]
  );

  const refreshFacilities = useCallback(async () => {
    if (authLoading) return;

    if (!token || !user) {
      setFacilities([]);
      setInventory([]);
      setError("Please log in to access your provider portal.");
      setFacilitiesLoading(false);
      return;
    }

    setFacilitiesLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/providers/mine`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (!response.ok || result.success === false) {
        throw new Error(result.message || "Unable to load assigned facilities.");
      }

      const assignedFacilities = Array.isArray(result.providers)
        ? result.providers.filter(
            (facility) => facility.provider_type === providerType
          )
        : [];

      setFacilities(assignedFacilities);

      const storedId = getStoredFacilityId(providerType);
      const storedFacilityExists = assignedFacilities.some(
        (facility) => String(facility.provider_id) === String(storedId)
      );

      const nextId = storedFacilityExists
        ? String(storedId)
        : assignedFacilities.length
          ? String(assignedFacilities[0].provider_id)
          : "";

      setSelectedProviderId(nextId);

      if (nextId) {
        localStorage.setItem(
          `resqnet_selected_${providerType}_provider_id`,
          nextId
        );
      } else {
        localStorage.removeItem(
          `resqnet_selected_${providerType}_provider_id`
        );
      }
    } catch (err) {
      setFacilities([]);
      setInventory([]);
      setError(err.message || "Something went wrong while loading facilities.");
    } finally {
      setFacilitiesLoading(false);
    }
  }, [authLoading, token, user, providerType]);

  useEffect(() => {
    refreshFacilities();
  }, [refreshFacilities]);

  const selectFacility = useCallback(
    (providerId) => {
      const exists = facilities.some(
        (facility) => String(facility.provider_id) === String(providerId)
      );

      if (!exists) return;

      const nextId = String(providerId);
      setSelectedProviderId(nextId);

      localStorage.setItem(
        `resqnet_selected_${providerType}_provider_id`,
        nextId
      );
    },
    [facilities, providerType]
  );

  const refreshInventory = useCallback(async () => {
    if (!selectedProviderId || !token) {
      setInventory([]);
      return;
    }

    setInventoryLoading(true);
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/providers/mine/${selectedProviderId}/inventory`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok || result.success === false) {
        throw new Error(result.message || "Unable to load facility inventory.");
      }

      setInventory(Array.isArray(result.inventory) ? result.inventory : []);
    } catch (err) {
      setInventory([]);
      setError(err.message || "Something went wrong while loading inventory.");
    } finally {
      setInventoryLoading(false);
    }
  }, [selectedProviderId, token]);

  useEffect(() => {
    refreshInventory();
  }, [refreshInventory]);

  const totalAvailable = useMemo(
    () => inventory.reduce(
      (total, item) => total + getAvailableQuantity(item),
      0
    ),
    [inventory]
  );

  return {
    facilities,
    selectedFacility,
    selectedProviderId,
    selectFacility,
    inventory,
    totalAvailable,
    facilitiesLoading,
    inventoryLoading,
    loading: authLoading || facilitiesLoading || inventoryLoading,
    error,
    refreshFacilities,
    refreshInventory,
  };
}
