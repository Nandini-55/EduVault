import api from './api';

export const fetchAdminDashboard = async () => {
  const { data } = await api.get('/admin/dashboard');
  return data;
};

export const fetchAdminResources = async (params = {}) => {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== '' && v !== null && v !== undefined)
  );
  const { data } = await api.get('/admin/resources', { params: cleanParams });
  return data.resources;
};

export const fetchAdminSubmissions = async (params = {}) => {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== '' && v !== null && v !== undefined)
  );
  const { data } = await api.get('/admin/submissions', { params: cleanParams });
  return data;
};

export const approveAdminSubmission = async (id) => {
  const { data } = await api.patch(`/admin/submissions/${id}/approve`);
  return data;
};

export const rejectAdminSubmission = async (id, rejectionReason) => {
  const { data } = await api.patch(`/admin/submissions/${id}/reject`, { rejectionReason });
  return data;
};

export const fetchAdminUsers = async (q = '') => {
  const { data } = await api.get('/admin/users', { params: q ? { q } : {} });
  return data.users;
};

export const toggleAdminUserStatus = async (userId) => {
  const { data } = await api.patch(`/admin/users/${userId}/toggle-status`);
  return data;
};

export const uploadAdminResource = async (formData, onProgress) => {
  const { data } = await api.post('/resources', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: (evt) => {
      if (evt.total && onProgress) {
        onProgress(Math.round((evt.loaded * 100) / evt.total));
      }
    },
  });
  return data;
};

export const updateAdminResource = async (id, payload) => {
  const isFormData = payload instanceof FormData;
  const { data } = await api.put(`/resources/${id}`, payload, {
    headers: isFormData ? { 'Content-Type': 'multipart/form-data' } : undefined,
  });
  return data;
};

export const deleteAdminResource = async (id) => {
  const { data } = await api.delete(`/resources/${id}`);
  return data;
};

export const createAdminSubject = async (payload) => {
  const { data } = await api.post('/admin/subjects', payload);
  return data;
};

export const updateAdminSubject = async (id, payload) => {
  const { data } = await api.put(`/admin/subjects/${id}`, payload);
  return data;
};

export const deleteAdminSubject = async (id) => {
  const { data } = await api.delete(`/admin/subjects/${id}`);
  return data;
};
