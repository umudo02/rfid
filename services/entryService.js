import { database } from '../firebaseConfig';
import { ref, push, onValue, get } from 'firebase/database';

export const recordEntry = async (rfidTag = 'Unknown', userName = 'Unknown') => {
  try {
    const now = new Date();
    const entryData = {
      day: now.getDate(),
      month: now.getMonth() + 1,
      year: now.getFullYear(),
      hour: now.getHours(),
      minute: now.getMinutes(),
      second: now.getSeconds(),
      timestamp: now.getTime(),
      date: `${now.getDate().toString().padStart(2, '0')}/${(now.getMonth() + 1)
        .toString()
        .padStart(2, '0')}/${now.getFullYear()}`,
      time: `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes()
        .toString()
        .padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`,
      rfidTag,
      userName,
    };

    const entriesRef = ref(database, 'entries');
    const newEntryRef = await push(entriesRef, entryData);
    return { id: newEntryRef.key, ...entryData };
  } catch (error) {
    console.error('Error recording entry:', error);
    throw error;
  }
};

export const getAllEntries = async () => {
  try {
    const entriesRef = ref(database, 'entries');
    const snapshot = await get(entriesRef);
    if (snapshot.exists()) {
      const entries = [];
      snapshot.forEach((childSnapshot) => {
        entries.push({
          id: childSnapshot.key,
          ...childSnapshot.val(),
        });
      });
      return entries.sort((a, b) => b.timestamp - a.timestamp);
    }
    return [];
  } catch (error) {
    console.error('Error fetching entries:', error);
    throw error;
  }
};

export const listenToNewEntries = (callback) => {
  try {
    const entriesRef = ref(database, 'entries');
    return onValue(entriesRef, (snapshot) => {
      if (snapshot.exists()) {
        const entries = [];
        snapshot.forEach((childSnapshot) => {
          entries.push({
            id: childSnapshot.key,
            ...childSnapshot.val(),
          });
        });
        callback(entries.sort((a, b) => b.timestamp - a.timestamp));
      } else {
        callback([]);
      }
    });
  } catch (error) {
    console.error('Error listening to entries:', error);
    throw error;
  }
};

export const getLatestEntry = async () => {
  try {
    const entries = await getAllEntries();
    return entries.length > 0 ? entries[0] : null;
  } catch (error) {
    console.error('Error fetching latest entry:', error);
    throw error;
  }
};

export const getTodayEntries = async () => {
  try {
    const allEntries = await getAllEntries();
    const today = new Date();
    const todayDateStr = `${today.getDate().toString().padStart(2, '0')}/${(today.getMonth() + 1)
      .toString()
      .padStart(2, '0')}/${today.getFullYear()}`;

    return allEntries.filter((entry) => entry.date === todayDateStr);
  } catch (error) {
    console.error('Error fetching today entries:', error);
    throw error;
  }
};
