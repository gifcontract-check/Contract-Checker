// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  "projectId": "contractcheck-ue70m",
  "appId": "1:844121431639:web:30f83390bd0b6e53838d12",
  "storageBucket": "contractcheck-ue70m.firebasestorage.app",
  "apiKey": "AIzaSyCzzC6aCfUFDFZx3Ixss3R8NzTf2UXUi3k",
  "authDomain": "contractcheck-ue70m.firebaseapp.com",
  "measurementId": "G-FRKJCWKHVK",
  "messagingSenderId": "844121431639"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);

export { app, auth };
