import { useEffect, useState } from "react";
import API from "../components/api";

function Tasks() {
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingTask, setEditingTask] = useState(null);

    const [form, setForm] = useState({
        title: "",
        description: "",
        priority: "Medium",
        status: "Pending",
        startDate: "",
        dueDate: "",
        estimatedHours: "",
        notes: ""
    });

    const token = localStorage.getItem("token");

    const resetForm = () => {
        setForm({
            title: "",
            description: "",
            priority: "Medium",
            status: "Pending",
            startDate: "",
            dueDate: "",
            estimatedHours: "",
            notes: ""
        });

        setEditingTask(null);
    };

    const closeForm = () => {
        setShowForm(false);
        resetForm();
    };

    const getTasks = async () => {
        try {
            const response = await API.get("/api/tasks/mytasks", {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            if (response.data.success === true) {
                setTasks(response.data.data);
            }
        } catch (error) {
            console.log(error.response?.data || error.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        getTasks();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm({
            ...form,
            [name]: value
        });
    };

    const createTask = async (e) => {
        e.preventDefault();

        if (new Date(form.dueDate) < new Date(form.startDate)) {
            alert("Due date cannot be before start date");
            return;
        }

        try {
            const response = await API.post(
                "/api/tasks/create",
                {
                    ...form,
                    status: "Pending",
                    estimatedHours: form.estimatedHours === ""
                        ? undefined
                        : Number(form.estimatedHours)
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (response.data.success === true) {
                closeForm();
                await getTasks();
            }
        } catch (error) {
            console.log(error.response?.data || error.message);
            alert(error.response?.data?.message || "Unable to create task");
        }
    };

    const editTask = (task) => {
        setEditingTask(task);

        setForm({
            title: task.title || "",
            description: task.description || "",
            priority: task.priority || "Medium",
            status: task.status || "Pending",
            startDate: task.startDate
                ? new Date(task.startDate).toISOString().split("T")[0]
                : "",
            dueDate: task.dueDate
                ? new Date(task.dueDate).toISOString().split("T")[0]
                : "",
            estimatedHours: task.estimatedHours ?? "",
            notes: task.notes || ""
        });

        setShowForm(true);
    };

    const updateTask = async (e) => {
        e.preventDefault();

        if (new Date(form.dueDate) < new Date(form.startDate)) {
            alert("Due date cannot be before start date");
            return;
        }

        try {
            const response = await API.put(
                `/api/tasks/update/${editingTask._id}`,
                {
                    ...form,
                    estimatedHours: form.estimatedHours === ""
                        ? undefined
                        : Number(form.estimatedHours)
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (response.data.success === true) {
                closeForm();
                await getTasks();
            }
        } catch (error) {
            console.log(error.response?.data || error.message);
            alert(error.response?.data?.message || "Unable to update task");
        }
    };

    const deleteTask = async (id) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this task?"
        );

        if (!confirmDelete) return;

        try {
            const response = await API.delete(
                `/api/tasks/delete/${id}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (response.data.success === true) {
                setTasks((previousTasks) =>
                    previousTasks.filter((task) => task._id !== id)
                );
            }
        } catch (error) {
            console.log(error.response?.data || error.message);
            alert(error.response?.data?.message || "Unable to delete task");
        }
    };

    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(
        (task) => task.status === "Completed"
    ).length;
    const pendingTasks = tasks.filter(
        (task) => task.status === "Pending"
    ).length;
    const inProgressTasks = tasks.filter(
        (task) => task.status === "In Progress"
    ).length;

    const getStatusStyle = (status) => {
        if (status === "Completed") {
            return "bg-emerald-100 text-emerald-700";
        }

        if (status === "In Progress") {
            return "bg-blue-100 text-blue-700";
        }

        return "bg-amber-100 text-amber-700";
    };

    const getPriorityStyle = (priority) => {
        if (priority === "High") {
            return "bg-red-50 text-red-600";
        }

        if (priority === "Low") {
            return "bg-green-50 text-green-700";
        }

        return "bg-orange-50 text-orange-700";
    };

    return (
        <div className="min-h-screen bg-[#f1f4fb] px-5 py-8 md:px-8">

            <div className="max-w-7xl mx-auto">

                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5 mb-8">

                    <div>
                        <p className="text-sm font-semibold text-blue-600 mb-2">
                            WORKSPACE / TASK MANAGEMENT
                        </p>

                        <h1 className="text-3xl font-bold text-gray-800">
                            My Tasks
                        </h1>

                        <p className="mt-2 text-sm text-gray-500">
                            Organize your work, track progress and meet deadlines.
                        </p>
                    </div>

                    <button
                        onClick={() => {
                            resetForm();
                            setShowForm(true);
                        }}
                        className="rounded-xl bg-gradient-to-r from-[#0b3b78] via-[#2563c7] to-[#6655d9] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-500/20 hover:shadow-xl hover:-translate-y-0.5 transition"
                    >
                        + Create Task
                    </button>

                </div>

                {/* Statistics */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">

                    <div className="bg-white rounded-2xl p-5 shadow-sm border border-blue-50">
                        <div className="flex justify-between items-center">
                            <div>
                                <p className="text-sm text-gray-500">
                                    Total Tasks
                                </p>
                                <h2 className="text-3xl font-bold text-gray-800 mt-2">
                                    {totalTasks}
                                </h2>
                            </div>
                            <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center text-xl font-bold">
                                T
                            </div>
                        </div>
                        <p className="text-xs text-blue-600 mt-4">
                            All assigned tasks
                        </p>
                    </div>

                    <div className="bg-white rounded-2xl p-5 shadow-sm border border-emerald-50">
                        <div className="flex justify-between items-center">
                            <div>
                                <p className="text-sm text-gray-500">
                                    Completed
                                </p>
                                <h2 className="text-3xl font-bold text-gray-800 mt-2">
                                    {completedTasks}
                                </h2>
                            </div>
                            <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center text-xl font-bold">
                                ✓
                            </div>
                        </div>
                        <p className="text-xs text-emerald-600 mt-4">
                            Successfully finished
                        </p>
                    </div>

                    <div className="bg-white rounded-2xl p-5 shadow-sm border border-amber-50">
                        <div className="flex justify-between items-center">
                            <div>
                                <p className="text-sm text-gray-500">
                                    Pending
                                </p>
                                <h2 className="text-3xl font-bold text-gray-800 mt-2">
                                    {pendingTasks}
                                </h2>
                            </div>
                            <div className="w-12 h-12 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center text-xl font-bold">
                                P
                            </div>
                        </div>
                        <p className="text-xs text-amber-600 mt-4">
                            Waiting to start
                        </p>
                    </div>

                    <div className="bg-white rounded-2xl p-5 shadow-sm border border-violet-50">
                        <div className="flex justify-between items-center">
                            <div>
                                <p className="text-sm text-gray-500">
                                    In Progress
                                </p>
                                <h2 className="text-3xl font-bold text-gray-800 mt-2">
                                    {inProgressTasks}
                                </h2>
                            </div>
                            <div className="w-12 h-12 rounded-xl bg-violet-100 text-violet-700 flex items-center justify-center text-xl font-bold">
                                ↗
                            </div>
                        </div>
                        <p className="text-xs text-violet-600 mt-4">
                            Currently working
                        </p>
                    </div>

                </div>

                {/* Task List Heading */}
                <div className="flex items-center justify-between mb-5">
                    <div>
                        <h2 className="text-xl font-bold text-gray-800">
                            All Tasks
                        </h2>
                        <p className="text-sm text-gray-500 mt-1">
                            Your task overview and details
                        </p>
                    </div>

                    <span className="bg-blue-50 text-blue-700 px-4 py-2 rounded-xl text-sm font-semibold">
                        {totalTasks} Tasks
                    </span>
                </div>

                {/* Tasks */}
                {loading ? (
                    <div className="bg-white rounded-2xl p-16 text-center shadow-sm">
                        <p className="text-gray-500 font-medium">
                            Loading tasks...
                        </p>
                    </div>
                ) : tasks.length > 0 ? (

                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">

                        {tasks.map((task) => (
                            <div
                                key={task._id}
                                className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-lg hover:-translate-y-1 transition duration-200 overflow-hidden"
                            >

                                <div className="h-1.5 bg-gradient-to-r from-[#0b3b78] via-[#2563c7] to-[#6655d9]"></div>

                                <div className="p-6">

                                    <div className="flex items-center justify-between gap-2 mb-4">

                                        <span className={`px-3 py-1.5 rounded-full text-xs font-semibold ${getStatusStyle(task.status)}`}>
                                            {task.status || "Pending"}
                                        </span>

                                        <span className={`px-3 py-1.5 rounded-full text-xs font-semibold ${getPriorityStyle(task.priority)}`}>
                                            {task.priority || "Medium"} Priority
                                        </span>

                                    </div>

                                    <h3 className="text-lg font-bold text-gray-800 break-words">
                                        {task.title}
                                    </h3>

                                    <p className="mt-2 text-sm text-gray-500 leading-relaxed min-h-10">
                                        {task.description || "No description provided"}
                                    </p>

                                    <div className="mt-5 space-y-3 border-t border-gray-100 pt-5">

                                        <div className="flex justify-between text-sm gap-3">
                                            <span className="text-gray-500">
                                                Start Date
                                            </span>
                                            <span className="font-medium text-gray-700">
                                                {task.startDate
                                                    ? new Date(task.startDate).toLocaleDateString("en-IN")
                                                    : "Not specified"}
                                            </span>
                                        </div>

                                        <div className="flex justify-between text-sm gap-3">
                                            <span className="text-gray-500">
                                                Due Date
                                            </span>
                                            <span className="font-medium text-gray-700">
                                                {task.dueDate
                                                    ? new Date(task.dueDate).toLocaleDateString("en-IN")
                                                    : "Not specified"}
                                            </span>
                                        </div>

                                        <div className="flex justify-between text-sm gap-3">
                                            <span className="text-gray-500">
                                                Estimated Hours
                                            </span>
                                            <span className="font-medium text-gray-700">
                                                {task.estimatedHours ?? "Not specified"}
                                            </span>
                                        </div>

                                        {task.notes && (
                                            <div className="bg-blue-50 rounded-xl p-3 mt-3">
                                                <p className="text-xs font-semibold text-blue-700 mb-1">
                                                    NOTES
                                                </p>
                                                <p className="text-sm text-gray-600 break-words">
                                                    {task.notes}
                                                </p>
                                            </div>
                                        )}

                                    </div>

                                    <div className="mt-5 flex gap-3 border-t border-gray-100 pt-5">

                                        <button
                                            onClick={() => editTask(task)}
                                            className="flex-1 rounded-xl bg-blue-50 px-4 py-2.5 text-sm font-semibold text-blue-700 hover:bg-blue-100 transition"
                                        >
                                            Edit
                                        </button>

                                        <button
                                            onClick={() => deleteTask(task._id)}
                                            className="flex-1 rounded-xl bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-100 transition"
                                        >
                                            Delete
                                        </button>

                                    </div>

                                </div>

                            </div>
                        ))}

                    </div>

                ) : (

                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm px-6 py-16 text-center">

                        <div className="w-16 h-16 mx-auto rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center text-3xl mb-5">
                            ✓
                        </div>

                        <h3 className="text-xl font-bold text-gray-800">
                            No Tasks Found
                        </h3>

                        <p className="mt-2 text-sm text-gray-500">
                            Create your first task to get started.
                        </p>

                        <button
                            onClick={() => {
                                resetForm();
                                setShowForm(true);
                            }}
                            className="mt-6 rounded-xl bg-gradient-to-r from-[#0b3b78] to-[#6655d9] px-6 py-3 text-sm font-semibold text-white hover:shadow-lg transition"
                        >
                            + Create Your First Task
                        </button>

                    </div>

                )}

                {/* Create / Edit Modal */}
                {showForm && (

                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">

                        <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">

                            <div className="bg-gradient-to-r from-[#0b3b78] via-[#2563c7] to-[#6655d9] px-6 py-6 flex items-center justify-between">

                                <div>
                                    <h2 className="text-xl font-bold text-white">
                                        {editingTask ? "Edit Task" : "Create New Task"}
                                    </h2>
                                    <p className="text-sm text-blue-100 mt-1">
                                        {editingTask
                                            ? "Update your task information"
                                            : "Fill in the details to create a task"}
                                    </p>
                                </div>

                                <button
                                    onClick={closeForm}
                                    className="w-9 h-9 rounded-lg bg-white/15 text-white text-2xl hover:bg-white/25 transition"
                                >
                                    ×
                                </button>

                            </div>

                            <form
                                onSubmit={editingTask ? updateTask : createTask}
                                className="p-6 space-y-5"
                            >

                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                                        Task Title *
                                    </label>

                                    <input
                                        type="text"
                                        name="title"
                                        value={form.title}
                                        onChange={handleChange}
                                        required
                                        className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition"
                                        placeholder="Enter task title"
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                                        Description
                                    </label>

                                    <textarea
                                        name="description"
                                        value={form.description}
                                        onChange={handleChange}
                                        rows="3"
                                        className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition"
                                        placeholder="Enter task description"
                                    />
                                </div>

                                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                                    <div>
                                        <label className="mb-2 block text-sm font-semibold text-gray-700">
                                            Priority *
                                        </label>

                                        <select
                                            name="priority"
                                            value={form.priority}
                                            onChange={handleChange}
                                            className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition"
                                        >
                                            <option value="Low">Low</option>
                                            <option value="Medium">Medium</option>
                                            <option value="High">High</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label className="mb-2 block text-sm font-semibold text-gray-700">
                                            Estimated Hours
                                        </label>

                                        <input
                                            type="number"
                                            name="estimatedHours"
                                            value={form.estimatedHours}
                                            onChange={handleChange}
                                            min="0"
                                            step="0.5"
                                            className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition"
                                            placeholder="Enter hours"
                                        />
                                    </div>

                                    {editingTask && (
                                        <div>
                                            <label className="mb-2 block text-sm font-semibold text-gray-700">
                                                Status *
                                            </label>

                                            <select
                                                name="status"
                                                value={form.status}
                                                onChange={handleChange}
                                                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition"
                                            >
                                                <option value="Pending">Pending</option>
                                                <option value="In Progress">In Progress</option>
                                                <option value="Completed">Completed</option>
                                            </select>
                                        </div>
                                    )}

                                    <div>
                                        <label className="mb-2 block text-sm font-semibold text-gray-700">
                                            Start Date *
                                        </label>

                                        <input
                                            type="date"
                                            name="startDate"
                                            value={form.startDate}
                                            onChange={handleChange}
                                            required
                                            className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition"
                                        />
                                    </div>

                                    <div>
                                        <label className="mb-2 block text-sm font-semibold text-gray-700">
                                            Due Date *
                                        </label>

                                        <input
                                            type="date"
                                            name="dueDate"
                                            value={form.dueDate}
                                            onChange={handleChange}
                                            min={form.startDate}
                                            required
                                            className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition"
                                        />
                                    </div>

                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                                        Notes
                                    </label>

                                    <textarea
                                        name="notes"
                                        value={form.notes}
                                        onChange={handleChange}
                                        rows="3"
                                        className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition"
                                        placeholder="Add additional notes"
                                    />
                                </div>

                                <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 border-t border-gray-100 pt-5">

                                    <button
                                        type="button"
                                        onClick={closeForm}
                                        className="rounded-xl border border-gray-200 px-6 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50 transition"
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        type="submit"
                                        className="rounded-xl bg-gradient-to-r from-[#0b3b78] to-[#6655d9] px-6 py-3 text-sm font-semibold text-white shadow-md hover:shadow-lg transition"
                                    >
                                        {editingTask ? "Update Task" : "Create Task"}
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

export default Tasks;