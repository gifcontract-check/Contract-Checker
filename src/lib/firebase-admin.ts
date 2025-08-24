import * as admin from 'firebase-admin';

if (!admin.apps.length) {
  try {
    const serviceAccountString = process.env.FIREBASE_ADMIN_SDK_CONFIG;
    if (!serviceAccountString) {
      throw new Error('La variable d\'environnement FIREBASE_ADMIN_SDK_CONFIG n\'est pas définie.');
    }
    const serviceAccount = JSON.parse(serviceAccountString);
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
    });
  } catch (e: any) {
    console.error("Échec de l'initialisation du SDK Admin de Firebase.", e.message);
  }
}

export const adminAuth = admin.auth();
export const adminDb = admin.firestore();
export { admin };
