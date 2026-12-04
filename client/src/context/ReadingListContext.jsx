import { createContext, useContext, useReducer, useEffect, useCallback } from 'react';

const ReadingListContext = createContext(null);

const GUEST_STORAGE_KEY = 'readingList';

function getStorageKey() {
  try {
    const rawUser = localStorage.getItem('user');
    if (rawUser) {
      const user = JSON.parse(rawUser);
      if (user?.id) return `readingList_user_${user.id}`;
    }
  } catch {
    // Fallback to guest storage key
  }
  return GUEST_STORAGE_KEY;
}

function loadInitialList() {
  try {
    const saved = localStorage.getItem(getStorageKey()) || localStorage.getItem(GUEST_STORAGE_KEY);
    const parsed = saved ? JSON.parse(saved) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function readingListReducer(state, action) {
  switch (action.type) {
    case 'ADD_BOOK': {
      const exists = state.some((item) => item.id === action.payload.id);
      if (exists) return state;
      return [...state, action.payload];
    }
    case 'REMOVE_BOOK':
      return state.filter((item) => item.id !== action.payload);
    case 'CLEAR_LIST':
      return [];
    case 'MERGE_GUEST_LIST': {
      const incoming = Array.isArray(action.payload) ? action.payload : [];
      const merged = [...state];
      for (const book of incoming) {
        if (!merged.some((item) => item.id === book.id)) {
          merged.push(book);
        }
      }
      return merged;
    }
    default:
      return state;
  }
}

export function ReadingListProvider({ children }) {
  const [items, dispatch] = useReducer(readingListReducer, [], loadInitialList);

  useEffect(() => {
    try {
      localStorage.setItem(getStorageKey(), JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items]);

  const addBook = useCallback((book) => {
    dispatch({ type: 'ADD_BOOK', payload: book });
  }, []);

  const removeBook = useCallback((bookId) => {
    dispatch({ type: 'REMOVE_BOOK', payload: bookId });
  }, []);

  const clearList = useCallback(() => {
    dispatch({ type: 'CLEAR_LIST' });
  }, []);

  // Stretch: merge guest localStorage reading list into user's list on login
  const mergeGuestList = useCallback((userId) => {
    try {
      const guestRaw = localStorage.getItem(GUEST_STORAGE_KEY);
      const guestItems = guestRaw ? JSON.parse(guestRaw) : [];
      const userKey = userId ? `readingList_user_${userId}` : GUEST_STORAGE_KEY;
      const userRaw = userId ? localStorage.getItem(userKey) : null;
      const userItems = userRaw ? JSON.parse(userRaw) : [];

      const combined = [...userItems];
      for (const book of guestItems) {
        if (!combined.some((item) => item.id === book.id)) {
          combined.push(book);
        }
      }

      if (userId) {
        localStorage.setItem(userKey, JSON.stringify(combined));
        localStorage.removeItem(GUEST_STORAGE_KEY);
      }

      dispatch({ type: 'MERGE_GUEST_LIST', payload: combined });
    } catch {
      // Keep current state if localStorage parsing fails
    }
  }, []);

  return (
    <ReadingListContext.Provider
      value={{ items, dispatch, addBook, removeBook, clearList, mergeGuestList }}
    >
      {children}
    </ReadingListContext.Provider>
  );
}

export function useReadingList() {
  const context = useContext(ReadingListContext);
  if (!context) {
    throw new Error('useReadingList must be used within a ReadingListProvider');
  }
  return context;
}