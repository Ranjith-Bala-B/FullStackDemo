import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import API from "../components/api";
import { jwtDecode } from "jwt-decode";

function Login() {
    const navigate = useNavigate();
    const location = useLocation();
    const registerdata = location.state;

    const [formdata, setFormdata] = useState({
        email: "",
        password: ""
    });

    const print = async (e) => {
        e.preventDefault();

        try {
            const response = await API.post("/api/auth/login", formdata);

            if (response.data.success === true) {
                localStorage.setItem("token", response.data.token);

                const decoded = jwtDecode(response.data.token);

                if (decoded.role === "user") {
                    alert("User login success");
                    navigate("/dashboard", { state: response.data.user });
                }
                else if (decoded.role === "admin") {
                    alert("Admin login success");
                    navigate("/admin/dashboard", { state: response.data.user });
                }
                else {
                    alert("Invalid role!");
                }
            }
        } catch (error) {
            console.log(error.response?.data || error.message);
        }
    };

    function handlechange(e) {
        setFormdata({
            ...formdata,
            [e.target.name]: e.target.value
        });
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#e8eefb] via-[#f3f4fc] to-[#e9e7ff] px-4 py-10">

            <div className="w-full max-w-md">

                <div className="bg-white rounded-2xl shadow-xl shadow-blue-900/10 overflow-hidden border border-white">

                    <div className="bg-gradient-to-r from-[#0b3b78] via-[#2563c7] to-[#6655d9] px-8 py-9 text-center">

                        <div className="w-24 h-14 mx-auto mb-3 rounded-2xl bg-white/15 border border-white/20 flex items-center justify-center">
                            <span className="text-2xl font-bold text-white">LOGIN</span>
                        </div>

                        <h1 className="text-3xl font-bold text-white">
                            Welcome Back
                        </h1>

                        <p className="text-blue-100 text-sm mt-2">
                            Login to continue to your account
                        </p>

                    </div>

                    <form onSubmit={print} className="p-8 space-y-5">

                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                                Email Address
                            </label>

                            <input
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition"
                                placeholder="Enter your email"
                                required
                                type="email"
                                name="email"
                                value={formdata.email}
                                onChange={handlechange}
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                                Password
                            </label>

                            <input
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition"
                                placeholder="Enter your password"
                                required
                                type="password"
                                name="password"
                                value={formdata.password}
                                onChange={handlechange}
                            />
                        </div>

                        <button
                            type="submit"
                            className="w-full py-3 rounded-xl bg-gradient-to-r from-[#0b3b78] via-[#2563c7] to-[#6655d9] text-white font-semibold shadow-lg shadow-blue-500/20 hover:shadow-xl hover:-translate-y-0.5 transition duration-200"
                        >
                            Login
                        </button>

                        <div className="text-center text-sm text-gray-500 pt-2">
                            Don't have an account?{" "}
                            <button
                                type="button"
                                onClick={() => navigate("/register")}
                                className="font-semibold text-blue-600 hover:text-violet-600 transition"
                            >
                                Register
                            </button>
                        </div>

                    </form>
                </div>

                <p className="text-center text-xs text-gray-400 mt-5">
                    Secure Login
                </p>

            </div>
        </div>
    );
}

export default Login;