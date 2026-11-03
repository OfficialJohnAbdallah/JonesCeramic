import axios from "axios";

const api = axios.create({
    baseURL: "http://localhost:5000/jonesCeramic",
    withCredentials: true
});
export const IMAGE_BASE_URL = "http://localhost:5000/";
export default api;