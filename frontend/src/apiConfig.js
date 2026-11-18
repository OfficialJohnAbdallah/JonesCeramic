
import axios from "axios";

const API = axios.create({
    baseURL: "https://api.jonesceramic.com/jonesCeramic",
    withCredentials: true,
    headers: {
        "Content-Type": "application/json"
    },
    timeout: 10000
});

export default API;
