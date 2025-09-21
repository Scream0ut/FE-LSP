import axios from "axios";

export const api = axios.create({
  baseURL: "http://localhost:8080", 
  headers: { "Content-Type": "application/json" },
});

export function showError(err) {
  if (axios.isAxiosError(err)) {
    return err.response?.data?.message || err.message;
  }
  return String(err);
}
