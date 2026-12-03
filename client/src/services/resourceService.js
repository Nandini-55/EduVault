import api from './api';

export const fetchPublicStats = async () => {
  const { data } = await api.get('/resources/stats');
  return data.stats;
};

export const fetchFeaturedResources = async () => {
  const { data } = await api.get('/resources/featured');
  return data.resources;
};

export const fetchResources = async (params = {}) => {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== '' && v !== null && v !== undefined)
  );
  const { data } = await api.get('/resources', { params: cleanParams });
  return data;
};

export const fetchResourceById = async (id) => {
  const { data } = await api.get(`/resources/${id}`);
  return data;
};

export const fetchMySubmissions = async (status = '') => {
  const params = status && status !== 'all' ? { status } : {};
  const { data } = await api.get('/resources/my-submissions', { params });
  return data;
};

export const submitResource = async (formData, onProgress) => {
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

export const updateResourceSubmission = async (id, payload, onProgress) => {
  const isFormData = payload instanceof FormData;
  const { data } = await api.put(`/resources/${id}`, payload, {
    headers: isFormData ? { 'Content-Type': 'multipart/form-data' } : undefined,
    onUploadProgress: (evt) => {
      if (evt.total && onProgress) {
        onProgress(Math.round((evt.loaded * 100) / evt.total));
      }
    },
  });
  return data;
};

export const deleteResourceSubmission = async (id) => {
  const { data } = await api.delete(`/resources/${id}`);
  return data;
};
