import { provider } from '../services/dataProvider.js';

// Framework-neutral data hooks: pages can subscribe now and swap this adapter for React Query/SWR later.
export function useCollection(collection, params = {}) {
  return provider.list(collection, params);
}
export function useRecord(collection, id) {
  return id ? provider.get(collection, id) : Promise.resolve(null);
}
export const useMaintenanceRequests = (params) => useCollection('requests', params);
export const useProperties = (params) => useCollection('properties', params);
export const useUnits = (params) => useCollection('units', params);
export const useTenants = (params) => useCollection('tenants', params);
export const useTechnicians = (params) => useCollection('technicians', params);
export const useNotifications = (params) => useCollection('notifications', params);
export const usePreventiveMaintenance = (params) => useCollection('preventive', params);
export const useAnalytics = () => useMaintenanceRequests();
export const useAuditLog = () => useCollection('activity');
export const useFeedback = () => useMaintenanceRequests({ status: 'Resolved' });
export const useCreateMaintenanceRequest = (payload) => provider.create('requests', payload);
export const useUpdateMaintenanceRequest = (id, patch) => provider.update('requests', id, patch);
export const useDeleteMaintenanceRequest = (id) => provider.remove('requests', id);
export const useAssignTechnician = (id, technicianId) => provider.update('requests', id, { technicianId });
export const useUpdateRequestStatus = (id, status) => provider.update('requests', id, { status });
