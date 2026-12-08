import { getApp, getApps, initializeApp, type FirebaseApp } from "firebase/app";
import { connectAuthEmulator, getAuth, type Auth } from "firebase/auth";
import {
  connectFirestoreEmulator,
  getFirestore,
  type Firestore,
} from "firebase/firestore";
import {
  connectFunctionsEmulator,
  getFunctions,
  type Functions,
} from "firebase/functions";

export type DataProviderMode = "mock" | "firebase";

export function getDataProviderMode(): DataProviderMode {
  return import.meta.env.VITE_DATA_PROVIDER === "firebase"
    ? "firebase"
    : "mock";
}

export function isFirebaseProviderEnabled(): boolean {
  return getDataProviderMode() === "firebase";
}

export interface FirebaseServices {
  app: FirebaseApp;
  auth: Auth;
  db: Firestore;
  functions: Functions;
}

let cachedServices: FirebaseServices | null = null;
let emulatorsConnected = false;

export function getFirebaseServices(): FirebaseServices {
  if (cachedServices) {
    return cachedServices;
  }

  const useEmulators = import.meta.env.VITE_USE_FIREBASE_EMULATORS === "true";
  const projectId =
    import.meta.env.VITE_FIREBASE_PROJECT_ID?.trim() ||
    (useEmulators ? "demo-canond-games" : "");
  const apiKey =
    import.meta.env.VITE_FIREBASE_API_KEY?.trim() ||
    (useEmulators ? "demo-api-key" : "");

  if (!projectId || !apiKey) {
    throw new Error(
      "Configuración de Firebase incompleta. Define VITE_FIREBASE_API_KEY y VITE_FIREBASE_PROJECT_ID en tu archivo .env.",
    );
  }

  const app =
    getApps().length > 0
      ? getApp()
      : initializeApp({
          apiKey,
          authDomain:
            import.meta.env.VITE_FIREBASE_AUTH_DOMAIN?.trim() ||
            `${projectId}.firebaseapp.com`,
          projectId,
          storageBucket:
            import.meta.env.VITE_FIREBASE_STORAGE_BUCKET?.trim() || undefined,
          messagingSenderId:
            import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID?.trim() ||
            undefined,
          appId: import.meta.env.VITE_FIREBASE_APP_ID?.trim() || undefined,
        });

  const region =
    import.meta.env.VITE_FIREBASE_FUNCTIONS_REGION?.trim() || "us-central1";
  const auth = getAuth(app);
  const db = getFirestore(app);
  const functions = getFunctions(app, region);

  if (useEmulators && !emulatorsConnected) {
    connectAuthEmulator(auth, "http://127.0.0.1:9099", {
      disableWarnings: true,
    });
    connectFirestoreEmulator(db, "127.0.0.1", 8080);
    connectFunctionsEmulator(functions, "127.0.0.1", 5001);
    emulatorsConnected = true;
  }

  cachedServices = { app, auth, db, functions };
  return cachedServices;
}
