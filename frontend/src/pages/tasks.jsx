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

    return (
        <div className="min-h-screen bg-slate-50 px-6 py-10">
            <div className="mx-auto max-w-6xl">

                <div className="mb-8 flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-800">
                            My Tasks
                        </h1>

                        <p className="mt-2 text-sm text-slate-500">
                            Manage and track your tasks
                        </p>
                    </div>

                    <button
                        onClick={() => {
                            resetForm();
                            setShowForm(true);
                        }}
                        className="rounded-md bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800"
                    >
                        + Create Task
                    </button>
                </div>

                {loading ? (
                    <p className="py-16 text-center text-slate-500">
                        Loading tasks...
                    </p>
                ) : tasks.length > 0 ? (
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {tasks.map((task) => (
                            <div
                                key={task._id}
                                className="rounded-lg border border-slate-200 bg-white p-6"
                            >
                                <div className="mb-4 flex justify-end">
                                    <span
                                        className={`rounded-md px-3 py-1 text-xs font-semibold ${
                                            task.status === "Completed"
                                                ? "bg-green-100 text-green-700"
                                                : task.status === "In Progress"
                                                ? "bg-blue-100 text-blue-700"
                                                : "bg-amber-100 text-amber-700"
                                        }`}
                                    >
                                        {task.status || "Pending"}
                                    </span>
                                </div>

                                <h3 className="text-lg font-semibold text-slate-800">
                                    {task.title}
                                </h3>

                                <p className="mt-2 text-sm text-slate-500">
                                    {task.description || "No description provided"}
                                </p>

                                <div className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-sm">
                                    <p>
                                        <span className="text-slate-500">
                                            Priority:{" "}
                                        </span>
                                        {task.priority}
                                    </p>

                                    <p>
                                        <span className="text-slate-500">
                                            Start Date:{" "}
                                        </span>
                                        {task.startDate
                                            ? new Date(task.startDate).toLocaleDateString("en-IN")
                                            : "Not specified"}
                                    </p>

                                    <p>
                                        <span className="text-slate-500">
                                            Due Date:{" "}
                                        </span>
                                        {task.dueDate
                                            ? new Date(task.dueDate).toLocaleDateString("en-IN")
                                            : "Not specified"}
                                    </p>

                                    <p>
                                        <span className="text-slate-500">
                                            Estimated Hours:{" "}
                                        </span>
                                        {task.estimatedHours ?? "Not specified"}
                                    </p>

                                    {task.notes && (
                                        <p>
                                            <span className="text-slate-500">
                                                Notes:{" "}
                                            </span>
                                            {task.notes}
                                        </p>
                                    )}
                                </div>

                                <div className="mt-5 flex justify-end gap-3 border-t border-slate-100 pt-4">
                                    <button
                                        onClick={() => editTask(task)}
                                        className="rounded-md border border-blue-200 px-4 py-2 text-sm font-medium text-blue-700 hover:bg-blue-50"
                                    >
                                        Edit
                                    </button>

                                    <button
                                        onClick={() => deleteTask(task._id)}
                                        className="rounded-md border border-red-200 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="rounded-lg border border-slate-200 bg-white px-6 py-16 text-center">
                        <h3 className="text-lg font-semibold text-slate-800">
                            No tasks found
                        </h3>

                        <p className="mt-2 text-sm text-slate-500">
                            Create your first task to get started.
                        </p>
                    </div>
                )}

                {showForm && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                        <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white p-6 shadow-xl">

                            <div className="mb-6 flex items-center justify-between">
                                <h2 className="text-xl font-bold text-slate-800">
                                    {editingTask ? "Edit Task" : "Create New Task"}
                                </h2>

                                <button
                                    onClick={closeForm}
                                    className="text-2xl text-slate-500 hover:text-slate-800"
                                >
                                    ×
                                </button>
                            </div>

                            <form
                                onSubmit={editingTask ? updateTask : createTask}
                                className="space-y-5"
                            >

                                <div>
                                    <label className="mb-2 block text-sm font-medium text-slate-700">
                                        Task Title *
                                    </label>

                                    <input
                                        type="text"
                                        name="title"
                                        value={form.title}
                                        onChange={handleChange}
                                        required
                                        className="w-full rounded-md border border-slate-300 px-4 py-3 outline-none focus:border-blue-600"
                                        placeholder="Enter task title"
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-medium text-slate-700">
                                        Description
                                    </label>

                                    <textarea
                                        name="description"
                                        value={form.description}
                                        onChange={handleChange}
                                        rows="3"
                                        className="w-full rounded-md border border-slate-300 px-4 py-3 outline-none focus:border-blue-600"
                                        placeholder="Enter task description"
                                    />
                                </div>

                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                                    <div>
                                        <label className="mb-2 block text-sm font-medium text-slate-700">
                                            Priority *
                                        </label>

                                        <select
                                            name="priority"
                                            value={form.priority}
                                            onChange={handleChange}
                                            className="w-full rounded-md border border-slate-300 px-4 py-3 outline-none focus:border-blue-600"
                                        >
                                            <option value="Low">Low</option>
                                            <option value="Medium">Medium</option>
                                            <option value="High">High</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label className="mb-2 block text-sm font-medium text-slate-700">
                                            Estimated Hours
                                        </label>

                                        <input
                                            type="number"
                                            name="estimatedHours"
                                            value={form.estimatedHours}
                                            onChange={handleChange}
                                            min="0"
                                            step="0.5"
                                            className="w-full rounded-md border border-slate-300 px-4 py-3 outline-none focus:border-blue-600"
                                            placeholder="Enter hours"
                                        />
                                    </div>

                                    {editingTask && (
                                        <div>
                                            <label className="mb-2 block text-sm font-medium text-slate-700">
                                                Status *
                                            </label>

                                            <select
                                                name="status"
                                                value={form.status}
                                                onChange={handleChange}
                                                className="w-full rounded-md border border-slate-300 px-4 py-3 outline-none focus:border-blue-600"
                                            >
                                                <option value="Pending">Pending</option>
                                                <option value="In Progress">In Progress</option>
                                                <option value="Completed">Completed</option>
                                            </select>
                                        </div>
                                    )}

                                    <div>
                                        <label className="mb-2 block text-sm font-medium text-slate-700">
                                            Start Date *
                                        </label>

                                        <input
                                            type="date"
                                            name="startDate"
                                            value={form.startDate}
                                            onChange={handleChange}
                                            required
                                            className="w-full rounded-md border border-slate-300 px-4 py-3 outline-none focus:border-blue-600"
                                        />
                                    </div>

                                    <div>
                                        <label className="mb-2 block text-sm font-medium text-slate-700">
                                            Due Date *
                                        </label>

                                        <input
                                            type="date"
                                            name="dueDate"
                                            value={form.dueDate}
                                            onChange={handleChange}
                                            min={form.startDate}
                                            required
                                            className="w-full rounded-md border border-slate-300 px-4 py-3 outline-none focus:border-blue-600"
                                        />
                                    </div>

                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-medium text-slate-700">
                                        Notes
                                    </label>

                                    <textarea
                                        name="notes"
                                        value={form.notes}
                                        onChange={handleChange}
                                        rows="3"
                                        className="w-full rounded-md border border-slate-300 px-4 py-3 outline-none focus:border-blue-600"
                                        placeholder="Add additional notes"
                                    />
                                </div>

                                <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
                                    <button
                                        type="button"
                                        onClick={closeForm}
                                        className="rounded-md border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        type="submit"
                                        className="rounded-md bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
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