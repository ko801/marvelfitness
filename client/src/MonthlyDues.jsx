
import { useEffect, useState } from "react";
import API from "./api/axios";

function MonthlyDues() {
    const [dues, setDues] = useState([]);
    const [totalPending, setTotalPending] = useState(0);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");

    const fetchDues = async (isRefresh = false) => {
        try {
            if (isRefresh) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }

            setError("");

            const response = await API.get("/dues");

            setDues(response.data.dues || []);
            setTotalPending(response.data.totalPending || 0);

        } catch (error) {
            console.error("Fetch dues error:", error);

            setError(
                error.response?.data?.message ||
                "Unable to load monthly dues"
            );
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchDues();
    }, []);

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };

    return (
        <div className="page-container">
            <div className="page-header">
                <div>
                    <h2>Monthly Dues</h2>
                    <p>Track unpaid and partially paid membership fees.</p>
                </div>

                <button
                    onClick={() => fetchDues(true)}
                    disabled={refreshing}
                >
                    {refreshing ? "Refreshing..." : "Refresh"}
                </button>
            </div>

            <div className="dashboard-card">
                <h3>Total Pending Fees</h3>
                <h2>₹{totalPending.toLocaleString("en-IN")}</h2>
                <p>{dues.length} pending billing periods</p>
            </div>

            {loading ? (
                <p>Loading dues...</p>
            ) : error ? (
                <p>{error}</p>
            ) : dues.length === 0 ? (
                <p>No pending dues found.</p>
            ) : (
                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Member</th>
                                <th>Plan</th>
                                <th>Billing Period</th>
                                <th>Total Fee</th>
                                <th>Paid</th>
                                <th>Pending</th>
                                <th>Status</th>
                            </tr>
                        </thead>

                        <tbody>
                            {dues.map((due, index) => (
                                <tr key={`${due.memberId}-${index}`}>
                                    <td>{due.memberName}</td>
                                    <td>{due.membershipPlan}</td>
                                    <td>
                                        {formatDate(due.billingPeriodStart)}
                                        {" - "}
                                        {formatDate(due.billingPeriodEnd)}
                                    </td>
                                    <td>₹{due.totalAmount}</td>
                                    <td>₹{due.paidAmount}</td>
                                    <td>₹{due.pendingAmount}</td>
                                    <td>{due.status}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

export default MonthlyDues;
