import { useEffect, useState } from "react";
import API from "../components/api";

const initialForm = {
    clientName: "",
    companyName: "",
    email: "",
    phone: "",
    address: "",
    clientType: "Individual",
    status: "Active",
    notes: ""
};

const Clients = () => {
    const [clients, setClients] = useState([]);
    const [form, setForm] = useState(initialForm);
    const [editingClient, setEditingClient] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");

    const token = localStorage.getItem("token");

    const getClients = async () => {
        try {
            const response = await API.get("/api/clients/myclients", {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            if (response.data.success) {
                setClients(response.data.data);
            }
        } catch (error) {
            console.log(error.response?.data || error.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        getClients();
    }, []);

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const resetForm = () => {
        setForm(initialForm);
        setEditingClient(null);
        setShowForm(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const config = {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            };

            let response;

            if (editingClient) {
                response = await API.put(
                    `/api/clients/update/${editingClient._id}`,
                    form,
                    config
                );
            } else {
                response = await API.post(
                    "/api/clients/create",
                    form,
                    config
                );
            }

            if (response.data.success) {
                resetForm();
                await getClients();
            }
        } catch (error) {
            console.log(error.response?.data || error.message);
            alert(error.response?.data?.message || "Unable to save client");
        }
    };

    const editClient = (client) => {
        setEditingClient(client);

        setForm({
            clientName: client.clientName || "",
            companyName: client.companyName || "",
            email: client.email || "",
            phone: client.phone || "",
            address: client.address || "",
            clientType: client.clientType || "Individual",
            status: client.status || "Active",
            notes: client.notes || ""
        });

        setShowForm(true);
    };

    const deleteClient = async (id) => {
        if (!window.confirm("Are you sure you want to delete this client?")) {
            return;
        }

        try {
            const response = await API.delete(
                `/api/clients/delete/${id}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (response.data.success) {
                setClients((previousClients) =>
                    previousClients.filter((client) => client._id !== id)
                );
            }
        } catch (error) {
            console.log(error.response?.data || error.message);
            alert(error.response?.data?.message || "Unable to delete client");
        }
    };

    const filteredClients = clients.filter((client) => {
        const searchText = search.toLowerCase();

        const searchMatch =
            client.clientName?.toLowerCase().includes(searchText) ||
            client.companyName?.toLowerCase().includes(searchText) ||
            client.email?.toLowerCase().includes(searchText) ||
            client.phone?.toLowerCase().includes(searchText);

        const statusMatch =
            statusFilter === "All" || client.status === statusFilter;

        return searchMatch && statusMatch;
    });

    const activeCount = clients.filter(
        (client) => client.status === "Active"
    ).length;

    const inactiveCount = clients.filter(
        (client) => client.status === "Inactive"
    ).length;

    const companyCount = clients.filter(
        (client) => client.clientType === "Company"
    ).length;

    const inputStyle =
        "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100";

    const statusStyle = (status) => {
        return status === "Active"
            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
            : "border-slate-200 bg-slate-100 text-slate-600";
    };

    const avatarColors = [
        "from-blue-500 to-indigo-600",
        "from-violet-500 to-purple-600",
        "from-cyan-500 to-blue-600",
        "from-emerald-500 to-teal-600",
        "from-orange-500 to-rose-500",
        "from-indigo-500 to-blue-700"
    ];

    return (
        <div className="min-h-screen bg-[#f1f4fb] px-4 py-7 sm:px-6 lg:px-10">

            <div className="mx-auto max-w-7xl">

                {/* Header */}

                <div className="relative mb-8 overflow-hidden rounded-3xl bg-gradient-to-r from-[#101d46] via-[#1d3e83] to-[#5142a5] p-7 text-white shadow-xl shadow-blue-900/15 sm:p-10">

                    <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full border-[35px] border-white/5" />
                    <div className="pointer-events-none absolute -bottom-32 right-40 h-72 w-72 rounded-full bg-blue-400/10 blur-3xl" />

                    <div className="relative flex flex-col justify-between gap-7 md:flex-row md:items-center">

                        <div>
                            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold tracking-wider text-blue-100">
                                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                                CLIENT MANAGEMENT
                            </div>

                            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                                My Clients
                            </h1>

                            <p className="mt-3 max-w-lg text-sm leading-6 text-blue-100 sm:text-base">
                                Manage your client relationships, contact details and business connections.
                            </p>

                            <div className="mt-6 flex flex-wrap gap-5 text-sm text-blue-100">
                                <span>
                                    <strong className="text-white">{clients.length}</strong> Total Clients
                                </span>
                                <span>
                                    <strong className="text-white">{activeCount}</strong> Active
                                </span>
                                <span>
                                    <strong className="text-white">{companyCount}</strong> Companies
                                </span>
                            </div>
                        </div>

                        <button
                            onClick={() => {
                                setForm(initialForm);
                                setEditingClient(null);
                                setShowForm(true);
                            }}
                            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-blue-800 shadow-lg transition hover:-translate-y-1 hover:bg-blue-50 hover:shadow-xl active:translate-y-0"
                        >
                            <span className="text-xl">+</span>
                            Add New Client
                        </button>

                    </div>
                </div>

                {/* Statistics */}

                <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

                    <div className="group relative overflow-hidden rounded-2xl border border-blue-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
                        <div className="absolute right-0 top-0 h-24 w-24 rounded-bl-full bg-blue-50 transition group-hover:scale-125" />

                        <div className="relative flex items-center justify-between">
                            <div>
                                <p className="text-sm font-semibold text-slate-500">Total Clients</p>
                                <h2 className="mt-3 text-3xl font-extrabold text-slate-800">{clients.length}</h2>
                                <p className="mt-2 text-xs text-slate-400">All registered clients</p>
                            </div>

                            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 text-2xl text-blue-700">
                                ♙
                            </div>
                        </div>

                        <div className="absolute bottom-0 left-0 h-1 w-full bg-blue-500" />
                    </div>

                    <div className="group relative overflow-hidden rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
                        <div className="absolute right-0 top-0 h-24 w-24 rounded-bl-full bg-emerald-50 transition group-hover:scale-125" />

                        <div className="relative flex items-center justify-between">
                            <div>
                                <p className="text-sm font-semibold text-slate-500">Active Clients</p>
                                <h2 className="mt-3 text-3xl font-extrabold text-emerald-600">{activeCount}</h2>
                                <p className="mt-2 text-xs text-slate-400">Currently active clients</p>
                            </div>

                            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-2xl text-emerald-700">
                                ✓
                            </div>
                        </div>

                        <div className="absolute bottom-0 left-0 h-1 w-full bg-emerald-500" />
                    </div>

                    <div className="group relative overflow-hidden rounded-2xl border border-rose-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
                        <div className="absolute right-0 top-0 h-24 w-24 rounded-bl-full bg-rose-50 transition group-hover:scale-125" />

                        <div className="relative flex items-center justify-between">
                            <div>
                                <p className="text-sm font-semibold text-slate-500">Inactive Clients</p>
                                <h2 className="mt-3 text-3xl font-extrabold text-rose-600">{inactiveCount}</h2>
                                <p className="mt-2 text-xs text-slate-400">Currently inactive clients</p>
                            </div>

                            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-100 text-2xl text-rose-700">
                                ◷
                            </div>
                        </div>

                        <div className="absolute bottom-0 left-0 h-1 w-full bg-rose-500" />
                    </div>

                    <div className="group relative overflow-hidden rounded-2xl border border-violet-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
                        <div className="absolute right-0 top-0 h-24 w-24 rounded-bl-full bg-violet-50 transition group-hover:scale-125" />

                        <div className="relative flex items-center justify-between">
                            <div>
                                <p className="text-sm font-semibold text-slate-500">Companies</p>
                                <h2 className="mt-3 text-3xl font-extrabold text-violet-700">{companyCount}</h2>
                                <p className="mt-2 text-xs text-slate-400">Business client accounts</p>
                            </div>

                            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-100 text-2xl text-violet-700">
                                ▦
                            </div>
                        </div>

                        <div className="absolute bottom-0 left-0 h-1 w-full bg-violet-500" />
                    </div>

                </div>

                {/* Search and Filters */}

                <div className="mb-8 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">

                    <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                        <div>
                            <h2 className="font-bold text-slate-800">Find Your Clients</h2>
                            <p className="mt-1 text-xs text-slate-400">
                                Search by name, company, email or phone
                            </p>
                        </div>

                        <button
                            onClick={() => {
                                setSearch("");
                                setStatusFilter("All");
                            }}
                            className="text-left text-xs font-semibold text-blue-600 hover:text-blue-800 sm:text-right"
                        >
                            Clear filters
                        </button>
                    </div>

                    <div className="grid grid-cols-1 gap-3 md:grid-cols-3">

                        <div className="relative md:col-span-2">
                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg text-slate-400">
                                ⌕
                            </span>

                            <input
                                type="text"
                                placeholder="Search clients..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className={`${inputStyle} pl-11`}
                            />
                        </div>

                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className={inputStyle}
                        >
                            <option value="All">All Statuses</option>
                            <option value="Active">Active</option>
                            <option value="Inactive">Inactive</option>
                        </select>

                    </div>
                </div>

                {/* Client Collection */}

                <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                    <div>
                        <h2 className="text-xl font-extrabold text-slate-800">
                            Your Client Collection
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            Showing {filteredClients.length} of {clients.length} clients
                        </p>
                    </div>

                    <div className="rounded-full bg-blue-100 px-4 py-2 text-xs font-bold text-blue-700">
                        {activeCount} Active Relationships
                    </div>
                </div>

                {/* Client Cards */}

                {loading ? (

                    <div className="rounded-2xl border border-slate-200 bg-white py-24 text-center shadow-sm">
                        <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />

                        <p className="mt-4 text-sm font-semibold text-slate-500">
                            Loading your clients...
                        </p>
                    </div>

                ) : filteredClients.length > 0 ? (

                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">

                        {filteredClients.map((client, index) => (

                            <div
                                key={client._id}
                                className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition duration-300 hover:-translate-y-1.5 hover:shadow-xl hover:shadow-blue-900/10"
                            >

                                <div className={`h-1.5 bg-gradient-to-r ${avatarColors[index % avatarColors.length]}`} />

                                <div className="p-6">

                                    <div className="flex items-start justify-between gap-3">

                                        <div className="flex min-w-0 items-center gap-3">

                                            <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${avatarColors[index % avatarColors.length]} text-xl font-extrabold text-white shadow-lg`}>
                                                {client.clientName?.charAt(0)?.toUpperCase() || "C"}
                                            </div>

                                            <div className="min-w-0">
                                                <h3 className="truncate text-lg font-extrabold text-slate-800 transition group-hover:text-blue-700">
                                                    {client.clientName}
                                                </h3>

                                                <p className="mt-1 truncate text-sm text-slate-500">
                                                    {client.companyName || client.clientType}
                                                </p>
                                            </div>

                                        </div>

                                        <span className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-bold ${statusStyle(client.status)}`}>
                                            {client.status}
                                        </span>

                                    </div>

                                    <div className="mt-6 space-y-4 rounded-xl bg-gradient-to-br from-slate-50 to-blue-50/60 p-4">

                                        <div className="flex items-start gap-3">
                                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-sm text-blue-700 shadow-sm">
                                                @
                                            </span>

                                            <div className="min-w-0">
                                                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Email Address</p>
                                                <p className="mt-1 break-all text-sm font-semibold text-slate-700">
                                                    {client.email || "Not provided"}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-start gap-3">
                                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-sm text-emerald-700 shadow-sm">
                                                ☎
                                            </span>

                                            <div className="min-w-0">
                                                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Phone Number</p>
                                                <p className="mt-1 text-sm font-semibold text-slate-700">
                                                    {client.phone || "Not provided"}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-start gap-3">
                                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-sm text-violet-700 shadow-sm">
                                                ◈
                                            </span>

                                            <div className="min-w-0">
                                                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Address</p>
                                                <p className="mt-1 text-sm font-semibold leading-5 text-slate-700">
                                                    {client.address || "Not provided"}
                                                </p>
                                            </div>
                                        </div>

                                    </div>

                                    <div className="mt-5 flex items-center justify-between">
                                        <div>
                                            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                                                Client Type
                                            </p>

                                            <p className="mt-1 text-sm font-bold text-slate-700">
                                                {client.clientType}
                                            </p>
                                        </div>

                                        <span className={`rounded-lg px-3 py-2 text-xs font-bold ${
                                            client.clientType === "Company"
                                                ? "bg-violet-50 text-violet-700"
                                                : "bg-blue-50 text-blue-700"
                                        }`}>
                                            {client.clientType === "Company" ? "Business Account" : "Personal Account"}
                                        </span>
                                    </div>

                                    {client.notes && (
                                        <div className="mt-5 rounded-xl border-l-4 border-amber-400 bg-amber-50/70 p-4">
                                            <p className="text-[10px] font-bold uppercase tracking-widest text-amber-700">
                                                Notes
                                            </p>

                                            <p className="mt-2 text-sm leading-6 text-slate-600">
                                                {client.notes}
                                            </p>
                                        </div>
                                    )}

                                    <div className="mt-6 flex gap-3 border-t border-slate-100 pt-5">

                                        <button
                                            onClick={() => editClient(client)}
                                            className="flex-1 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-3 text-sm font-bold text-white shadow-md shadow-blue-600/20 transition hover:-translate-y-0.5 hover:shadow-lg"
                                        >
                                            Edit Client
                                        </button>

                                        <button
                                            onClick={() => deleteClient(client._id)}
                                            className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-bold text-rose-600 transition hover:bg-rose-100"
                                        >
                                            Delete
                                        </button>

                                    </div>

                                </div>
                            </div>

                        ))}

                    </div>

                ) : (

                    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white px-6 py-20 text-center shadow-sm">

                        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-blue-100 to-violet-100 text-4xl text-blue-700">
                            ♙
                        </div>

                        <h3 className="mt-6 text-2xl font-extrabold text-slate-800">
                            {clients.length === 0 ? "Your client list is ready!" : "No matching clients"}
                        </h3>

                        <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-500">
                            {clients.length === 0
                                ? "Add your first client to start managing contact information and business relationships."
                                : "Try adjusting your search or status filter to find the client you're looking for."}
                        </p>

                        {clients.length === 0 ? (
                            <button
                                onClick={() => {
                                    setForm(initialForm);
                                    setEditingClient(null);
                                    setShowForm(true);
                                }}
                                className="mt-7 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:-translate-y-1"
                            >
                                + Add Your First Client
                            </button>
                        ) : (
                            <button
                                onClick={() => {
                                    setSearch("");
                                    setStatusFilter("All");
                                }}
                                className="mt-7 rounded-xl bg-blue-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-blue-700"
                            >
                                Clear Filters
                            </button>
                        )}

                    </div>

                )}

                {/* Add / Edit Client Modal */}

                {showForm && (

                    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#10172e]/70 p-4 backdrop-blur-md">

                        <div className="my-auto w-full max-w-2xl overflow-hidden rounded-3xl bg-white shadow-2xl shadow-black/30">

                            <div className="relative overflow-hidden bg-gradient-to-r from-[#14234f] via-[#244a9b] to-[#5745aa] px-6 py-7 text-white sm:px-9">

                                <div className="absolute -right-10 -top-20 h-48 w-48 rounded-full border-[25px] border-white/10" />

                                <div className="relative flex items-center justify-between">

                                    <div>
                                        <span className="text-xs font-bold uppercase tracking-[0.2em] text-blue-200">
                                            Client Management
                                        </span>

                                        <h2 className="mt-2 text-2xl font-extrabold">
                                            {editingClient ? "Edit Client" : "Add New Client"}
                                        </h2>

                                        <p className="mt-2 text-sm text-blue-100">
                                            Enter the client details below.
                                        </p>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={resetForm}
                                        className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-2xl text-white transition hover:bg-white/20"
                                    >
                                        ×
                                    </button>

                                </div>
                            </div>

                            <form
                                onSubmit={handleSubmit}
                                className="max-h-[70vh] space-y-6 overflow-y-auto px-6 py-7 sm:px-9"
                            >

                                {/* Basic Details */}

                                <div>
                                    <h3 className="mb-4 flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-blue-800">
                                        <span className="h-5 w-1 rounded-full bg-blue-600" />
                                        Basic Information
                                    </h3>

                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                                        <div>
                                            <label className="mb-2 block text-sm font-bold text-slate-700">
                                                Client Name *
                                            </label>

                                            <input
                                                name="clientName"
                                                value={form.clientName}
                                                onChange={handleChange}
                                                required
                                                className={inputStyle}
                                                placeholder="Enter client name"
                                            />
                                        </div>

                                        <div>
                                            <label className="mb-2 block text-sm font-bold text-slate-700">
                                                Company Name
                                            </label>

                                            <input
                                                name="companyName"
                                                value={form.companyName}
                                                onChange={handleChange}
                                                className={inputStyle}
                                                placeholder="Enter company name"
                                            />
                                        </div>

                                        <div>
                                            <label className="mb-2 block text-sm font-bold text-slate-700">
                                                Email Address
                                            </label>

                                            <input
                                                type="email"
                                                name="email"
                                                value={form.email}
                                                onChange={handleChange}
                                                className={inputStyle}
                                                placeholder="client@example.com"
                                            />
                                        </div>

                                        <div>
                                            <label className="mb-2 block text-sm font-bold text-slate-700">
                                                Phone Number
                                            </label>

                                            <input
                                                type="tel"
                                                name="phone"
                                                value={form.phone}
                                                onChange={handleChange}
                                                className={inputStyle}
                                                placeholder="Enter phone number"
                                            />
                                        </div>

                                    </div>
                                </div>

                                {/* Client Settings */}

                                <div className="border-t border-slate-100 pt-6">

                                    <h3 className="mb-4 flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-blue-800">
                                        <span className="h-5 w-1 rounded-full bg-violet-500" />
                                        Client Settings
                                    </h3>

                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                                        <div>
                                            <label className="mb-2 block text-sm font-bold text-slate-700">
                                                Client Type
                                            </label>

                                            <select
                                                name="clientType"
                                                value={form.clientType}
                                                onChange={handleChange}
                                                className={inputStyle}
                                            >
                                                <option value="Individual">Individual</option>
                                                <option value="Company">Company</option>
                                            </select>
                                        </div>

                                        {editingClient && (
                                            <div>
                                                <label className="mb-2 block text-sm font-bold text-slate-700">
                                                    Client Status
                                                </label>

                                                <select
                                                    name="status"
                                                    value={form.status}
                                                    onChange={handleChange}
                                                    className={inputStyle}
                                                >
                                                    <option value="Active">Active</option>
                                                    <option value="Inactive">Inactive</option>
                                                </select>
                                            </div>
                                        )}

                                    </div>
                                </div>

                                {/* Additional Information */}

                                <div className="border-t border-slate-100 pt-6">

                                    <h3 className="mb-4 flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-blue-800">
                                        <span className="h-5 w-1 rounded-full bg-emerald-500" />
                                        Additional Information
                                    </h3>

                                    <div className="space-y-4">

                                        <div>
                                            <label className="mb-2 block text-sm font-bold text-slate-700">
                                                Address
                                            </label>

                                            <textarea
                                                name="address"
                                                value={form.address}
                                                onChange={handleChange}
                                                rows="2"
                                                className={inputStyle}
                                                placeholder="Enter client address"
                                            />
                                        </div>

                                        <div>
                                            <label className="mb-2 block text-sm font-bold text-slate-700">
                                                Notes
                                            </label>

                                            <textarea
                                                name="notes"
                                                value={form.notes}
                                                onChange={handleChange}
                                                rows="3"
                                                className={inputStyle}
                                                placeholder="Additional information about this client..."
                                            />
                                        </div>

                                    </div>
                                </div>

                                {/* Form Actions */}

                                <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:justify-end">

                                    <button
                                        type="button"
                                        onClick={resetForm}
                                        className="rounded-xl border border-slate-200 px-6 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-100"
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        type="submit"
                                        className="rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-7 py-3 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:-translate-y-0.5 hover:shadow-xl"
                                    >
                                        {editingClient ? "Save Changes" : "Create Client"}
                                    </button>

                                </div>

                            </form>
                        </div>
                    </div>
                )}

            </div>
        </div>
    );
};

export default Clients;