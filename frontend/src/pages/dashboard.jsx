
import { useNavigate, useLocation } from "react-router-dom";

function Dashboard() {
    const navigate = useNavigate();
    const location = useLocation();

    const userdata = location.state || {};

    const modules = [
        {
            title: "Calendar",
            description: "Manage your schedule and upcoming events.",
            icon: "▦",
            color: "blue",
            path: "/calendar"
        },
        {
            title: "Clients",
            description: "View and manage your client information.",
            icon: "♙",
            color: "violet",
            path: "/clients"
        },
        {
            title: "Projects",
            description: "Track projects and monitor progress.",
            icon: "▣",
            color: "indigo",
            path: "/projects"
        },
        {
            title: "Tasks",
            description: "Organize and manage your daily tasks.",
            icon: "✓",
            color: "emerald",
            path: "/tasks"
        },
        {
            title: "Team",
            description: "Manage your team and members.",
            icon: "♧",
            color: "orange",
            path: "/team"
        },
        {
            title: "My Profile",
            description: "View and update your account details.",
            icon: "◉",
            color: "pink",
            path: "/profile"
        }
    ];

    const colorStyles = {
        blue: "bg-blue-100 text-blue-700",
        violet: "bg-violet-100 text-violet-700",
        indigo: "bg-indigo-100 text-indigo-700",
        emerald: "bg-emerald-100 text-emerald-700",
        orange: "bg-orange-100 text-orange-700",
        pink: "bg-pink-100 text-pink-700"
    };

    return (
        <div className="max-w-7xl mx-auto">

            {/* Welcome Banner */}
            <div className="bg-gradient-to-r from-[#0b3b78] via-[#2563c7] to-[#6655d9] rounded-2xl p-7 md:p-9 text-white shadow-lg shadow-blue-900/10 mb-8 relative overflow-hidden">

                <div className="relative z-10">
                    <p className="text-blue-100 text-sm font-medium mb-2">
                        WORKSPACE OVERVIEW
                    </p>

                    <h1 className="text-3xl md:text-4xl font-bold">
                        Welcome back, {userdata.user || "User"}!
                    </h1>

                    <p className="text-blue-100 text-sm mt-3 max-w-lg">
                        Manage your projects, clients, tasks and team activities from your central workspace.
                    </p>

                    <button
                        onClick={() => navigate("/projects")}
                        className="mt-6 bg-white text-[#174b91] px-5 py-2.5 rounded-xl font-semibold text-sm hover:bg-blue-50 transition"
                    >
                        Explore Projects →
                    </button>
                </div>

                <div className="absolute -right-10 -top-20 w-64 h-64 rounded-full bg-white/10"></div>
                <div className="absolute right-24 -bottom-32 w-64 h-64 rounded-full bg-white/10"></div>

            </div>

            {/* Overview Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-9">

                <div className="bg-white rounded-2xl p-5 shadow-sm border border-blue-50">
                    <div className="flex justify-between items-center">
                        <div>
                            <p className="text-sm text-gray-500">
                                Workspace Modules
                            </p>
                            <h3 className="text-3xl font-bold text-gray-800 mt-2">
                                6
                            </h3>
                        </div>
                        <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center text-xl">
                            ▦
                        </div>
                    </div>
                    <p className="text-xs text-blue-600 mt-4">
                        Available sections
                    </p>
                </div>

                <div className="bg-white rounded-2xl p-5 shadow-sm border border-violet-50">
                    <div className="flex justify-between items-center">
                        <div>
                            <p className="text-sm text-gray-500">
                                Account
                            </p>
                            <h3 className="text-xl font-bold text-gray-800 mt-2">
                                Active
                            </h3>
                        </div>
                        <div className="w-12 h-12 rounded-xl bg-violet-100 text-violet-700 flex items-center justify-center text-xl">
                            ◉
                        </div>
                    </div>
                    <p className="text-xs text-violet-600 mt-4">
                        Your account overview
                    </p>
                </div>

                <div className="bg-white rounded-2xl p-5 shadow-sm border border-indigo-50">
                    <div className="flex justify-between items-center">
                        <div>
                            <p className="text-sm text-gray-500">
                                Quick Access
                            </p>
                            <h3 className="text-xl font-bold text-gray-800 mt-2">
                                8 Pages
                            </h3>
                        </div>
                        <div className="w-12 h-12 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center text-xl">
                            ▣
                        </div>
                    </div>
                    <p className="text-xs text-indigo-600 mt-4">
                        Navigate your workspace
                    </p>
                </div>

                <div className="bg-white rounded-2xl p-5 shadow-sm border border-emerald-50">
                    <div className="flex justify-between items-center">
                        <div>
                            <p className="text-sm text-gray-500">
                                Settings
                            </p>
                            <h3 className="text-xl font-bold text-gray-800 mt-2">
                                Manage
                            </h3>
                        </div>
                        <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center text-xl">
                            ⚙
                        </div>
                    </div>
                    <p className="text-xs text-emerald-600 mt-4">
                        Customize your account
                    </p>
                </div>

            </div>

            {/* Workspace Modules */}
            <div className="mb-8">

                <div className="flex justify-between items-center mb-5">
                    <div>
                        <h2 className="text-xl font-bold text-gray-800">
                            Workspace
                        </h2>
                        <p className="text-sm text-gray-500 mt-1">
                            Access all your management tools
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">

                    {modules.map((item) => (
                        <button
                            key={item.title}
                            onClick={() => navigate(item.path)}
                            className="text-left bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-lg hover:-translate-y-1 transition duration-200 group"
                        >
                            <div className="flex justify-between items-start">

                                <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${colorStyles[item.color]}`}>
                                    {item.icon}
                                </div>

                                <span className="text-gray-300 group-hover:text-blue-600 transition text-xl">
                                    →
                                </span>

                            </div>

                            <h3 className="text-lg font-bold text-gray-800 mt-5">
                                {item.title}
                            </h3>

                            <p className="text-sm text-gray-500 mt-2 leading-relaxed">
                                {item.description}
                            </p>

                            <p className="text-sm font-semibold text-blue-600 mt-5">
                                Open {item.title} →
                            </p>

                        </button>
                    ))}

                </div>

            </div>

            {/* Account Section */}
            <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">

                <div>
                    <h3 className="text-lg font-bold text-gray-800">
                        Account Settings
                    </h3>
                    <p className="text-sm text-gray-500 mt-1">
                        Update your profile and manage your preferences.
                    </p>
                </div>

                <button
                    onClick={() => navigate("/settings")}
                    className="bg-gradient-to-r from-[#0b3b78] to-[#6655d9] text-white px-6 py-3 rounded-xl font-semibold text-sm hover:shadow-lg transition"
                >
                    Manage Settings →
                </button>

            </div>

        </div>
    );
}

export default Dashboard;
