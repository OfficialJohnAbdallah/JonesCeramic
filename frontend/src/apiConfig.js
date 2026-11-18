
import axios from "axios";

const API = axios.create({
    baseURL: "http://localhost:5000/jonesCeramic",
    withCredentials: true,
    headers: {
        "Content-Type": "application/json"
    },
    timeout: 10000
});

export default API;
