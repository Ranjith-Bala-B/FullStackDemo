
import { useNavigate, useLocation, Outlet } from "react-router-dom";

function UserLayout() {
    const navigate = useNavigate();
    const location = useLocation();

    const menuItems = [
        { name: "Dashboard", path: "/dashboard", icon: "⌂" },
        { name: "Calendar", path: "/calendar", icon: "▦" },
        { name: "Clients", path: "/clients", icon: "♙" },
        { name: "Projects", path: "/projects", icon: "▣" },
        { name: "Tasks", path: "/tasks", icon: "✓" },
        { name: "Team", path: "/team", icon: "♧" },
        { name: "My Profile", path: "/profile", icon: "◉" },
        { name: "Settings", path: "/settings", icon: "⚙" }
    ];

    const pageDetails = {
        "/dashboard": ["Dashboard", "Overview of your workspace"],
        "/calendar": ["Calendar", "Manage your schedule and events"],
        "/clients": ["Clients", "Manage your client information"],
        "/projects": ["Projects", "Track and manage your projects"],
        "/tasks": ["Tasks", "Organize your daily tasks"],
        "/team": ["Team", "Manage your team members"],
        "/profile": ["My Profile", "View and update your account"],
        "/settings": ["Settings", "Manage your preferences"]
    };

    const [pageTitle, pageDescription] =
        pageDetails[location.pathname] || ["WorkSpace", "Management Portal"];

    const userdata = location.state || {};

    return (
        <div className="h-screen bg-[#f1f4fb] flex overflow-hidden">

            {/* Sidebar */}
            <aside className="w-64 bg-white border-r border-gray-100 h-screen hidden md:flex flex-col shrink-0">

                <div className="px-6 py-7 border-b border-gray-100 shrink-0">
                    <h1 className="text-2xl font-bold bg-gradient-to-r from-[#0b3b78] to-[#6655d9] bg-clip-text text-transparent">
                        WorkSpace
                    </h1>
                    <p className="text-xs text-gray-400 mt-1">
                        Management Portal
                    </p>
                </div>

                <div className="px-4 py-6 flex-1 overflow-y-auto">
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider px-3 mb-4">
                        Main Menu
                    </p>

                    <div className="space-y-1">
                        {menuItems.map((item) => (
                            <button
                                key={item.name}
                                onClick={() => navigate(item.path)}
                                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition ${
                                    location.pathname === item.path
                                        ? "bg-gradient-to-r from-[#0b3b78] to-[#6655d9] text-white shadow-md shadow-blue-500/20"
                                        : "text-gray-600 hover:bg-blue-50 hover:text-blue-700"
                                }`}
                            >
                                <span className="text-lg w-5 text-center">
                                    {item.icon}
                                </span>
                                {item.name}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="p-4 border-t border-gray-100 shrink-0">
                    <div className="bg-gradient-to-r from-blue-50 to-violet-50 rounded-xl p-4">
                        <p className="text-sm font-semibold text-gray-800">
                            Need help?
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                            Manage your workspace from one place.
                        </p>
                    </div>
                </div>

            </aside>

            {/* Main Section */}
            <div className="flex-1 min-w-0 flex flex-col h-screen overflow-hidden">

                {/* Top Navbar */}
                <header className="bg-white border-b border-gray-100 px-5 md:px-8 py-4 flex justify-between items-center shrink-0">

                    <div>
                        <h2 className="text-xl font-bold text-gray-800">
                            {pageTitle}
                        </h2>
                        <p className="text-xs text-gray-500 mt-1">
                            {pageDescription}
                        </p>
                    </div>

                    <div className="flex items-center gap-3">

                        <button
                            onClick={() => navigate("/settings")}
                            className="w-10 h-10 rounded-xl bg-gray-50 hover:bg-blue-50 text-gray-600 transition"
                        >
                            ⚙
                        </button>

                        <button
                            onClick={() => navigate("/profile")}
                            className="flex items-center gap-2 bg-blue-50 rounded-xl px-3 py-2 hover:bg-blue-100 transition"
                        >
                            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#0b3b78] to-[#6655d9] text-white flex items-center justify-center font-bold">
                                {(userdata.user || "U").charAt(0).toUpperCase()}
                            </div>

                            <span className="hidden sm:block text-sm font-semibold text-gray-700">
                                {userdata.user || "My Account"}
                            </span>
                        </button>

                    </div>
                </header>

                {/* Scrollable Page Content */}
                <main className="p-5 md:p-8 flex-1 overflow-y-auto min-h-0">
                    <Outlet />
                </main>

            </div>
        </div>
    );
}

export default UserLayout;
