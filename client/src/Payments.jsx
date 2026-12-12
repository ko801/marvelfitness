
import { useEffect, useState } from "react";
import API from "./api/axios";

function Payments({ onPaymentSaved }) {
    const [payments, setPayments] = useState([]);
    const [members, setMembers] = useState([]);

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [formData, setFormData] = useState({
        memberId: "",
        amount: "",
        paymentMethod: "Cash",
        status: "Paid",
        description: ""
    });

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

            await API.post("/payments", {
                ...formData,
                amount: Number(formData.amount)
            });

            setSuccess("Payment recorded successfully!");

            setFormData({
                memberId: "",
                amount: "",
                paymentMethod: "Cash",
                status: "Paid",
                description: ""
            });

            await fetchData();

            if (onPaymentSaved) {
                await onPaymentSaved();
            }

        } catch (err) {
            setError(
                err.response?.data?.message || "Failed to record payment"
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
                        <h3>Record New Payment</h3>
                        <p>Enter payment details below.</p>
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
                                min="1"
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
                            </select>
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
                        {submitting ? "Saving..." : "Record Payment"}
                    </button>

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
                                </tr>
                            </thead>

                            <tbody>
                                {payments.map((payment) => (
                                    <tr key={payment._id}>
                                        <td>
                                            {payment.member?.name || "Unknown"}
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
