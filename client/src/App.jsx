
import Login from "./Login.jsx";
import Members from "./Members.jsx";
import Payments from "./Payments.jsx";
import MonthlyDues from "./MonthlyDues.jsx";
import ForgotPassword from "./ForgotPassword.jsx";
import ResetPassword from "./ResetPassword.jsx";

import { useState, useEffect, useCallback } from "react";
import API from "./api/axios";
import "./App.css";

function App() {
  const [user, setUser] = useState(() => {
    const token = localStorage.getItem("token");
    const savedUser = localStorage.getItem("user");

    try {
      return token && savedUser ? JSON.parse(savedUser) : null;
    } catch {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      return null;
    }
  });

  // Authentication page states
  const [authPage, setAuthPage] = useState("login");

  const [resetToken, setResetToken] = useState(() => {
    const match = window.location.pathname.match(
      /^\/reset-password\/([^/]+)$/
    );

    return match ? match[1] : null;
  });

  const [dashboard, setDashboard] = useState(null);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [activePage, setActivePage] = useState(() => {
    const savedPage = localStorage.getItem("marvel_active_page");

    const allowedPages = [
      "dashboard",
      "members",
      "payments",
      "dues",
      "settings"
    ];

    return allowedPages.includes(savedPage)
      ? savedPage
      : "dashboard";
  });

  useEffect(() => {
    if (user) {
      localStorage.setItem("marvel_active_page", activePage);
    }
  }, [activePage, user]);

  const [selectedMonth, setSelectedMonth] = useState(() => {
    const now = new Date();

    return `${now.getFullYear()}-${String(
      now.getMonth() + 1
    ).padStart(2, "0")}`;
  });

  const OWNER_NAME = "Ajay";

  // Password states
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");

  // Fetch dashboard and payment data
  const fetchDashboardData = useCallback(async () => {
    if (!user) return;

    try {
      setLoading(true);
      setError("");

      const [dashboardResponse, paymentsResponse] = await Promise.all([
        API.get("/dashboard", {
          params: { month: selectedMonth }
        }),
        API.get("/payments")
      ]);

      setDashboard(dashboardResponse.data.dashboard);
      setPayments(paymentsResponse.data.payments || []);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load dashboard data."
      );
    } finally {
      setLoading(false);
    }
  }, [user, selectedMonth]);

  useEffect(() => {
    if (user) {
      fetchDashboardData();
    }
  }, [user, fetchDashboardData]);

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("marvel_active_page");

    setUser(null);
    setDashboard(null);
    setPayments([]);
    setActivePage("dashboard");
    setAuthPage("login");
  };

  // Change password
  const handleChangePassword = async (e) => {
    e.preventDefault();

    setPasswordMessage("");
    setPasswordError("");

    if (newPassword.length < 8) {
      setPasswordError(
        "New password must be at least 8 characters."
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError(
        "New password and confirm password do not match."
      );
      return;
    }

    if (currentPassword === newPassword) {
      setPasswordError(
        "New password must be different from current password."
      );
      return;
    }

    try {
      setPasswordLoading(true);

      const response = await API.put("/auth/change-password", {
        currentPassword,
        newPassword
      });

      setPasswordMessage(
        response.data.message || "Password changed successfully."
      );

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

    } catch (err) {
      setPasswordError(
        err.response?.data?.message ||
        "Unable to change password. Please try again."
      );
    } finally {
      setPasswordLoading(false);
    }
  };

  // Reset password page
  if (resetToken) {
    return (
      <ResetPassword
        token={resetToken}
        onBackToLogin={() => {
          setResetToken(null);
          setAuthPage("login");
          window.history.replaceState({}, "", "/");
        }}
      />
    );
  }

  // Login and Forgot Password pages
  if (!user) {
    if (authPage === "forgot") {
      return (
        <ForgotPassword
          onBack={() => setAuthPage("login")}
        />
      );
    }

    return (
      <Login
        onLogin={setUser}
        onForgotPassword={() => setAuthPage("forgot")}
      />
    );
  }

  // Currency formatting
  const formatCurrency = (amount) =>
    `₹ ${Number(amount || 0).toLocaleString("en-IN")}`;

  // Date formatting
  const formatDate = (date) => {
    if (!date) return "N/A";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "N/A";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  // Latest five payments
  const recentPayments = [...payments]
    .sort((a, b) => {
      const dateA = new Date(
        a.paymentDate || a.createdAt
      ).getTime();

      const dateB = new Date(
        b.paymentDate || b.createdAt
      ).getTime();

      return dateB - dateA;
    })
    .slice(0, 5);

  // Revenue chart
  const revenueData = dashboard?.revenueOverview || [];

  const maxRevenue = Math.max(
    ...revenueData.map((item) => Number(item.revenue || 0)),
    1
  );

  const renderTopbar = (title, description) => (
    <header className="topbar">
      <div>
        <h2>{title}</h2>
        <p>{description}</p>
      </div>

      <div className="topbar-right">
        <span className="status-dot"></span>
        <span>Admin Panel</span>
      </div>
    </header>
  );

  return (
    <div className="app">

      {/* Sidebar */}
      <aside className="sidebar">

        <div className="brand">
          <span className="brand-icon">M</span>

          <div>
            <h2>MARVEL</h2>
            <p>FITNESS CLUB</p>
          </div>
        </div>

        <p className="menu-title">MAIN MENU</p>

        <nav className="navigation">

          <a
            href="#"
            className={`nav-link ${activePage === "dashboard" ? "active" : ""}`}
            onClick={(e) => {
              e.preventDefault();
              setActivePage("dashboard");
            }}
          >
            ▦ Dashboard
          </a>

          <a
            href="#"
            className={`nav-link ${activePage === "members" ? "active" : ""}`}
            onClick={(e) => {
              e.preventDefault();
              setActivePage("members");
            }}
          >
            ♙ Members
          </a>

          <a
            href="#"
            className={`nav-link ${activePage === "payments" ? "active" : ""}`}
            onClick={(e) => {
              e.preventDefault();
              setActivePage("payments");
            }}
          >
            ₹ Payments
          </a>

          <a
            href="#"
            className={`nav-link ${activePage === "dues" ? "active" : ""}`}
            onClick={(e) => {
              e.preventDefault();
              setActivePage("dues");
            }}
          >
            ▤ Monthly Dues
          </a>

        </nav>

        <div className="sidebar-bottom">

          <a
            href="#"
            className={`nav-link ${activePage === "settings" ? "active" : ""}`}
            onClick={(e) => {
              e.preventDefault();
              setActivePage("settings");
            }}
          >
            ⚙ Settings
          </a>

          <div className="admin-profile">

            <div className="admin-avatar">
              {OWNER_NAME.charAt(0)}
            </div>

            <div>
              <h4>{OWNER_NAME}</h4>
              <p>Gym Owner</p>
            </div>

          </div>

          <button
            type="button"
            className="logout-button"
            onClick={handleLogout}
          >
            Logout
          </button>

        </div>

      </aside>

      {/* Main Content */}
      <main className="main-content">

        {/* Dashboard */}
        {activePage === "dashboard" && (
          <>
            {renderTopbar(
              "Dashboard",
              "Welcome back! Here's your gym overview."
            )}

            <section className="dashboard-content">

              <div className="page-heading">
                <div>
                  <h1>Overview</h1>
                  <p>Track your gym performance and finances.</p>
                </div>

                <div className="dashboard-actions">

                  <input
                    type="month"
                    className="date-button"
                    value={selectedMonth}
                    max={(() => {
                      const now = new Date();

                      return `${now.getFullYear()}-${String(
                        now.getMonth() + 1
                      ).padStart(2, "0")}`;
                    })()}
                    onChange={(e) => {
                      if (e.target.value) {
                        setSelectedMonth(e.target.value);
                      }
                    }}
                  />

                  <button
                    type="button"
                    className="refresh-button"
                    onClick={fetchDashboardData}
                    disabled={loading}
                  >
                    {loading ? "Loading..." : "↻ Refresh"}
                  </button>

                </div>
              </div>

              {loading && !dashboard && (
                <p>Loading dashboard...</p>
              )}

              {error && (
                <div>
                  <p className="login-error">{error}</p>

                  <button
                    type="button"
                    className="refresh-button"
                    onClick={fetchDashboardData}
                  >
                    Try Again
                  </button>
                </div>
              )}

              {dashboard && (
                <>

                  {/* Statistics */}
                  <div className="stats-grid">

                    <div className="stat-card">
                      <span className="stat-icon">♙</span>
                      <p>Total Members</p>
                      <h2>{dashboard.totalMembers ?? 0}</h2>
                      <small>Active and expired members</small>
                    </div>

                    <div className="stat-card">
                      <span className="stat-icon">✓</span>
                      <p>Active Members</p>
                      <h2>{dashboard.activeMembers ?? 0}</h2>
                      <small>Currently active</small>
                    </div>

                    <div className="stat-card">
                      <span className="stat-icon">!</span>
                      <p>Inactive Members</p>
                      <h2>{dashboard.inactiveMembers ?? 0}</h2>
                      <small>Inactive gym members</small>
                    </div>

                    <div className="stat-card">
                      <span className="stat-icon">₹</span>
                      <p>Revenue</p>
                      <h2>{formatCurrency(dashboard.monthlyRevenue)}</h2>
                      <small>Selected month collection</small>
                    </div>

                    <div className="stat-card">
                      <span className="stat-icon">◷</span>
                      <p>Pending Fees</p>
                      <h2>{formatCurrency(dashboard.monthlyPendingFees)}</h2>
                      <small>Selected month pending fees</small>
                    </div>

                  </div>

                  {/* Revenue and Payment Summary */}
                  <div className="content-grid">

                    <div className="panel revenue-panel">

                      <div className="panel-heading">
                        <div>
                          <h3>Revenue Overview</h3>
                          <p>Payment collection - Last 6 months</p>
                        </div>

                        <span className="panel-tag">Overview</span>
                      </div>

                      <div className="revenue-chart">

                        {revenueData.length === 0 ? (
                          <p>No revenue data available.</p>
                        ) : (
                          <div className="chart-bars">

                            {revenueData.map((item, index) => {
                              const revenue = Number(item.revenue || 0);

                              const barHeight = revenue > 0
                                ? Math.max(
                                  (revenue / maxRevenue) * 100,
                                  5
                                )
                                : 0;

                              return (
                                <div
                                  className="chart-column"
                                  key={`${item.month}-${index}`}
                                >

                                  <strong>
                                    {formatCurrency(revenue)}
                                  </strong>

                                  <div className="chart-bar-wrapper">
                                    <div
                                      className="chart-bar"
                                      style={{
                                        height: `${barHeight}%`
                                      }}
                                    />
                                  </div>

                                  <small>{item.month}</small>

                                </div>
                              );
                            })}

                          </div>
                        )}

                      </div>

                    </div>

                    {/* Payment Summary */}
                    <div className="panel payment-panel">

                      <div className="panel-heading">
                        <div>
                          <h3>Payment Summary</h3>
                          <p>Member payment status</p>
                        </div>
                      </div>

                      <div className="payment-row">
                        <span>Paid Members</span>
                        <strong>{dashboard.paidMembers ?? 0}</strong>
                      </div>

                      <div className="payment-row">
                        <span>Pending Members</span>
                        <strong>{dashboard.pendingMembers ?? 0}</strong>
                      </div>

                      <div className="payment-row">
                        <span>Cash Collection</span>
                        <strong>{formatCurrency(dashboard.cashCollection)}</strong>
                      </div>

                      <div className="payment-row">
                        <span>UPI Collection</span>
                        <strong>{formatCurrency(dashboard.upiCollection)}</strong>
                      </div>

                    </div>

                  </div>

                  {/* Recent Payments */}
                  <div className="panel activity-panel">

                    <div className="panel-heading">
                      <div>
                        <h3>Recent Payments</h3>
                        <p>Latest member transactions</p>
                      </div>

                      <button
                        type="button"
                        className="view-button"
                        onClick={() => setActivePage("payments")}
                      >
                        View All →
                      </button>
                    </div>

                    {recentPayments.length === 0 ? (
                      <div className="empty-activity">
                        No payment records found.
                      </div>
                    ) : (
                      <div className="payment-list">

                        {recentPayments.map((payment) => (
                          <div
                            className="payment-row recent-payment-row"
                            key={payment._id}
                          >

                            <div className="recent-payment-info">
                              <strong>
                                {payment.member?.name || "Deleted Member"}
                              </strong>

                              <small>
                                {payment.paymentMethod || "N/A"} •{" "}
                                {formatDate(
                                  payment.paymentDate || payment.createdAt
                                )}
                              </small>
                            </div>

                            <div className="recent-payment-right">
                              <strong>
                                {formatCurrency(payment.amount)}
                              </strong>

                              <span
                                className={`payment-status ${payment.status?.toLowerCase() || ""}`}
                              >
                                {payment.status || "Unknown"}
                              </span>
                            </div>

                          </div>
                        ))}

                      </div>
                    )}

                  </div>

                </>
              )}

            </section>
          </>
        )}

        {/* Members */}
        {activePage === "members" && (
          <>
            {renderTopbar("Members", "Manage your gym members.")}

            <section className="dashboard-content">
              <Members />
            </section>
          </>
        )}

        {/* Payments */}
        {activePage === "payments" && (
          <>
            {renderTopbar("Payments", "Manage gym member payments.")}

            <section className="dashboard-content">
              <Payments onPaymentSaved={fetchDashboardData} />
            </section>
          </>
        )}

        {/* Monthly Dues */}
        {activePage === "dues" && (
          <>
            {renderTopbar(
              "Monthly Dues",
              "Track unpaid and partially paid fees."
            )}

            <section className="dashboard-content">
              <MonthlyDues />
            </section>
          </>
        )}

        {/* Settings */}
        {activePage === "settings" && (
          <>
            {renderTopbar(
              "Settings",
              "Manage your gym account settings."
            )}

            <section className="dashboard-content">

              <div className="panel">

                <div className="panel-heading">
                  <div>
                    <h3>Account Settings</h3>
                    <p>Administrator information.</p>
                  </div>
                </div>

                <div className="payment-row">
                  <span>Owner Name</span>
                  <strong>{OWNER_NAME}</strong>
                </div>

                <div className="payment-row">
                  <span>Role</span>
                  <strong>Gym Owner</strong>
                </div>

              </div>

              {/* Change Password */}
              <div className="panel" style={{ marginTop: "20px" }}>

                <div className="panel-heading">
                  <div>
                    <h3>Change Password</h3>
                    <p>Update your account password.</p>
                  </div>
                </div>

                <form onSubmit={handleChangePassword}>

                  <div className="form-group">
                    <label>Current Password</label>
                    <input
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="Enter current password"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>New Password</label>
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Enter new password"
                      minLength={8}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Confirm New Password</label>
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Confirm new password"
                      minLength={8}
                      required
                    />
                  </div>

                  {passwordError && (
                    <p className="login-error">{passwordError}</p>
                  )}

                  {passwordMessage && (
                    <p style={{ color: "green", margin: "12px 0" }}>
                      {passwordMessage}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={passwordLoading}
                  >
                    {passwordLoading
                      ? "Changing Password..."
                      : "Change Password"}
                  </button>

                </form>

              </div>

            </section>
          </>
        )}

      </main>
    </div>
  );
}

export default App;
