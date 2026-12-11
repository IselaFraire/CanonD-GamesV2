export type DataProviderMode = "mock" | "firebase";

export function getDataProviderMode(): DataProviderMode {
  return import.meta.env.VITE_DATA_PROVIDER === "firebase"
    ? "firebase"
    : "mock";
}

export function isFirebaseProviderEnabled(): boolean {
  return import.meta.env.VITE_DATA_PROVIDER === "firebase";
}
