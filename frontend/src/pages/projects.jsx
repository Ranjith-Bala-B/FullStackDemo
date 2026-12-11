import { useEffect, useState } from "react";
import API from "../components/api";

function Projects() {
    const [projects, setProjects] = useState([]);
    const [teamMembers, setTeamMembers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingProject, setEditingProject] = useState(null);
    const [search, setSearch] = useState("");
    const [memberSearch, setMemberSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [priorityFilter, setPriorityFilter] = useState("All");

    const initialForm = {
        name: "",
        description: "",
        category: "",
        clientName: "",
        progress: 0,
        startDate: "",
        deadline: "",
        priority: "Medium",
        status: "Planning",
        technologies: "",
        githubUrl: "",
        liveDemoUrl: "",
        teamMembers: []
    };

    const [form, setForm] = useState(initialForm);
    const token = localStorage.getItem("token");

    const headers = {
        Authorization: `Bearer ${token}`
    };

    const resetForm = () => {
        setForm(initialForm);
        setEditingProject(null);
        setMemberSearch("");
    };

    const closeForm = () => {
        setShowForm(false);
        resetForm();
    };

    const getProjects = async () => {
        try {
            const response = await API.get("/api/projects/myprojects", {
                headers
            });

            if (response.data.success) {
                setProjects(response.data.data);
            }
        } catch (error) {
            console.log(error.response?.data || error.message);
        } finally {
            setLoading(false);
        }
    };

    const getTeamMembers = async () => {
        try {
            const response = await API.get("/api/team/myteam", {
                headers
            });

            if (response.data.success) {
                setTeamMembers(
                    response.data.data.filter(
                        (member) => member.status === "Active"
                    )
                );
            }
        } catch (error) {
            console.log(error.response?.data || error.message);
        }
    };

    useEffect(() => {
        getProjects();
        getTeamMembers();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm({
            ...form,
            [name]: value
        });
    };

    const handleTeamMemberChange = (memberId) => {
        setForm((previousForm) => {
            const isSelected = previousForm.teamMembers.includes(memberId);

            return {
                ...previousForm,
                teamMembers: isSelected
                    ? previousForm.teamMembers.filter(
                        (id) => id !== memberId
                    )
                    : [...previousForm.teamMembers, memberId]
            };
        });
    };

    const createProject = async (e) => {
        e.preventDefault();

        if (new Date(form.deadline) < new Date(form.startDate)) {
            alert("Deadline cannot be before start date");
            return;
        }

        try {
            const response = await API.post(
                "/api/projects/create",
                {
                    ...form,
                    progress: Number(form.progress)
                },
                {
                    headers
                }
            );

            if (response.data.success) {
                closeForm();
                await getProjects();
            }
        } catch (error) {
            console.log(error.response?.data || error.message);
            alert(error.response?.data?.message || "Unable to create project");
        }
    };

    const editProject = (project) => {
        setEditingProject(project);
        setMemberSearch("");

        setForm({
            name: project.name || "",
            description: project.description || "",
            category: project.category || "",
            clientName: project.clientName || "",
            progress: project.progress ?? 0,
            startDate: project.startDate
                ? new Date(project.startDate).toISOString().split("T")[0]
                : "",
            deadline: project.deadline
                ? new Date(project.deadline).toISOString().split("T")[0]
                : "",
            priority: project.priority || "Medium",
            status: project.status || "Planning",
            technologies: project.technologies || "",
            githubUrl: project.githubUrl || "",
            liveDemoUrl: project.liveDemoUrl || "",
            teamMembers: project.teamMembers?.map((member) =>
                typeof member === "object" ? member._id : member
            ) || []
        });

        setShowForm(true);
    };

    const updateProject = async (e) => {
        e.preventDefault();

        if (new Date(form.deadline) < new Date(form.startDate)) {
            alert("Deadline cannot be before start date");
            return;
        }

        try {
            const response = await API.put(
                `/api/projects/update/${editingProject._id}`,
                {
                    ...form,
                    progress: Number(form.progress)
                },
                {
                    headers
                }
            );

            if (response.data.success) {
                closeForm();
                await getProjects();
            }
        } catch (error) {
            console.log(error.response?.data || error.message);
            alert(error.response?.data?.message || "Unable to update project");
        }
    };

    const deleteProject = async (id) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this project?"
        );

        if (!confirmDelete) return;

        try {
            const response = await API.delete(
                `/api/projects/delete/${id}`,
                {
                    headers
                }
            );

            if (response.data.success) {
                setProjects((previousProjects) =>
                    previousProjects.filter((project) => project._id !== id)
                );
            }
        } catch (error) {
            console.log(error.response?.data || error.message);
            alert(error.response?.data?.message || "Unable to delete project");
        }
    };

    const filteredProjects = projects.filter((project) => {
        const searchText = search.toLowerCase();

        const matchesSearch =
            project.name?.toLowerCase().includes(searchText) ||
            project.description?.toLowerCase().includes(searchText) ||
            project.clientName?.toLowerCase().includes(searchText);

        const matchesStatus =
            statusFilter === "All" || project.status === statusFilter;

        const matchesPriority =
            priorityFilter === "All" || project.priority === priorityFilter;

        return matchesSearch && matchesStatus && matchesPriority;
    });

    const filteredTeamMembers = teamMembers.filter((member) => {
        const memberId =
            member.memberUserId?._id || member.memberUserId;

        const searchText = memberSearch.toLowerCase().trim();

        const matchesSearch =
            member.name?.toLowerCase().includes(searchText) ||
            member.email?.toLowerCase().includes(searchText) ||
            member.role?.toLowerCase().includes(searchText) ||
            member.department?.toLowerCase().includes(searchText);

        return (
            !form.teamMembers.includes(memberId) &&
            matchesSearch
        );
    });

    const selectedTeamMembers = teamMembers.filter((member) => {
        const memberId =
            member.memberUserId?._id || member.memberUserId;

        return form.teamMembers.includes(memberId);
    });

    const statusStyle = (status) => {
        const styles = {
            "Completed": "bg-emerald-50 text-emerald-700 border-emerald-200",
            "In Progress": "bg-blue-50 text-blue-700 border-blue-200",
            "On Hold": "bg-rose-50 text-rose-700 border-rose-200",
            "Planning": "bg-amber-50 text-amber-700 border-amber-200"
        };

        return styles[status] || "bg-slate-100 text-slate-600 border-slate-200";
    };

    const priorityStyle = (priority) => {
        const styles = {
            High: "bg-rose-50 text-rose-600",
            Medium: "bg-amber-50 text-amber-600",
            Low: "bg-emerald-50 text-emerald-600"
        };

        return styles[priority] || "bg-slate-100 text-slate-500";
    };

    const inputStyle =
        "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100";

    const completedCount = projects.filter(
        (p) => p.status === "Completed"
    ).length;

    const activeCount = projects.filter(
        (p) => p.status === "In Progress"
    ).length;

    const holdCount = projects.filter(
        (p) => p.status === "On Hold"
    ).length;

    const averageProgress = projects.length
        ? Math.round(
            projects.reduce((total, project) => {
                return total + Number(project.progress || 0);
            }, 0) / projects.length
        )
        : 0;

    return (
        <div className="min-h-screen bg-[#f1f4fb] px-4 py-7 sm:px-6 lg:px-10">

            <div className="mx-auto max-w-7xl">

                <div className="relative mb-8 overflow-hidden rounded-3xl bg-gradient-to-r from-[#101d46] via-[#1d3e83] to-[#5142a5] p-7 text-white shadow-xl shadow-blue-900/15 sm:p-10">

                    <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full border-[35px] border-white/5" />
                    <div className="pointer-events-none absolute -bottom-32 right-40 h-72 w-72 rounded-full bg-blue-400/10 blur-3xl" />

                    <div className="relative flex flex-col justify-between gap-7 md:flex-row md:items-center">

                        <div>
                            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold tracking-wider text-blue-100">
                                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                                PROJECT WORKSPACE
                            </div>

                            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                                My Projects
                            </h1>

                            <p className="mt-3 max-w-lg text-sm leading-6 text-blue-100 sm:text-base">
                                Plan, organize and track all your projects from one place.
                            </p>

                            <div className="mt-6 flex flex-wrap gap-5 text-sm text-blue-100">
                                <span>
                                    <strong className="text-white">{projects.length}</strong> Total Projects
                                </span>
                                <span>
                                    <strong className="text-white">{activeCount}</strong> Active
                                </span>
                                <span>
                                    <strong className="text-white">{completedCount}</strong> Completed
                                </span>
                            </div>
                        </div>

                        <button
                            onClick={() => {
                                resetForm();
                                setShowForm(true);
                            }}
                            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-blue-800 shadow-lg transition hover:-translate-y-1 hover:bg-blue-50 hover:shadow-xl active:translate-y-0"
                        >
                            <span className="text-xl">+</span>
                            Create New Project
                        </button>

                    </div>
                </div>

                <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

                    <div className="group relative overflow-hidden rounded-2xl border border-blue-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
                        <div className="absolute right-0 top-0 h-24 w-24 rounded-bl-full bg-blue-50 transition group-hover:scale-125" />
                        <div className="relative flex items-center justify-between">
                            <div>
                                <p className="text-sm font-semibold text-slate-500">Total Projects</p>
                                <h2 className="mt-3 text-3xl font-extrabold text-slate-800">{projects.length}</h2>
                                <p className="mt-2 text-xs text-slate-400">All registered projects</p>
                            </div>
                            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 text-2xl text-blue-700">
                                ▦
                            </div>
                        </div>
                        <div className="absolute bottom-0 left-0 h-1 w-full bg-blue-500" />
                    </div>

                    <div className="group relative overflow-hidden rounded-2xl border border-violet-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
                        <div className="absolute right-0 top-0 h-24 w-24 rounded-bl-full bg-violet-50 transition group-hover:scale-125" />
                        <div className="relative flex items-center justify-between">
                            <div>
                                <p className="text-sm font-semibold text-slate-500">In Progress</p>
                                <h2 className="mt-3 text-3xl font-extrabold text-violet-700">{activeCount}</h2>
                                <p className="mt-2 text-xs text-slate-400">Currently active projects</p>
                            </div>
                            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-100 text-2xl text-violet-700">
                                ◷
                            </div>
                        </div>
                        <div className="absolute bottom-0 left-0 h-1 w-full bg-violet-500" />
                    </div>

                    <div className="group relative overflow-hidden rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
                        <div className="absolute right-0 top-0 h-24 w-24 rounded-bl-full bg-emerald-50 transition group-hover:scale-125" />
                        <div className="relative flex items-center justify-between">
                            <div>
                                <p className="text-sm font-semibold text-slate-500">Completed</p>
                                <h2 className="mt-3 text-3xl font-extrabold text-emerald-600">{completedCount}</h2>
                                <p className="mt-2 text-xs text-slate-400">Successfully finished</p>
                            </div>
                            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-2xl text-emerald-700">
                                ✓
                            </div>
                        </div>
                        <div className="absolute bottom-0 left-0 h-1 w-full bg-emerald-500" />
                    </div>

                    <div className="group relative overflow-hidden rounded-2xl border border-amber-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
                        <div className="absolute right-0 top-0 h-24 w-24 rounded-bl-full bg-amber-50 transition group-hover:scale-125" />
                        <div className="relative flex items-center justify-between">
                            <div>
                                <p className="text-sm font-semibold text-slate-500">Average Progress</p>
                                <h2 className="mt-3 text-3xl font-extrabold text-amber-600">{averageProgress}%</h2>
                                <p className="mt-2 text-xs text-slate-400">Across all projects</p>
                            </div>
                            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-2xl text-amber-700">
                                ↗
                            </div>
                        </div>
                        <div className="absolute bottom-0 left-0 h-1 w-full bg-amber-500" />
                    </div>

                </div>

                <div className="mb-8 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">

                    <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                        <div>
                            <h2 className="font-bold text-slate-800">Find Your Projects</h2>
                            <p className="mt-1 text-xs text-slate-400">Search and filter your workspace</p>
                        </div>
                        <button
                            onClick={() => {
                                setSearch("");
                                setStatusFilter("All");
                                setPriorityFilter("All");
                            }}
                            className="text-left text-xs font-semibold text-blue-600 hover:text-blue-800 sm:text-right"
                        >
                            Clear all filters
                        </button>
                    </div>

                    <div className="grid grid-cols-1 gap-3 md:grid-cols-3">

                        <div className="relative">
                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg text-slate-400">⌕</span>
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search projects or clients..."
                                className={`${inputStyle} pl-11`}
                            />
                        </div>

                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className={inputStyle}
                        >
                            <option value="All">All Statuses</option>
                            <option value="Planning">Planning</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Completed">Completed</option>
                            <option value="On Hold">On Hold</option>
                        </select>

                        <select
                            value={priorityFilter}
                            onChange={(e) => setPriorityFilter(e.target.value)}
                            className={inputStyle}
                        >
                            <option value="All">All Priorities</option>
                            <option value="Low">Low</option>
                            <option value="Medium">Medium</option>
                            <option value="High">High</option>
                        </select>

                    </div>
                </div>

                <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                    <div>
                        <h2 className="text-xl font-extrabold text-slate-800">Your Project Collection</h2>
                        <p className="mt-1 text-sm text-slate-500">
                            Showing {filteredProjects.length} of {projects.length} projects
                        </p>
                    </div>

                    <div className="rounded-full bg-blue-100 px-4 py-2 text-xs font-bold text-blue-700">
                        {averageProgress}% Average Completion
                    </div>
                </div>

                {loading ? (

                    <div className="rounded-2xl border border-slate-200 bg-white py-24 text-center shadow-sm">
                        <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
                        <p className="mt-4 text-sm font-semibold text-slate-500">Loading your projects...</p>
                    </div>

                ) : filteredProjects.length > 0 ? (

                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">

                        {filteredProjects.map((project, index) => {

                            const progress = Math.min(100, Math.max(0, Number(project.progress) || 0));

                            const cardColors = [
                                "from-blue-500 to-indigo-600",
                                "from-violet-500 to-purple-600",
                                "from-cyan-500 to-blue-600",
                                "from-emerald-500 to-teal-600",
                                "from-orange-500 to-rose-500",
                                "from-indigo-500 to-blue-700"
                            ];

                            return (
                                <div
                                    key={project._id}
                                    className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition duration-300 hover:-translate-y-1.5 hover:shadow-xl hover:shadow-blue-900/10"
                                >

                                    <div className={`h-1.5 bg-gradient-to-r ${cardColors[index % cardColors.length]}`} />

                                    <div className="p-6">

                                        <div className="mb-5 flex items-center justify-between gap-2">
                                            <span className={`rounded-full border px-3 py-1.5 text-xs font-bold ${statusStyle(project.status)}`}>
                                                {project.status}
                                            </span>

                                            <span className={`rounded-full px-3 py-1.5 text-xs font-bold ${priorityStyle(project.priority)}`}>
                                                {project.priority} Priority
                                            </span>
                                        </div>

                                        <h3 className="line-clamp-1 text-xl font-extrabold text-slate-800 transition group-hover:text-blue-700">
                                            {project.name}
                                        </h3>

                                        <p className="mt-2 min-h-[48px] text-sm leading-6 text-slate-500">
                                            {project.description || "No description provided."}
                                        </p>

                                        <div className="mt-5 flex items-center gap-3 rounded-xl bg-gradient-to-r from-slate-50 to-blue-50/70 p-4">
                                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-lg text-blue-700 shadow-sm">
                                                ♙
                                            </div>
                                            <div className="min-w-0">
                                                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Client</p>
                                                <p className="mt-1 truncate text-sm font-bold text-slate-700">
                                                    {project.clientName || "Not specified"}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="mt-4">
                                            <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                                                Assigned Team Members
                                            </p>

                                            {project.teamMembers?.length > 0 ? (
                                                <div className="flex flex-wrap gap-2">
                                                    {project.teamMembers.map((member) => (
                                                        <span
                                                            key={member._id || member}
                                                            className="rounded-lg border border-blue-100 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700"
                                                        >
                                                            {typeof member === "object"
                                                                ? member.name
                                                                : "Team Member"}
                                                        </span>
                                                    ))}
                                                </div>
                                            ) : (
                                                <p className="text-xs text-slate-400">
                                                    No members assigned
                                                </p>
                                            )}
                                        </div>

                                        <div className="mt-6">
                                            <div className="mb-3 flex items-center justify-between">
                                                <p className="text-sm font-bold text-slate-700">Project Progress</p>
                                                <span className="text-lg font-extrabold text-blue-700">{progress}%</span>
                                            </div>

                                            <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                                                <div
                                                    className="h-full rounded-full bg-gradient-to-r from-blue-500 via-indigo-500 to-violet-500 transition-all duration-700"
                                                    style={{ width: `${progress}%` }}
                                                />
                                            </div>
                                        </div>

                                        <div className="mt-6 space-y-3 border-t border-slate-100 pt-5 text-sm">

                                            <div className="flex justify-between gap-3">
                                                <span className="text-slate-400">Category</span>
                                                <span className="text-right font-semibold text-slate-700">{project.category || "Not specified"}</span>
                                            </div>

                                            <div className="flex justify-between gap-3">
                                                <span className="text-slate-400">Start Date</span>
                                                <span className="font-semibold text-slate-700">
                                                    {new Date(project.startDate).toLocaleDateString("en-IN")}
                                                </span>
                                            </div>

                                            <div className="flex justify-between gap-3">
                                                <span className="text-slate-400">Deadline</span>
                                                <span className="font-semibold text-slate-700">
                                                    {new Date(project.deadline).toLocaleDateString("en-IN")}
                                                </span>
                                            </div>

                                            <div className="flex justify-between gap-3">
                                                <span className="text-slate-400">Technologies</span>
                                                <span className="max-w-[65%] text-right font-semibold text-slate-700">
                                                    {project.technologies || "Not specified"}
                                                </span>
                                            </div>

                                        </div>

                                        {(project.githubUrl || project.liveDemoUrl) && (
                                            <div className="mt-5 flex flex-wrap gap-3">
                                                {project.githubUrl && (
                                                    <a
                                                        href={project.githubUrl}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-200"
                                                    >
                                                        GitHub ↗
                                                    </a>
                                                )}

                                                {project.liveDemoUrl && (
                                                    <a
                                                        href={project.liveDemoUrl}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700 transition hover:bg-emerald-100"
                                                    >
                                                        Live Demo ↗
                                                    </a>
                                                )}
                                            </div>
                                        )}

                                        <div className="mt-6 flex gap-3 border-t border-slate-100 pt-5">
                                            <button
                                                onClick={() => editProject(project)}
                                                className="flex-1 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-3 text-sm font-bold text-white shadow-md shadow-blue-600/20 transition hover:-translate-y-0.5 hover:shadow-lg"
                                            >
                                                Edit Project
                                            </button>

                                            <button
                                                onClick={() => deleteProject(project._id)}
                                                className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-bold text-rose-600 transition hover:bg-rose-100"
                                            >
                                                Delete
                                            </button>
                                        </div>

                                    </div>
                                </div>
                            );
                        })}

                    </div>

                ) : (

                    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white px-6 py-20 text-center shadow-sm">
                        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-blue-100 to-violet-100 text-4xl text-blue-700">
                            ▦
                        </div>

                        <h3 className="mt-6 text-2xl font-extrabold text-slate-800">
                            {projects.length === 0 ? "Your workspace is ready!" : "No matching projects"}
                        </h3>

                        <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-500">
                            {projects.length === 0
                                ? "Create your first project and start tracking its progress, client details and deadlines."
                                : "Try adjusting your search or filters to find the project you're looking for."}
                        </p>

                        {projects.length === 0 ? (
                            <button
                                onClick={() => {
                                    resetForm();
                                    setShowForm(true);
                                }}
                                className="mt-7 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:-translate-y-1"
                            >
                                + Create Your First Project
                            </button>
                        ) : (
                            <button
                                onClick={() => {
                                    setSearch("");
                                    setStatusFilter("All");
                                    setPriorityFilter("All");
                                }}
                                className="mt-7 rounded-xl bg-blue-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-blue-700"
                            >
                                Clear Filters
                            </button>
                        )}
                    </div>

                )}

                {showForm && (

                    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#10172e]/70 p-4 backdrop-blur-md">

                        <div className="my-auto w-full max-w-3xl overflow-hidden rounded-3xl bg-white shadow-2xl shadow-black/30">

                            <div className="relative overflow-hidden bg-gradient-to-r from-[#14234f] via-[#244a9b] to-[#5745aa] px-6 py-7 text-white sm:px-9">
                                <div className="absolute -right-10 -top-20 h-48 w-48 rounded-full border-[25px] border-white/10" />

                                <div className="relative flex items-center justify-between">
                                    <div>
                                        <span className="text-xs font-bold uppercase tracking-[0.2em] text-blue-200">
                                            Project Workspace
                                        </span>
                                        <h2 className="mt-2 text-2xl font-extrabold">
                                            {editingProject ? "Edit Project" : "Create New Project"}
                                        </h2>
                                        <p className="mt-2 text-sm text-blue-100">
                                            Add and manage your project information.
                                        </p>
                                    </div>

                                    <button
                                        onClick={closeForm}
                                        className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-2xl text-white transition hover:bg-white/20"
                                    >
                                        ×
                                    </button>
                                </div>
                            </div>

                            <form
                                onSubmit={editingProject ? updateProject : createProject}
                                className="max-h-[70vh] space-y-7 overflow-y-auto px-6 py-7 sm:px-9"
                            >

                                <div>
                                    <h3 className="mb-4 flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-blue-800">
                                        <span className="h-5 w-1 rounded-full bg-blue-600" />
                                        Basic Information
                                    </h3>

                                    <div className="space-y-4">

                                        <div>
                                            <label className="mb-2 block text-sm font-bold text-slate-700">Project Name *</label>
                                            <input
                                                type="text"
                                                name="name"
                                                value={form.name}
                                                onChange={handleChange}
                                                required
                                                className={inputStyle}
                                                placeholder="Enter your project name"
                                            />
                                        </div>

                                        <div>
                                            <label className="mb-2 block text-sm font-bold text-slate-700">Description</label>
                                            <textarea
                                                name="description"
                                                value={form.description}
                                                onChange={handleChange}
                                                rows="3"
                                                className={inputStyle}
                                                placeholder="What is this project about?"
                                            />
                                        </div>

                                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                            <div>
                                                <label className="mb-2 block text-sm font-bold text-slate-700">Category</label>
                                                <input
                                                    type="text"
                                                    name="category"
                                                    value={form.category}
                                                    onChange={handleChange}
                                                    className={inputStyle}
                                                    placeholder="AI/ML, Web Development..."
                                                />
                                            </div>

                                            <div>
                                                <label className="mb-2 block text-sm font-bold text-slate-700">Client Name</label>
                                                <input
                                                    type="text"
                                                    name="clientName"
                                                    value={form.clientName}
                                                    onChange={handleChange}
                                                    className={inputStyle}
                                                    placeholder="Enter client name"
                                                />
                                            </div>
                                        </div>

                                        <div>
                                            <label className="mb-2 block text-sm font-bold text-slate-700">Technologies</label>
                                            <input
                                                type="text"
                                                name="technologies"
                                                value={form.technologies}
                                                onChange={handleChange}
                                                className={inputStyle}
                                                placeholder="React, Node.js, MongoDB..."
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="border-t border-slate-100 pt-6">
                                    <h3 className="mb-4 flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-blue-800">
                                        <span className="h-5 w-1 rounded-full bg-violet-500" />
                                        Project Tracking
                                    </h3>

                                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                                        <div>
                                            <label className="mb-2 block text-sm font-bold text-slate-700">Progress (%)</label>
                                            <div className="flex items-center gap-3">
                                                <input
                                                    type="number"
                                                    name="progress"
                                                    value={form.progress}
                                                    onChange={handleChange}
                                                    min="0"
                                                    max="100"
                                                    required
                                                    className={inputStyle}
                                                />
                                                <span className="font-bold text-slate-500">%</span>
                                            </div>

                                            <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-slate-100">
                                                <div
                                                    className="h-full rounded-full bg-gradient-to-r from-blue-500 to-violet-500 transition-all"
                                                    style={{
                                                        width: `${Math.min(100, Math.max(0, Number(form.progress) || 0))}%`
                                                    }}
                                                />
                                            </div>
                                            <p className="mt-2 text-xs text-slate-400">Enter a value between 0 and 100.</p>
                                        </div>

                                        <div>
                                            <label className="mb-2 block text-sm font-bold text-slate-700">Priority</label>
                                            <select
                                                name="priority"
                                                value={form.priority}
                                                onChange={handleChange}
                                                className={inputStyle}
                                            >
                                                <option value="Low">Low</option>
                                                <option value="Medium">Medium</option>
                                                <option value="High">High</option>
                                            </select>
                                        </div>

                                        {editingProject && (
                                            <div className="sm:col-span-2">
                                                <label className="mb-2 block text-sm font-bold text-slate-700">Project Status</label>
                                                <select
                                                    name="status"
                                                    value={form.status}
                                                    onChange={handleChange}
                                                    className={inputStyle}
                                                >
                                                    <option value="Planning">Planning</option>
                                                    <option value="In Progress">In Progress</option>
                                                    <option value="Completed">Completed</option>
                                                    <option value="On Hold">On Hold</option>
                                                </select>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div className="border-t border-slate-100 pt-6">
                                    <h3 className="mb-4 flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-blue-800">
                                        <span className="h-5 w-1 rounded-full bg-emerald-500" />
                                        Project Timeline
                                    </h3>

                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                        <div>
                                            <label className="mb-2 block text-sm font-bold text-slate-700">Start Date *</label>
                                            <input
                                                type="date"
                                                name="startDate"
                                                value={form.startDate}
                                                onChange={handleChange}
                                                required
                                                className={inputStyle}
                                            />
                                        </div>

                                        <div>
                                            <label className="mb-2 block text-sm font-bold text-slate-700">Deadline *</label>
                                            <input
                                                type="date"
                                                name="deadline"
                                                value={form.deadline}
                                                onChange={handleChange}
                                                min={form.startDate}
                                                required
                                                className={inputStyle}
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="border-t border-slate-100 pt-6">
                                    <h3 className="mb-4 flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-blue-800">
                                        <span className="h-5 w-1 rounded-full bg-cyan-500" />
                                        Assign Team Members
                                    </h3>

                                    <div className="space-y-4">

                                        <div>
                                            <input
                                                type="text"
                                                value={memberSearch}
                                                onChange={(e) => setMemberSearch(e.target.value)}
                                                placeholder="Search by name, email, role or department..."
                                                className={inputStyle}
                                            />
                                        </div>

                                        {selectedTeamMembers.length > 0 && (
                                            <div>
                                                <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                                                    Selected Members ({selectedTeamMembers.length})
                                                </p>

                                                <div className="flex flex-wrap gap-2">
                                                    {selectedTeamMembers.map((member) => {
                                                        const memberId =
                                                            member.memberUserId?._id || member.memberUserId;

                                                        return (
                                                            <span
                                                                key={member._id}
                                                                className="flex items-center gap-2 rounded-lg border border-blue-100 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700"
                                                            >
                                                                {member.name}

                                                                <button
                                                                    type="button"
                                                                    onClick={() => handleTeamMemberChange(memberId)}
                                                                    className="text-base font-bold leading-none text-blue-500 transition hover:text-red-600"
                                                                    aria-label={`Remove ${member.name}`}
                                                                >
                                                                    ×
                                                                </button>
                                                            </span>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        )}

                                        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">

                                            {teamMembers.length === 0 ? (

                                                <div className="p-5 text-center">
                                                    <p className="text-sm font-semibold text-slate-600">
                                                        No active team members found.
                                                    </p>
                                                    <p className="mt-1 text-xs text-slate-400">
                                                        Add team members from the Team page first.
                                                    </p>
                                                </div>

                                            ) : memberSearch.trim() === "" ? (

                                                <div className="p-5 text-center">
                                                    <p className="text-sm font-semibold text-slate-600">
                                                        Search for a team member
                                                    </p>
                                                    <p className="mt-1 text-xs text-slate-400">
                                                        Start typing a name, email, role or department to find members.
                                                    </p>
                                                </div>

                                            ) : filteredTeamMembers.length > 0 ? (

                                                <div className="max-h-56 overflow-y-auto">

                                                    {filteredTeamMembers.map((member) => {
                                                        const memberId =
                                                            member.memberUserId?._id || member.memberUserId;

                                                        return (
                                                            <button
                                                                type="button"
                                                                key={member._id}
                                                                onClick={() => handleTeamMemberChange(memberId)}
                                                                className="flex w-full items-center justify-between border-b border-slate-100 px-4 py-3 text-left transition last:border-0 hover:bg-blue-50"
                                                            >
                                                                <div className="min-w-0">
                                                                    <p className="truncate text-sm font-bold text-slate-800">
                                                                        {member.name}
                                                                    </p>

                                                                    <p className="mt-1 truncate text-xs text-slate-500">
                                                                        {member.email}
                                                                    </p>

                                                                    <p className="mt-1 text-xs text-slate-400">
                                                                        {member.role} · {member.department}
                                                                    </p>
                                                                </div>

                                                                <span className="ml-3 shrink-0 rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700">
                                                                    + Add
                                                                </span>
                                                            </button>
                                                        );
                                                    })}

                                                </div>

                                            ) : (

                                                <div className="p-5 text-center">
                                                    <p className="text-sm font-semibold text-slate-600">
                                                        No matching team members found.
                                                    </p>
                                                    <p className="mt-1 text-xs text-slate-400">
                                                        Try searching with another name or keyword.
                                                    </p>
                                                </div>

                                            )}

                                        </div>

                                        <p className="text-xs text-slate-400">
                                            Search and select multiple members. Click × on a selected member to remove them.
                                        </p>

                                    </div>
                                </div>

                                <div className="border-t border-slate-100 pt-6">
                                    <h3 className="mb-4 flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-blue-800">
                                        <span className="h-5 w-1 rounded-full bg-amber-500" />
                                        Project Links
                                    </h3>

                                    <div className="space-y-4">
                                        <div>
                                            <label className="mb-2 block text-sm font-bold text-slate-700">GitHub Repository URL</label>
                                            <input
                                                type="url"
                                                name="githubUrl"
                                                value={form.githubUrl}
                                                onChange={handleChange}
                                                className={inputStyle}
                                                placeholder="https://github.com/username/project"
                                            />
                                        </div>

                                        <div>
                                            <label className="mb-2 block text-sm font-bold text-slate-700">Live Demo URL</label>
                                            <input
                                                type="url"
                                                name="liveDemoUrl"
                                                value={form.liveDemoUrl}
                                                onChange={handleChange}
                                                className={inputStyle}
                                                placeholder="https://your-project.vercel.app"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:justify-end">
                                    <button
                                        type="button"
                                        onClick={closeForm}
                                        className="rounded-xl border border-slate-200 px-6 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-100"
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        type="submit"
                                        className="rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-7 py-3 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:-translate-y-0.5 hover:shadow-xl"
                                    >
                                        {editingProject ? "Save Changes" : "Create Project"}
                                    </button>
                                </div>

                            </form>
                        </div>
                    </div>
                )}

            </div>
        </div>
    );
}

export default Projects;