// lib/hooks/useMacAddress.ts
import { useState, useEffect } from 'react';

interface MacAddressData {
  ip: string;
  macAddress: string | null;
  timestamp: string;
}

export function useMacAddress() {
  const [macData, setMacData] = useState<MacAddressData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchMacAddress() {
      try {
        const response = await fetch('/api/get-mac-address');
        
        if (!response.ok) {
          throw new Error('Failed to fetch MAC address');
        }
        
        const data = await response.json();
        setMacData(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
        console.error('Error fetching MAC address:', err);
      } finally {
        setLoading(false);
      }
    }

    fetchMacAddress();
  }, []);

  return { macData, loading, error };
}