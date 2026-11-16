
import axios from "axios";

const API = axios.create({
    baseURL: "https://api.jonesceramic.com/jonesCeramic",
    headers: {
        "Content-Type": "application/json"
    }   
});

export default API;

