
import { useEffect, useState } from "react";
import API from "./api/axios";

const initialFormData = {
    memberId: "",
    amount: "",
    paymentMethod: "Cash",
    status: "Paid",
    description: "",
    paymentDate: new Date().toISOString().split("T")[0]
};

function Payments({ onPaymentSaved }) {
    const [payments, setPayments] = useState([]);
    const [members, setMembers] = useState([]);

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [editingId, setEditingId] = useState(null);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [formData, setFormData] = useState(initialFormData);

    const fetchData = async () => {
        try {
            setLoading(true);
            setError("");

            const [paymentRes, memberRes] = await Promise.all([
                API.get("/payments"),
                API.get("/members")
            ]);

            setPayments(paymentRes.data.payments || []);
            setMembers(memberRes.data.members || []);

        } catch (err) {
            setError(
                err.response?.data?.message || "Failed to load payments"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const resetForm = () => {
        setEditingId(null);
        setFormData({
            ...initialFormData,
            paymentDate: new Date().toISOString().split("T")[0]
        });
    };

    const handleEdit = (payment) => {
        if (!payment.member?._id) {
            setError("Cannot edit payment because its member no longer exists.");
            return;
        }

        setEditingId(payment._id);
        setError("");
        setSuccess("");

        setFormData({
            memberId: payment.member._id,
            amount: payment.amount,
            paymentMethod: payment.paymentMethod,
            status: payment.status,
            description: payment.description || "",
            paymentDate: new Date(
                payment.paymentDate || payment.createdAt
            ).toISOString().split("T")[0]
        });

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        if (!formData.memberId || !formData.amount) {
            setError("Please select a member and enter amount");
            return;
        }

        try {
            setSubmitting(true);

            const payload = {
                ...formData,
                amount: Number(formData.amount)
            };

            if (editingId) {
                await API.put(`/payments/${editingId}`, payload);
                setSuccess("Payment updated successfully!");
            } else {
                await API.post("/payments", payload);
                setSuccess("Payment recorded successfully!");
            }

            resetForm();

            await fetchData();

            if (onPaymentSaved) {
                await onPaymentSaved();
            }

        } catch (err) {
            setError(
                err.response?.data?.message || "Failed to save payment"
            );
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="payments-page">
                <p>Loading payments...</p>
            </div>
        );
    }

    return (
        <div className="payments-page">

            <div className="page-heading">
                <div>
                    <h1>Payments</h1>
                    <p>Manage gym member payments.</p>
                </div>
            </div>

            {error && <p className="payment-error">{error}</p>}
            {success && <p className="payment-success">{success}</p>}

            <div className="panel payment-form-container">

                <div className="panel-heading">
                    <div>
                        <h3>
                            {editingId ? "Edit Payment" : "Record New Payment"}
                        </h3>
                        <p>
                            {editingId
                                ? "Correct the existing payment details."
                                : "Enter payment details below."}
                        </p>
                    </div>
                </div>

                <form onSubmit={handleSubmit}>

                    <div className="payment-form-grid">

                        <div>
                            <label>Select Member</label>
                            <select
                                name="memberId"
                                value={formData.memberId}
                                onChange={handleChange}
                                required
                            >
                                <option value="">Choose Member</option>

                                {members.map((member) => (
                                    <option key={member._id} value={member._id}>
                                        {member.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label>Amount (₹)</label>
                            <input
                                type="number"
                                name="amount"
                                value={formData.amount}
                                onChange={handleChange}
                                placeholder="Enter amount"
                                min="0.01"
                                step="0.01"
                                required
                            />
                        </div>

                        <div>
                            <label>Payment Method</label>
                            <select
                                name="paymentMethod"
                                value={formData.paymentMethod}
                                onChange={handleChange}
                            >
                                <option value="Cash">Cash</option>
                                <option value="UPI">UPI</option>
                                <option value="Card">Card</option>
                                <option value="Online">Online</option>
                            </select>
                        </div>

                        <div>
                            <label>Payment Status</label>
                            <select
                                name="status"
                                value={formData.status}
                                onChange={handleChange}
                            >
                                <option value="Paid">Paid</option>
                                <option value="Pending">Pending</option>
                                <option value="Failed">Failed</option>
                            </select>
                        </div>

                        <div>
                            <label>Payment Date</label>
                            <input
                                type="date"
                                name="paymentDate"
                                value={formData.paymentDate}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div>
                            <label>Description</label>
                            <input
                                type="text"
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                placeholder="Optional description"
                            />
                        </div>

                    </div>

                    <button
                        type="submit"
                        className="payment-submit-button"
                        disabled={submitting}
                    >
                        {submitting
                            ? "Saving..."
                            : editingId
                                ? "Update Payment"
                                : "Record Payment"}
                    </button>

                    {editingId && (
                        <button
                            type="button"
                            onClick={resetForm}
                            disabled={submitting}
                        >
                            Cancel
                        </button>
                    )}

                </form>
            </div>

            <div className="panel payment-history">

                <div className="panel-heading">
                    <div>
                        <h3>Payment History</h3>
                        <p>Recent gym payments ({payments.length})</p>
                    </div>
                </div>

                {payments.length === 0 ? (
                    <div className="empty-activity">
                        No payments found.
                    </div>
                ) : (
                    <div className="payment-table-wrapper">

                        <table className="payment-table">

                            <thead>
                                <tr>
                                    <th>Member</th>
                                    <th>Amount</th>
                                    <th>Method</th>
                                    <th>Status</th>
                                    <th>Date</th>
                                    <th>Action</th>
                                </tr>
                            </thead>

                            <tbody>
                                {payments.map((payment) => (
                                    <tr key={payment._id}>
                                        <td>
                                            {payment.member?.name || "Deleted Member"}
                                        </td>

                                        <td>
                                            ₹{Number(payment.amount).toLocaleString("en-IN")}
                                        </td>

                                        <td>{payment.paymentMethod}</td>

                                        <td>
                                            <span className={`payment-status ${payment.status?.toLowerCase()}`}>
                                                {payment.status}
                                            </span>
                                        </td>

                                        <td>
                                            {new Date(
                                                payment.paymentDate || payment.createdAt
                                            ).toLocaleDateString("en-IN")}
                                        </td>

                                        <td>
                                            <button
                                                type="button"
                                                onClick={() => handleEdit(payment)}
                                                disabled={!payment.member?._id}
                                            >
                                                Edit
                                            </button>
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

export default Payments;
