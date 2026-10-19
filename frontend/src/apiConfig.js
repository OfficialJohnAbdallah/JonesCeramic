import axios from "axios";

const API = axios.create({
    baseURL: "http://192.168.0.101:5000/jonesCeramic",
    headers: {
        "Content-Type": "application/json"
    }
});

export default API;