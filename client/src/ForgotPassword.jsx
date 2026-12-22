
import { useState } from "react";
import API from "./api/axios";

function ForgotPassword({ onBack }) {
    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();

        setLoading(true);
        setMessage("");
        setError("");

        try {
            const response = await API.post("/auth/forgot-password", {
                email
            });

            setMessage(response.data.message);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to send reset link. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page">
            <form className="login-form" onSubmit={handleSubmit}>
                <h1>MARVEL FITNESS</h1>
                <p>Forgot Password</p>

                <p>
                    Enter your registered email address.
                    We will send you a password reset link.
                </p>

                {error && (
                    <p className="login-error">{error}</p>
                )}

                {message && (
                    <p style={{ color: "#22c55e", margin: "12px 0" }}>
                        {message}
                    </p>
                )}

                {!message && (
                    <>
                        <label>Email</label>

                        <input
                            type="email"
                            placeholder="Enter your registered email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />

                        <button type="submit" disabled={loading}>
                            {loading ? "Sending..." : "Send Reset Link"}
                        </button>
                    </>
                )}

                <button
                    type="button"
                    onClick={onBack}
                    style={{ marginTop: "12px" }}
                >
                    Back to Login
                </button>
            </form>
        </div>
    );
}

export default ForgotPassword;
