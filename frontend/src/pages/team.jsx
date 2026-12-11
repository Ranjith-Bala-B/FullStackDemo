import { useEffect, useRef, useState } from "react";
import API from "../components/api";

function Team() {
    const [members, setMembers] = useState([]);
    const [search, setSearch] = useState("");
    const [filterRole, setFilterRole] = useState("All");
    const [showModal, setShowModal] = useState(false);
    const [editingMember, setEditingMember] = useState(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    const [userResults, setUserResults] = useState([]);
    const [activeSearch, setActiveSearch] = useState("");
    const [searchingUsers, setSearchingUsers] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);

    const searchTimer = useRef(null);
    const searchRequestId = useRef(0);

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        role: "Developer",
        department: "Development"
    });

    const getHeaders = () => ({
        headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`
        }
    });

    const getTeam = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await API.get("/api/team/myteam", getHeaders());

            if (response.data.success) {
                setMembers(response.data.data);
            }
        } catch (error) {
            setError(error.response?.data?.message || "Failed to load team members");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        getTeam();

        return () => {
            clearTimeout(searchTimer.current);
            searchRequestId.current++;
        };
    }, []);

    const filteredMembers = members.filter((member) => {
        const matchesSearch =
            member.name?.toLowerCase().includes(search.toLowerCase()) ||
            member.email?.toLowerCase().includes(search.toLowerCase());

        const matchesRole =
            filterRole === "All" || member.role === filterRole;

        return matchesSearch && matchesRole;
    });

    const activeMembers = members.filter(
        (member) => member.status === "Active"
    ).length;

    const departments = [
        ...new Set(members.map((member) => member.department))
    ];

    const openAddModal = () => {
        clearTimeout(searchTimer.current);
        searchRequestId.current++;

        setEditingMember(null);
        setFormData({
            name: "",
            email: "",
            role: "Developer",
            department: "Development"
        });
        setSelectedUser(null);
        setUserResults([]);
        setActiveSearch("");
        setSearchingUsers(false);
        setError("");
        setShowModal(true);
    };

    const openEditModal = (member) => {
        clearTimeout(searchTimer.current);
        searchRequestId.current++;

        setEditingMember(member);

        setSelectedUser({
            _id: member.memberUserId?._id || member.memberUserId,
            name: member.name,
            email: member.email
        });

        setFormData({
            name: member.name,
            email: member.email,
            role: member.role,
            department: member.department
        });

        setUserResults([]);
        setActiveSearch("");
        setSearchingUsers(false);
        setError("");
        setShowModal(true);
    };

    const searchUsers = (value, field) => {
        setActiveSearch(field);
        setSelectedUser(null);
        setError("");

        setFormData((prev) => ({
            ...prev,
            [field]: value,
            ...(field === "name" ? { email: "" } : { name: "" })
        }));

        clearTimeout(searchTimer.current);

        const requestId = ++searchRequestId.current;

        if (value.trim().length < 2) {
            setUserResults([]);
            setSearchingUsers(false);
            return;
        }

        setUserResults([]);
        setSearchingUsers(true);

        searchTimer.current = setTimeout(async () => {
            try {
                const response = await API.get(
                    `/api/users/search?query=${encodeURIComponent(value.trim())}`,
                    getHeaders()
                );

                if (requestId === searchRequestId.current) {
                    setUserResults(response.data.data || []);
                }
            } catch (error) {
                if (requestId === searchRequestId.current) {
                    setUserResults([]);
                    setError(
                        error.response?.data?.message || "Unable to search users"
                    );
                }
            } finally {
                if (requestId === searchRequestId.current) {
                    setSearchingUsers(false);
                }
            }
        }, 500);
    };

    const selectUser = (user) => {
        clearTimeout(searchTimer.current);
        searchRequestId.current++;

        setSelectedUser(user);

        setFormData((prev) => ({
            ...prev,
            name: user.name,
            email: user.email
        }));

        setUserResults([]);
        setActiveSearch("");
        setSearchingUsers(false);
        setError("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!selectedUser?._id) {
            setError("Please select an existing registered user.");
            return;
        }

        try {
            setSubmitting(true);
            setError("");

            const payload = {
                userId: selectedUser._id,
                role: formData.role,
                department: formData.department
            };

            let response;

            if (editingMember) {
                response = await API.put(
                    `/api/team/update/${editingMember._id}`,
                    payload,
                    getHeaders()
                );
            } else {
                response = await API.post(
                    "/api/team/create",
                    payload,
                    getHeaders()
                );
            }

            if (response.data.success) {
                setShowModal(false);
                setSelectedUser(null);
                await getTeam();
            }
        } catch (error) {
            setError(error.response?.data?.message || "Something went wrong");
        } finally {
            setSubmitting(false);
        }
    };

    const deleteMember = async (id) => {
        if (window.confirm("Are you sure you want to delete this team member?")) {
            try {
                setError("");

                const response = await API.delete(
                    `/api/team/delete/${id}`,
                    getHeaders()
                );

                if (response.data.success) {
                    await getTeam();
                }
            } catch (error) {
                setError(error.response?.data?.message || "Failed to delete team member");
            }
        }
    };

    const roleColors = {
        "Team Lead": "bg-violet-50 text-violet-700 border-violet-100",
        Developer: "bg-blue-50 text-blue-700 border-blue-100",
        Designer: "bg-pink-50 text-pink-700 border-pink-100",
        "Project Manager": "bg-orange-50 text-orange-700 border-orange-100"
    };

    const avatarColors = [
        "bg-blue-100 text-blue-700",
        "bg-violet-100 text-violet-700",
        "bg-pink-100 text-pink-700",
        "bg-emerald-100 text-emerald-700",
        "bg-orange-100 text-orange-700"
    ];

    const inputStyle = "w-full border border-gray-200 bg-gray-50 rounded-xl px-4 py-3 text-sm text-gray-700 outline-none transition focus:bg-white focus:border-blue-400 focus:ring-2 focus:ring-blue-100";

    return (
        <div className="max-w-7xl mx-auto pb-8">

            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-[#172B4D]">
                        Team Management
                    </h1>
                    <p className="text-sm text-gray-500 mt-1">
                        Manage your team members, roles and departments.
                    </p>
                </div>

                <button
                    onClick={openAddModal}
                    className="bg-gradient-to-r from-[#0b3b78] to-[#6655d9] text-white px-5 py-3 rounded-xl font-semibold text-sm shadow-md hover:shadow-lg hover:-translate-y-0.5 transition"
                >
                    + Add Team Member
                </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">

                <div className="bg-white rounded-2xl p-5 border border-blue-50 shadow-sm hover:shadow-md transition">
                    <div className="flex justify-between items-center">
                        <p className="text-sm font-medium text-gray-500">Total Members</p>
                        <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center text-lg">
                            <span>♙</span>
                        </div>
                    </div>
                    <h2 className="text-3xl font-bold text-[#172B4D] mt-3">
                        {members.length}
                    </h2>
                    <p className="text-xs text-blue-600 mt-2">Registered team members</p>
                </div>

                <div className="bg-white rounded-2xl p-5 border border-emerald-50 shadow-sm hover:shadow-md transition">
                    <div className="flex justify-between items-center">
                        <p className="text-sm font-medium text-gray-500">Active Members</p>
                        <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center text-lg">
                            <span>✓</span>
                        </div>
                    </div>
                    <h2 className="text-3xl font-bold text-[#172B4D] mt-3">
                        {activeMembers}
                    </h2>
                    <p className="text-xs text-emerald-600 mt-2">Currently active</p>
                </div>

                <div className="bg-white rounded-2xl p-5 border border-violet-50 shadow-sm hover:shadow-md transition">
                    <div className="flex justify-between items-center">
                        <p className="text-sm font-medium text-gray-500">Departments</p>
                        <div className="w-10 h-10 rounded-xl bg-violet-50 text-violet-700 flex items-center justify-center text-lg">
                            <span>▦</span>
                        </div>
                    </div>
                    <h2 className="text-3xl font-bold text-[#172B4D] mt-3">
                        {departments.length}
                    </h2>
                    <p className="text-xs text-violet-600 mt-2">Across your workspace</p>
                </div>

            </div>

            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 mb-7">
                <div className="flex flex-col sm:flex-row gap-4">
                    <div className="flex-1 relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                            ⌕
                        </span>
                        <input
                            type="text"
                            placeholder="Search by name or email..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className={`${inputStyle} pl-11`}
                        />
                    </div>

                    <select
                        value={filterRole}
                        onChange={(e) => setFilterRole(e.target.value)}
                        className={`${inputStyle} sm:w-56`}
                    >
                        <option value="All">All Roles</option>
                        <option value="Team Lead">Team Lead</option>
                        <option value="Developer">Developer</option>
                        <option value="Designer">Designer</option>
                        <option value="Project Manager">Project Manager</option>
                    </select>
                </div>
            </div>

            <div className="flex justify-between items-end mb-5">
                <div>
                    <h2 className="text-xl font-bold text-[#172B4D]">
                        Team Members
                    </h2>
                    <p className="text-sm text-gray-500 mt-1">
                        {filteredMembers.length} members found
                    </p>
                </div>
            </div>

            {loading ? (
                <div className="bg-white rounded-2xl border border-gray-100 p-16 text-center shadow-sm">
                    <div className="w-9 h-9 border-4 border-blue-100 border-t-blue-700 rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-sm text-gray-500">Loading team members...</p>
                </div>
            ) : filteredMembers.length === 0 ? (
                <div className="bg-white rounded-2xl border border-gray-100 p-14 text-center shadow-sm">
                    <div className="w-16 h-16 bg-blue-50 text-blue-700 rounded-2xl flex items-center justify-center mx-auto mb-4 text-2xl">
                        ♧
                    </div>
                    <h3 className="text-lg font-bold text-[#172B4D]">
                        {members.length === 0 ? "No team members yet" : "No team members found"}
                    </h3>
                    <p className="text-sm text-gray-500 mt-2">
                        {members.length === 0
                            ? "Start building your team by adding your first member."
                            : "Try changing your search or role filter."}
                    </p>
                    {members.length === 0 && (
                        <button
                            onClick={openAddModal}
                            className="mt-5 bg-gradient-to-r from-[#0b3b78] to-[#6655d9] text-white px-5 py-2.5 rounded-xl text-sm font-semibold shadow-sm hover:shadow-md transition"
                        >
                            + Add Team Member
                        </button>
                    )}
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                    {filteredMembers.map((member, index) => (
                        <div
                            key={member._id}
                            className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-lg hover:-translate-y-1 transition duration-200"
                        >
                            <div className="flex justify-between items-start">
                                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-xl font-bold ${avatarColors[index % avatarColors.length]}`}>
                                    {member.name?.charAt(0).toUpperCase()}
                                </div>

                                {member.status && (
                                    <span className={`text-xs font-semibold px-3 py-1.5 rounded-full ${
                                        member.status === "Active"
                                            ? "bg-emerald-50 text-emerald-700 border border-emerald-100"
                                            : "bg-gray-100 text-gray-500 border border-gray-200"
                                    }`}>
                                        {member.status}
                                    </span>
                                )}
                            </div>

                            <h3 className="text-lg font-bold text-[#172B4D] mt-5">
                                {member.name}
                            </h3>

                            <p className="text-sm text-gray-500 mt-1 break-all">
                                {member.email}
                            </p>

                            <div className="flex flex-wrap gap-2 mt-4">
                                <span className={`text-xs font-semibold px-3 py-1.5 rounded-lg border ${roleColors[member.role] || "bg-gray-100 text-gray-600 border-gray-200"}`}>
                                    {member.role}
                                </span>

                                <span className="text-xs font-medium px-3 py-1.5 rounded-lg bg-gray-50 text-gray-600 border border-gray-100">
                                    {member.department}
                                </span>
                            </div>

                            <div className="flex gap-3 border-t border-gray-100 mt-5 pt-4">
                                <button
                                    onClick={() => openEditModal(member)}
                                    className="flex-1 bg-blue-50 text-blue-700 hover:bg-blue-100 py-2.5 rounded-xl text-sm font-semibold transition"
                                >
                                    Edit
                                </button>

                                <button
                                    onClick={() => deleteMember(member._id)}
                                    className="flex-1 bg-red-50 text-red-600 hover:bg-red-100 py-2.5 rounded-xl text-sm font-semibold transition"
                                >
                                    Delete
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {showModal && (
                <div className="fixed inset-0 bg-[#172B4D]/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden max-h-[90vh] overflow-y-auto">

                        <div className="bg-gradient-to-r from-[#0b3b78] to-[#6655d9] px-6 md:px-8 py-6 text-white">
                            <div className="flex justify-between items-start">
                                <div>
                                    <h2 className="text-xl font-bold">
                                        {editingMember ? "Edit Team Member" : "Add Team Member"}
                                    </h2>
                                    <p className="text-sm text-blue-100 mt-1">
                                        Search and select an existing registered user.
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="text-white/80 hover:text-white text-2xl leading-none"
                                >
                                    ×
                                </button>
                            </div>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-4">

                            <div className="relative">
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Full Name
                                </label>

                                <input
                                    type="text"
                                    required
                                    disabled={!!editingMember}
                                    value={formData.name}
                                    onChange={(e) => searchUsers(e.target.value, "name")}
                                    placeholder="Search by full name"
                                    className={`${inputStyle} disabled:opacity-70`}
                                />

                                {activeSearch === "name" && userResults.length > 0 && (
                                    <div className="absolute z-20 w-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg max-h-48 overflow-y-auto">
                                        {userResults.map((user) => (
                                            <button
                                                type="button"
                                                key={user._id}
                                                onClick={() => selectUser(user)}
                                                className="w-full text-left px-4 py-3 hover:bg-blue-50 border-b border-gray-100"
                                            >
                                                <p className="text-sm font-semibold text-gray-800">
                                                    {user.name}
                                                </p>
                                                <p className="text-xs text-gray-500">
                                                    {user.email}
                                                </p>
                                            </button>
                                        ))}
                                    </div>
                                )}

                                {activeSearch === "name" && searchingUsers && (
                                    <p className="text-xs text-gray-500 mt-2">
                                        Searching users...
                                    </p>
                                )}
                            </div>

                            <div className="relative">
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Email Address
                                </label>

                                <input
                                    type="email"
                                    required
                                    disabled={!!editingMember}
                                    value={formData.email}
                                    onChange={(e) => searchUsers(e.target.value, "email")}
                                    placeholder="Search by email address"
                                    className={`${inputStyle} disabled:opacity-70`}
                                />

                                {activeSearch === "email" && userResults.length > 0 && (
                                    <div className="absolute z-20 w-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg max-h-48 overflow-y-auto">
                                        {userResults.map((user) => (
                                            <button
                                                type="button"
                                                key={user._id}
                                                onClick={() => selectUser(user)}
                                                className="w-full text-left px-4 py-3 hover:bg-blue-50 border-b border-gray-100"
                                            >
                                                <p className="text-sm font-semibold text-gray-800">
                                                    {user.email}
                                                </p>
                                                <p className="text-xs text-gray-500">
                                                    {user.name}
                                                </p>
                                            </button>
                                        ))}
                                    </div>
                                )}

                                {activeSearch === "email" && searchingUsers && (
                                    <p className="text-xs text-gray-500 mt-2">
                                        Searching users...
                                    </p>
                                )}
                            </div>

                            {activeSearch && !searchingUsers && userResults.length === 0 && (
                                <p className="text-xs text-gray-500">
                                    No matching registered users found.
                                </p>
                            )}

                            {selectedUser && (
                                <p className="text-xs text-green-700">
                                    Selected registered user: {selectedUser.name}
                                </p>
                            )}

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        Role
                                    </label>
                                    <select
                                        value={formData.role}
                                        onChange={(e) => setFormData({
                                            ...formData,
                                            role: e.target.value
                                        })}
                                        className={inputStyle}
                                    >
                                        <option>Developer</option>
                                        <option>Team Lead</option>
                                        <option>Designer</option>
                                        <option>Project Manager</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        Department
                                    </label>
                                    <select
                                        value={formData.department}
                                        onChange={(e) => setFormData({
                                            ...formData,
                                            department: e.target.value
                                        })}
                                        className={inputStyle}
                                    >
                                        <option>Development</option>
                                        <option>Design</option>
                                        <option>Management</option>
                                        <option>Marketing</option>
                                        <option>Operations</option>
                                    </select>
                                </div>
                            </div>

                            {error && (
                                <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl p-3 text-sm">
                                    {error}
                                </div>
                            )}

                            <div className="flex gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    disabled={submitting}
                                    className="flex-1 border border-gray-200 text-gray-600 py-3 rounded-xl font-semibold text-sm hover:bg-gray-50 transition disabled:opacity-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={submitting || (!editingMember && !selectedUser)}
                                    className="flex-1 bg-gradient-to-r from-[#0b3b78] to-[#6655d9] text-white py-3 rounded-xl font-semibold text-sm hover:shadow-lg transition disabled:opacity-50"
                                >
                                    {submitting
                                        ? "Please wait..."
                                        : editingMember
                                            ? "Save Changes"
                                            : "Add Member"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

        </div>
    );
}

export default Team;