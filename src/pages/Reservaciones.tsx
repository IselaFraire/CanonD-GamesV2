import React, { useState } from "react";
import {
  MachineSelector,
  DurationSelector,
  Calendar,
  TimeSlotGrid,
  BookingForm,
  BookingSummary,
  BookingConfirmationModal,
  useBookingStore,
  useBookingFormLiveStore,
  type BookingStepTarget,
} from "../features/booking";

export const Reservaciones: React.FC = () => {
  const {
    lastConfirmedBooking,
    setLastConfirmedBooking,
    resetSelection,
  } = useBookingStore();
  const { resetLiveFields } = useBookingFormLiveStore();

  const [highlightedStep, setHighlightedStep] =
    useState<BookingStepTarget | null>(null);

  const scrollToStep = (target: BookingStepTarget) => {
    const idMap: Record<BookingStepTarget, string> = {
      "step-2": "booking-step-2",
      "step-4": "booking-step-4",
      "step-5": "booking-step-5",
    };
    const element = document.getElementById(idMap[target]);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    setHighlightedStep(target);
    window.setTimeout(() => {
      setHighlightedStep((prev) => (prev === target ? null : prev));
    }, 1800);
  };

  const handleCloseConfirmation = () => {
    setLastConfirmedBooking(null);
    resetSelection();
    resetLiveFields();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      <div className="max-w-6xl mx-auto">
        <div className="space-y-5">
          <MachineSelector />
          <DurationSelector isHighlighted={highlightedStep === "step-2"} />
          <Calendar />
          <TimeSlotGrid
            isHighlighted={highlightedStep === "step-4"}
            onSlotPicked={() => {
              window.setTimeout(() => {
                const formEl = document.getElementById("booking-step-5");
                formEl?.scrollIntoView({ behavior: "smooth", block: "nearest" });
              }, 160);
            }}
          />
          <BookingForm isHighlighted={highlightedStep === "step-5"} />
        </div>

        {/* Barra fija inferior inteligente (siempre al alcance del pulgar) */}
        <BookingSummary onGuideToStep={scrollToStep} />
      </div>

      <BookingConfirmationModal
        booking={lastConfirmedBooking}
        onClose={handleCloseConfirmation}
      />
    </div>
  );
};
