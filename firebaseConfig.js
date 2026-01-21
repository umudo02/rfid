import { initializeApp } from 'firebase/app';
import { getDatabase } from 'firebase/database';

const firebaseConfig = {
  apiKey: "AIzaSyABHdC9Uc66pWBMnCQxJpJStcI3xU0XVE8",
  authDomain: "rfid-9d7b5.firebaseapp.com",
  databaseURL: "https://rfid-9d7b5-default-rtdb.firebaseio.com",
  projectId: "rfid-9d7b5",
  storageBucket: "rfid-9d7b5.firebasestorage.app",
  messagingSenderId: "174309973259",
  appId: "1:174309973259:web:25f5088a045eba8981960e",
  measurementId: "G-0E717KT85E"
};

let app;
let database;

try {
  app = initializeApp(firebaseConfig);
  database = getDatabase(app);
} catch (error) {
  console.error('Firebase initialization error:', error);
}

export { app, database };
