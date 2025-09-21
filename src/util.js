export function getLevel() {
  return localStorage.getItem("level"); // "KASIR" atau "MANAGER"
}
export function isLoggedIn() {
  return localStorage.getItem("logged_in") === "1";
}
export function hasAnyLevel(...levels) {
  const lv = getLevel();
  return !!lv && levels.includes(lv);
}
