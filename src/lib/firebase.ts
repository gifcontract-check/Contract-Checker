import { initializeApp, getApps, getApp, FirebaseApp } from "firebase/app";
import { getAuth, Auth } from "firebase/auth";

const firebaseConfig = {
    apiKey: "AIzaSyCzzC6aCfUFDFZx3Ixss3R8NzTf2UXUi3k",
    authDomain: "contractcheck-ue70m.firebaseapp.com",
    projectId: "contractcheck-ue70m",
    storageBucket: "contractcheck-ue70m.firebasestorage.app",
    messagingSenderId: "844121431639",
    appId: "1:844121431639:web:30f83390bd0b6e53838d12",
    measurementId: "G-FRKJCWKHVK",
};

// Initialiser Firebase pour le SSR
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);

export { app, auth };
