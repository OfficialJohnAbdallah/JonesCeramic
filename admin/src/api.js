import axios from "axios";

const api = axios.create({
    baseURL: "https://api.jonesceramic.com/jonesCeramic",
    withCredentials: true
});
export const IMAGE_BASE_URL = "https://api.jonesceramic.com/";



export default api;