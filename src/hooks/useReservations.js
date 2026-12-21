import { useContext } from "react";
import { ReservationsContext } from "../context/ReservationsStore";

export function useReservations() {
  const context = useContext(ReservationsContext);
  if (!context) throw new Error("useReservations doit être utilisé dans ReservationsProvider.");
  return context;
}
