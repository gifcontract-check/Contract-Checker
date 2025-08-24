import { initializeApp, getApps, getApp, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";

// Configuration Firebase pour le côté client.
// Ces clés sont publiques et peuvent être exposées dans le navigateur.
const firebaseConfig = {
  apiKey: "AIzaSyCzzC6aCfUFDFZx3Ixss3R8NzTf2UXUi3k",
  authDomain: "contractcheck-ue70m.firebaseapp.com",
  projectId: "contractcheck-ue70m",
  storageBucket: "contractcheck-ue70m.firebasestorage.app",
  messagingSenderId: "844121431639",
  appId: "1:844121431639:web:30f83390bd0b6e53838d12",
  measurementId: "G-FRKJCWKHVK",
};

let app: FirebaseApp;
let auth: Auth;

// Cette fonction garantit que l'application Firebase n'est initialisée qu'une seule fois.
if (getApps().length) {
  app = getApp();
} else {
  app = initializeApp(firebaseConfig);
}

auth = getAuth(app);

export { app, auth };
