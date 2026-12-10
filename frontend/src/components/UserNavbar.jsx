
import { NavLink, useNavigate } from "react-router-dom";

function UserNavbar() {
    const navigate = useNavigate();

    const menuItems = [
        { name: "Dashboard", path: "/dashboard" },
        { name: "Calendar", path: "/calendar" },
        { name: "Clients", path: "/clients" },
        { name: "Projects", path: "/projects" },
        { name: "Tasks", path: "/tasks" },
        { name: "Team", path: "/team" }
    ];

    return (
        <nav className="bg-white shadow-sm border-b border-gray-100 sticky top-0 z-40">
            <div className="max-w-7xl mx-auto px-6 py-4 flex flex-wrap justify-between items-center gap-4">

                <h1
                    onClick={() => navigate("/dashboard")}
                    className="text-2xl font-bold bg-gradient-to-r from-[#0b3b78] to-[#6655d9] bg-clip-text text-transparent cursor-pointer"
                >
                    WorkSpace
                </h1>

                <div className="flex flex-wrap items-center gap-1">
                    {menuItems.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={({ isActive }) =>
                                `px-3 py-2 rounded-lg text-sm font-medium transition ${
                                    isActive
                                        ? "bg-gradient-to-r from-[#0b3b78] to-[#6655d9] text-white"
                                        : "text-gray-600 hover:bg-blue-50 hover:text-blue-700"
                                }`
                            }
                        >
                            {item.name}
                        </NavLink>
                    ))}
                </div>

                <div className="flex items-center gap-3">
                    <button
                        onClick={() => navigate("/settings")}
                        className="px-3 py-2 rounded-lg text-sm text-gray-600 hover:bg-blue-50"
                    >
                        Settings
                    </button>

                    <button
                        onClick={() => navigate("/profile")}
                        className="w-10 h-10 rounded-xl bg-gradient-to-r from-[#0b3b78] to-[#6655d9] text-white font-bold"
                    >
                        U
                    </button>
                </div>

            </div>
        </nav>
    );
}

export default UserNavbar;
