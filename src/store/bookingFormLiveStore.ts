import { create } from "zustand";

interface BookingFormLiveState {
  nickname: string;
  phone: string;
  email: string;
  sessionType: string;
  allowVersus: boolean;
  partnerName: string;
  streamFacebookLive: boolean;
  resetTrigger: number;
  setLiveFields: (fields: Partial<Omit<BookingFormLiveState, "resetTrigger" | "setLiveFields" | "resetLiveFields">>) => void;
  resetLiveFields: () => void;
}

const INITIAL_FIELDS = {
  nickname: "",
  phone: "",
  email: "",
  sessionType: "Entrenamiento",
  allowVersus: false,
  partnerName: "",
  streamFacebookLive: false,
};

export const useBookingFormLiveStore = create<BookingFormLiveState>((set) => ({
  ...INITIAL_FIELDS,
  resetTrigger: 0,
  setLiveFields: (fields) => set((state) => ({ ...state, ...fields })),
  resetLiveFields: () =>
    set((state) => ({
      ...INITIAL_FIELDS,
      resetTrigger: state.resetTrigger + 1,
    })),
}));
