import api from './api';

export const fetchSubjects = async () => {
  const { data } = await api.get('/subjects');
  return data.subjects;
};

export const fetchSubjectById = async (id) => {
  const { data } = await api.get(`/subjects/${id}`);
  return data.subject;
};
