import { useEffect, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';

interface UseRealtimeOptions {
  queryKeys?: string[];
  interval?: number;
}

export function useRealtime({ queryKeys = [], interval = 30000 }: UseRealtimeOptions = {}) {
  const queryClient = useQueryClient();
  const intervalRef = useRef<NodeJS.Timeout>();

  useEffect(() => {
    // Set up polling for real-time updates
    intervalRef.current = setInterval(() => {
      if (queryKeys.length > 0) {
        queryKeys.forEach(key => {
          queryClient.invalidateQueries({ queryKey: [key] });
        });
      } else {
        // Invalidate common surgical system queries
        queryClient.invalidateQueries({ queryKey: ['/api/dashboard/metrics'] });
        queryClient.invalidateQueries({ queryKey: ['/api/operating-rooms'] });
        queryClient.invalidateQueries({ queryKey: ['/api/surgical-cases'] });
        queryClient.invalidateQueries({ queryKey: ['/api/audit-trail'] });
      }
    }, interval);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [queryClient, queryKeys, interval]);

  // In a real implementation with Supabase, this would set up WebSocket connections
  // for real-time subscriptions to database changes
  useEffect(() => {
    // Mock WebSocket connection setup
    const mockWebSocket = {
      connect: () => {
        console.log('Mock WebSocket connected for real-time updates');
      },
      disconnect: () => {
        console.log('Mock WebSocket disconnected');
      }
    };

    mockWebSocket.connect();

    return () => {
      mockWebSocket.disconnect();
    };
  }, []);

  return {
    // Return utility functions for manual refresh
    refreshMetrics: () => queryClient.invalidateQueries({ queryKey: ['/api/dashboard/metrics'] }),
    refreshRooms: () => queryClient.invalidateQueries({ queryKey: ['/api/operating-rooms'] }),
    refreshCases: () => queryClient.invalidateQueries({ queryKey: ['/api/surgical-cases'] }),
    refreshAll: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard/metrics'] });
      queryClient.invalidateQueries({ queryKey: ['/api/operating-rooms'] });
      queryClient.invalidateQueries({ queryKey: ['/api/surgical-cases'] });
      queryClient.invalidateQueries({ queryKey: ['/api/audit-trail'] });
    }
  };
}

// Hook for OR-specific real-time updates
export function useORRealtime() {
  return useRealtime({
    queryKeys: ['/api/operating-rooms', '/api/surgical-cases'],
    interval: 15000 // More frequent updates for OR status
  });
}

// Hook for dashboard real-time updates
export function useDashboardRealtime() {
  return useRealtime({
    queryKeys: ['/api/dashboard/metrics', '/api/operating-rooms', '/api/surgical-cases', '/api/audit-trail'],
    interval: 30000
  });
}
