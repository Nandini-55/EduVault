import api from './api';

export const fetchBookmarks = async () => {
  const { data } = await api.get('/bookmarks');
  return data.bookmarks;
};

export const addBookmark = async (resourceId) => {
  const { data } = await api.post(`/bookmarks/${resourceId}`);
  return data;
};

export const removeBookmark = async (resourceId) => {
  const { data } = await api.delete(`/bookmarks/${resourceId}`);
  return data;
};
