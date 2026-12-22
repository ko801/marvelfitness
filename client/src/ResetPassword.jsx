
import { useState } from "react";
import API from "./api/axios";

function ResetPassword({ token, onBackToLogin }) {
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setMessage("");

        if (password.length < 8) {
            setError("Password must be at least 8 characters.");
            return;
        }

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        setLoading(true);

        try {
            const response = await API.post(
                `/auth/reset-password/${token}`,
                { password }
            );

            setMessage(
                response.data.message || "Password reset successfully."
            );

            setPassword("");
            setConfirmPassword("");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Reset link is invalid or expired."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page">
            <form className="login-form" onSubmit={handleSubmit}>
                <h1>MARVEL FITNESS</h1>
                <p>Set New Password</p>

                {error && (
                    <p className="login-error">{error}</p>
                )}

                {message ? (
                    <>
                        <p style={{ color: "#22c55e", margin: "12px 0" }}>
                            {message}
                        </p>

                        <button
                            type="button"
                            onClick={onBackToLogin}
                        >
                            Back to Login
                        </button>
                    </>
                ) : (
                    <>
                        <label>New Password</label>
                        <input
                            type="password"
                            placeholder="Enter new password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            minLength={8}
                            required
                        />

                        <label>Confirm Password</label>
                        <input
                            type="password"
                            placeholder="Confirm new password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            minLength={8}
                            required
                        />

                        <button type="submit" disabled={loading}>
                            {loading ? "Updating..." : "Reset Password"}
                        </button>
                    </>
                )}
            </form>
        </div>
    );
}

export default ResetPassword;
