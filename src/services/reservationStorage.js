export function writeReservations(key, reservations) {
  try {
    localStorage.setItem(key, JSON.stringify(reservations));
  } catch {
    return;
  }
}
