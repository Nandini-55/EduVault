import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { fetchCurrentUser, loginUser, logoutUser, registerUser } from '../services/authService';
import { addBookmark, fetchBookmarks, removeBookmark } from '../services/bookmarkService';
import { extractErrorMessage, setStoredToken } from '../services/api';

const AuthContext = createContext(null);

const RECENTLY_VIEWED_KEY = 'eduvault_recently_viewed';

const readRecentlyViewed = () => {
  try {
    const raw = localStorage.getItem(RECENTLY_VIEWED_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [bookmarks, setBookmarks] = useState([]);
  const [recentlyViewed, setRecentlyViewed] = useState(readRecentlyViewed);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ id: Date.now(), message, type });
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 3600);
    return () => clearTimeout(timer);
  }, [toast]);

  const loadBookmarks = useCallback(async () => {
    try {
      const list = await fetchBookmarks();
      setBookmarks(list);
    } catch {
      setBookmarks([]);
    }
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const data = await fetchCurrentUser();
      setUser(data.user);
      await loadBookmarks();
    } catch {
      setStoredToken(null);
      setUser(null);
      setBookmarks([]);
    } finally {
      setAuthLoading(false);
    }
  }, [loadBookmarks]);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = useCallback(
    async (credentials) => {
      const data = await loginUser(credentials);
      if (data.token) setStoredToken(data.token);
      setUser(data.user);
      await loadBookmarks();
      showToast(data.message || 'Welcome back to EduVault!');
      return data.user;
    },
    [loadBookmarks, showToast]
  );

  const register = useCallback(
    async (payload) => {
      const data = await registerUser(payload);
      if (data.token) setStoredToken(data.token);
      setUser(data.user);
      setBookmarks([]);
      showToast(data.message || 'Account created successfully!');
      return data.user;
    },
    [showToast]
  );

  const logout = useCallback(async () => {
    try {
      await logoutUser();
    } finally {
      setStoredToken(null);
      setUser(null);
      setBookmarks([]);
      showToast('You have been logged out.', 'info');
    }
  }, [showToast]);

  const bookmarkedIds = useMemo(
    () => new Set(bookmarks.map((b) => String(b.resource?._id || b.resource))),
    [bookmarks]
  );

  const toggleBookmark = useCallback(
    async (resource) => {
      if (!user) {
        showToast('Please log in to bookmark learning resources.', 'info');
        return false;
      }
      const resourceId = String(resource._id || resource);
      const isSaved = bookmarkedIds.has(resourceId);

      try {
        if (isSaved) {
          await removeBookmark(resourceId);
          setBookmarks((prev) =>
            prev.filter((b) => String(b.resource?._id || b.resource) !== resourceId)
          );
          showToast('Removed from saved resources.', 'info');
        } else {
          await addBookmark(resourceId);
          await loadBookmarks();
          showToast('Saved to your bookmarks!');
        }
        return true;
      } catch (err) {
        showToast(extractErrorMessage(err), 'error');
        return false;
      }
    },
    [user, bookmarkedIds, loadBookmarks, showToast]
  );

  const trackRecentlyViewed = useCallback((resource) => {
    if (!resource?._id) return;
    setRecentlyViewed((prev) => {
      const filtered = prev.filter((item) => item._id !== resource._id);
      const snapshot = {
        _id: resource._id,
        title: resource.title,
        topic: resource.topic,
        resourceType: resource.resourceType,
        subject: resource.subject,
        viewedAt: new Date().toISOString(),
      };
      const next = [snapshot, ...filtered].slice(0, 6);
      try {
        localStorage.setItem(RECENTLY_VIEWED_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota issues
      }
      return next;
    });
  }, []);

  const value = {
    user,
    authLoading,
    bookmarks,
    bookmarkedIds,
    recentlyViewed,
    toast,
    dismissToast: () => setToast(null),
    showToast,
    login,
    register,
    logout,
    refreshUser,
    toggleBookmark,
    trackRecentlyViewed,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
};
