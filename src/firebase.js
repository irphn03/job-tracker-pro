import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyDjrzZ64vmEek0yr3_5iFunVtN6PW5eiC0",
  authDomain: "job-tracker-pro-bbac4.firebaseapp.com",
  databaseURL: "https://job-tracker-pro-bbac4-default-rtdb.firebaseio.com",
  projectId: "job-tracker-pro-bbac4",
  storageBucket: "job-tracker-pro-bbac4.firebasestorage.app",
  messagingSenderId: "919838990710",
  appId: "1:919838990710:web:e3f32028e9ec43f1a1da57",
  measurementId: "G-WJ6216KCD2"
};

const app = initializeApp(firebaseConfig);
export const db = getDatabase(app);