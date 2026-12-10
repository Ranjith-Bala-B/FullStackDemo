
import { useEffect, useState } from "react";
import API from "../components/api";

function Profile() {
    const [userdata, setUserdata] = useState({});

    useEffect(() => {
        const getdata = async () => {
            try {
                const token = localStorage.getItem("token");

                const response = await API.get("/api/users/getUserById", {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                if (response.data.success === true) {
                    setUserdata(response.data.data);
                }
            } catch (error) {
                console.log(error.message);
            }
        };

        getdata();
    }, []);

    const profileDetails = [
        {
            label: "Full Name",
            value: userdata.name || "Not available",
            icon: "♙",
            color: "blue"
        },
        {
            label: "Email Address",
            value: userdata.email || "Not available",
            icon: "✉",
            color: "violet"
        },
        {
            label: "Age",
            value: userdata.age ?? "Not available",
            icon: "◉",
            color: "emerald"
        },
        {
            label: "User ID",
            value: userdata._id || "Not available",
            icon: "▣",
            color: "indigo"
        }
    ];

    const colorStyles = {
        blue: "bg-blue-100 text-blue-700",
        violet: "bg-violet-100 text-violet-700",
        emerald: "bg-emerald-100 text-emerald-700",
        indigo: "bg-indigo-100 text-indigo-700"
    };

    return (
        <div className="max-w-7xl mx-auto">

            {/* Profile Header */}
            <div className="bg-gradient-to-r from-[#0b3b78] via-[#2563c7] to-[#6655d9] rounded-2xl p-7 md:p-9 text-white shadow-lg shadow-blue-900/10 mb-8 relative overflow-hidden">

                <div className="relative z-10 flex flex-col sm:flex-row items-center sm:items-center gap-5">

                    <div className="w-20 h-20 rounded-2xl bg-white/20 border border-white/30 flex items-center justify-center text-4xl font-bold">
                        {(userdata.name || "U").charAt(0).toUpperCase()}
                    </div>

                    <div className="text-center sm:text-left">
                        <p className="text-blue-100 text-sm font-medium mb-2">
                            MY ACCOUNT
                        </p>

                        <h1 className="text-2xl md:text-3xl font-bold">
                            {userdata.name || "My Profile"}
                        </h1>

                        <p className="text-blue-100 text-sm mt-2">
                            {userdata.email || "Your account information"}
                        </p>
                    </div>

                    <div className="sm:ml-auto">
                        <span className="bg-white/20 border border-white/20 px-4 py-2 rounded-xl text-sm font-medium">
                            ● Active Account
                        </span>
                    </div>

                </div>

                <div className="absolute -right-10 -top-20 w-64 h-64 rounded-full bg-white/10"></div>
                <div className="absolute right-32 -bottom-32 w-64 h-64 rounded-full bg-white/10"></div>

            </div>

            {/* Profile Information */}
            <div className="mb-8">

                <div className="mb-5">
                    <h2 className="text-xl font-bold text-gray-800">
                        Personal Information
                    </h2>

                    <p className="text-sm text-gray-500 mt-1">
                        View your registered account details.
                    </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

                    {profileDetails.map((item) => (
                        <div
                            key={item.label}
                            className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition"
                        >
                            <div className="flex items-start gap-4">

                                <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl shrink-0 ${colorStyles[item.color]}`}>
                                    {item.icon}
                                </div>

                                <div className="min-w-0 flex-1">
                                    <p className="text-sm text-gray-500">
                                        {item.label}
                                    </p>

                                    <p className={`text-lg font-semibold text-gray-800 mt-2 ${item.label === "User ID" ? "text-sm break-all" : "break-words"}`}>
                                        {item.value}
                                    </p>
                                </div>

                            </div>
                        </div>
                    ))}

                </div>

            </div>

            {/* Account Information */}
            <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">

                <div className="flex items-center gap-4">

                    <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center text-xl">
                        ◉
                    </div>

                    <div>
                        <h3 className="text-lg font-bold text-gray-800">
                            Account Overview
                        </h3>

                        <p className="text-sm text-gray-500 mt-1">
                            Your WorkSpace account information is displayed here.
                        </p>
                    </div>

                </div>

                <div className="border-t border-gray-100 mt-5 pt-5 flex flex-col sm:flex-row justify-between gap-3">
                    <p className="text-sm text-gray-500">
                        Account Status
                    </p>

                    <p className="text-sm font-semibold text-emerald-600">
                        ● Active
                    </p>
                </div>

            </div>

        </div>
    );
}

export default Profile;
