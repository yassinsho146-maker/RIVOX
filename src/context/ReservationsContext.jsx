import { useCallback, useEffect, useMemo, useState } from "react";
import { readReservations, STORAGE_KEY } from "../utils/booking";
import { writeReservations } from "../services/reservationStorage";
import { ReservationsContext } from "./ReservationsStore";

export function ReservationsProvider({ children }) {
  const [reservations, setReservations] = useState(readReservations);

  useEffect(() => {
    writeReservations(STORAGE_KEY, reservations);
  }, [reservations]);

  const createReservation = useCallback((details) => {
    const booking = { ...details, id: `rvx-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, status: "confirmed", createdAt: new Date().toISOString(), demo: true };
    setReservations((items) => [booking, ...items]);
    return booking;
  }, []);

  const cancelReservation = useCallback((id) => {
    setReservations((items) => items.map((item) => item.id === id && ["pending", "confirmed"].includes(item.status) ? { ...item, status: "cancelled", cancelledAt: new Date().toISOString() } : item));
  }, []);

  const rateReservation = useCallback((id, rating) => {
    setReservations((items) => items.map((item) => item.id === id && item.status === "completed" ? { ...item, rating } : item));
  }, []);

  const value = useMemo(() => ({ reservations, createReservation, cancelReservation, rateReservation }), [reservations, createReservation, cancelReservation, rateReservation]);
  return <ReservationsContext.Provider value={value}>{children}</ReservationsContext.Provider>;
}

