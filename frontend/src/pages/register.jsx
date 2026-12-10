import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { registerschema } from "../components/FormSchema/registerschema";
import { zodResolver } from "@hookform/resolvers/zod";
import API from "../components/api";

function Register() {
    const navigate = useNavigate();

    const {
        register,
        handleSubmit,
        formState: { errors }
    } = useForm({
        resolver: zodResolver(registerschema)
    });

    const onSubmit1 = async (data) => {
        try {
            const response = await API.post("/api/auth/register", data);

            if (response.data.success === true) {
                alert("Register success");
                navigate("/");
            } else {
                console.log(response.data);
            }
        } catch (error) {
            console.log(error.response?.data || error.message);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#e8eefb] via-[#f3f4fc] to-[#e9e7ff] px-4 py-10">

            <div className="w-full max-w-md">

                <div className="bg-white rounded-2xl shadow-xl shadow-blue-900/10 overflow-hidden border border-white">

                    <div className="bg-gradient-to-r from-[#0b3b78] via-[#2563c7] to-[#6655d9] px-8 py-8 text-center">
                        <div className="w-34 h-14 mx-auto mb-3 rounded-2xl bg-white/15 border border-white/20 flex items-center justify-center">
                            <span className="text-2xl font-bold text-white">REGISTER</span>
                        </div>

                        <h2 className="text-3xl font-bold text-white">
                            Create Account
                        </h2>

                        <p className="text-blue-100 text-sm mt-2">
                            Register to get started
                        </p>
                    </div>

                    <form onSubmit={handleSubmit(onSubmit1)} className="p-8 space-y-4">

                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                                Full Name
                            </label>

                            <input
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition"
                                placeholder="Enter your name"
                                type="text"
                                {...register("name")}
                            />

                            <p className="text-red-500 text-xs mt-1">
                                {errors.name?.message}
                            </p>
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                                Email Address
                            </label>

                            <input
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition"
                                placeholder="Enter your email"
                                type="email"
                                {...register("email")}
                            />

                            <p className="text-red-500 text-xs mt-1">
                                {errors.email?.message}
                            </p>
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                                Password
                            </label>

                            <input
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition"
                                placeholder="Create a password"
                                type="password"
                                {...register("password")}
                            />

                            <p className="text-red-500 text-xs mt-1">
                                {errors.password?.message}
                            </p>
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                                Age
                            </label>

                            <input
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition"
                                placeholder="Enter your age"
                                type="number"
                                {...register("age")}
                            />

                            <p className="text-red-500 text-xs mt-1">
                                {errors.age?.message}
                            </p>
                        </div>

                        <button
                            className="w-full py-3 mt-2 rounded-xl bg-gradient-to-r from-[#0b3b78] via-[#2563c7] to-[#6655d9] text-white font-semibold shadow-lg shadow-blue-500/20 hover:shadow-xl hover:-translate-y-0.5 transition duration-200"
                            type="submit"
                        >
                            Create Account
                        </button>

                        <p className="text-center text-sm text-gray-500 pt-2">
                            Already have an account?{" "}
                            <button
                                type="button"
                                onClick={() => navigate("/")}
                                className="font-semibold text-blue-600 hover:text-violet-600 transition"
                            >
                                Login
                            </button>
                        </p>

                    </form>
                </div>

                <p className="text-center text-xs text-gray-400 mt-5">
                    Secure Registration
                </p>

            </div>
        </div>
    );
}

export default Register;