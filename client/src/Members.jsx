
import { useEffect, useState } from "react";
import API from "./api/axios";

// Get today's date in local YYYY-MM-DD format
const getTodayDate = () => {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
};

// Calculate end date for preview
const calculateEndDate = (startDate, membershipPlan) => {
    if (!startDate) return "";

    const interval = {
        Monthly: 1,
        Quarterly: 3,
        Yearly: 12
    }[membershipPlan];

    if (!interval) return "";

    const [year, month, day] = startDate.split("-").map(Number);

    const date = new Date(Date.UTC(year, month - 1, day));
    const originalDay = date.getUTCDate();

    date.setUTCDate(1);
    date.setUTCMonth(date.getUTCMonth() + interval);

    const lastDay = new Date(
        Date.UTC(
            date.getUTCFullYear(),
            date.getUTCMonth() + 1,
            0
        )
    ).getUTCDate();

    date.setUTCDate(Math.min(originalDay, lastDay));

    return date.toISOString().split("T")[0];
};

function Members() {
    const [members, setMembers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [deletingId, setDeletingId] = useState(null);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);

    const [formData, setFormData] = useState({
        name: "",
        phone: "",
        gender: "",
        age: "",
        membershipPlan: "Monthly",
        startDate: getTodayDate(),
        amount: ""
    });

    const fetchMembers = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await API.get("/members");
            setMembers(response.data.members || []);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load members."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMembers();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const resetForm = () => {
        setFormData({
            name: "",
            phone: "",
            gender: "",
            age: "",
            membershipPlan: "Monthly",
            startDate: getTodayDate(),
            amount: ""
        });

        setEditingId(null);
        setShowForm(false);
    };

    const handleEdit = (member) => {
        setFormData({
            name: member.name || "",
            phone: member.phone || "",
            gender: member.gender || "",
            age: member.age || "",
            membershipPlan: member.membershipPlan || "Monthly",
            startDate: member.startDate
                ? new Date(member.startDate).toISOString().split("T")[0]
                : getTodayDate(),
            amount: member.amount ?? ""
        });

        setEditingId(member._id);
        setShowForm(true);
        setError("");
        setSuccess("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setSubmitting(true);
            setError("");
            setSuccess("");

            const memberData = {
                ...formData,
                age: Number(formData.age),
                amount: Number(formData.amount)
            };

            let response;

            if (editingId) {
                response = await API.put(
                    `/members/${editingId}`,
                    memberData
                );
            } else {
                response = await API.post("/members", memberData);
            }

            setSuccess(
                response.data.message ||
                (editingId
                    ? "Member updated successfully!"
                    : "Member added successfully!")
            );

            resetForm();
            await fetchMembers();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to save member."
            );
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (id) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this member? Members with payment history will be marked Inactive."
        );

        if (!confirmDelete) return;

        try {
            setDeletingId(id);
            setError("");
            setSuccess("");

            const response = await API.delete(`/members/${id}`);

            setSuccess(
                response.data.message || "Member deleted successfully!"
            );

            if (editingId === id) {
                resetForm();
            }

            await fetchMembers();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to delete member."
            );
        } finally {
            setDeletingId(null);
        }
    };

    const formatDate = (date) => {
        if (!date) return "-";

        return new Date(date).toLocaleDateString("en-IN", {
            timeZone: "UTC"
        });
    };

    const calculatedEndDate = calculateEndDate(
        formData.startDate,
        formData.membershipPlan
    );

    return (
        <div className="members-page">

            <div className="page-heading">
                <div>
                    <h1>Members</h1>
                    <p>Manage your gym members.</p>
                </div>

                <button
                    className="date-button"
                    onClick={() => {
                        if (showForm) {
                            resetForm();
                        } else {
                            setFormData({
                                name: "",
                                phone: "",
                                gender: "",
                                age: "",
                                membershipPlan: "Monthly",
                                startDate: getTodayDate(),
                                amount: ""
                            });

                            setEditingId(null);
                            setShowForm(true);
                            setError("");
                            setSuccess("");
                        }
                    }}
                >
                    {showForm ? "Cancel" : "+ Add Member"}
                </button>
            </div>

            {success && <p>{success}</p>}
            {error && <p className="login-error">{error}</p>}

            {showForm && (
                <div className="panel activity-panel">

                    <div className="panel-heading">
                        <div>
                            <h3>
                                {editingId ? "Edit Member" : "Add New Member"}
                            </h3>
                            <p>Enter member details below.</p>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit}>

                        <div className="member-form-grid">

                            <input
                                type="text"
                                name="name"
                                placeholder="Full Name"
                                value={formData.name}
                                onChange={handleChange}
                                required
                            />

                            <input
                                type="tel"
                                name="phone"
                                placeholder="Phone Number"
                                value={formData.phone}
                                onChange={handleChange}
                                required
                            />

                            <select
                                name="gender"
                                value={formData.gender}
                                onChange={handleChange}
                                required
                            >
                                <option value="">Select Gender</option>
                                <option value="Male">Male</option>
                                <option value="Female">Female</option>
                                <option value="Other">Other</option>
                            </select>

                            <input
                                type="number"
                                name="age"
                                placeholder="Age"
                                min="14"
                                value={formData.age}
                                onChange={handleChange}
                                required
                            />

                            <select
                                name="membershipPlan"
                                value={formData.membershipPlan}
                                onChange={handleChange}
                                required
                            >
                                <option value="Monthly">Monthly</option>
                                <option value="Quarterly">Quarterly</option>
                                <option value="Yearly">Yearly</option>
                            </select>

                            <input
                                type="date"
                                name="startDate"
                                value={formData.startDate}
                                onChange={handleChange}
                                required
                            />

                            <input
                                type="date"
                                value={calculatedEndDate}
                                readOnly
                                aria-label="Automatically calculated end date"
                            />

                            <input
                                type="number"
                                name="amount"
                                placeholder="Membership Amount"
                                min="1"
                                value={formData.amount}
                                onChange={handleChange}
                                required
                            />

                        </div>

                        <p>
                            End Date is automatically calculated from the
                            start date and membership plan.
                        </p>

                        <button
                            type="submit"
                            className="date-button"
                            disabled={submitting}
                        >
                            {submitting
                                ? "Saving..."
                                : editingId
                                    ? "Update Member"
                                    : "Save Member"}
                        </button>

                    </form>
                </div>
            )}

            <div className="panel activity-panel">

                <div className="panel-heading">
                    <div>
                        <h3>All Members</h3>
                        <p>Registered gym members ({members.length})</p>
                    </div>
                </div>

                {loading ? (
                    <p>Loading members...</p>
                ) : members.length === 0 ? (
                    <div className="empty-activity">
                        No members found.
                    </div>
                ) : (
                    <div className="members-table-wrapper">

                        <table className="members-table">

                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Phone</th>
                                    <th>Plan</th>
                                    <th>Amount</th>
                                    <th>Start Date</th>
                                    <th>End Date</th>
                                    <th>Status</th>
                                    <th>Action</th>
                                </tr>
                            </thead>

                            <tbody>
                                {members.map((member) => (
                                    <tr key={member._id}>
                                        <td>{member.name}</td>
                                        <td>{member.phone}</td>
                                        <td>{member.membershipPlan}</td>

                                        <td>
                                            ₹ {Number(member.amount || 0).toLocaleString("en-IN")}
                                        </td>

                                        <td>{formatDate(member.startDate)}</td>
                                        <td>{formatDate(member.endDate)}</td>

                                        <td>
                                            <span
                                                className={`member-status ${member.status?.toLowerCase()}`}
                                            >
                                                {member.status}
                                            </span>
                                        </td>

                                        <td>
                                            {member.status === "Inactive" ? (
                                                <span>Inactive Member</span>
                                            ) : (
                                                <>
                                                    <button
                                                        type="button"
                                                        className="date-button"
                                                        onClick={() => handleEdit(member)}
                                                    >
                                                        Edit
                                                    </button>

                                                    {" "}

                                                    <button
                                                        type="button"
                                                        className="date-button"
                                                        disabled={deletingId === member._id}
                                                        onClick={() => handleDelete(member._id)}
                                                    >
                                                        {deletingId === member._id
                                                            ? "Deleting..."
                                                            : "Delete"}
                                                    </button>
                                                </>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>

                        </table>

                    </div>
                )}

            </div>

        </div>
    );
}

export default Members;
