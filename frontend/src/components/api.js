import axios from "axios"
const API=axios.create({
    baseURL: "http://localhost:5001"
    //baseURL: "https://full-stack-demo-backend-puce.vercel.app"
})
export default API