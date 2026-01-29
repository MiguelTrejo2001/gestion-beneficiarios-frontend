import axios from "axios";

export const api = axios.create({
  baseURL: "http://localhost:5096/api", 
});
