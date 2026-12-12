
import Login from "./Login.jsx";
import Members from "./Members.jsx";
import Payments from "./Payments.jsx";
import { useState, useEffect } from "react";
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

  const [dashboard, setDashboard] = useState(null);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activePage, setActivePage] = useState("dashboard");

  // Fetch Dashboard and Payment Data
  const fetchDashboardData = async () => {
    if (!user) return;

    try {
      setLoading(true);
      setError("");

      const [dashboardResponse, paymentsResponse] =
        await Promise.all([
          API.get("/dashboard"),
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
  };

  useEffect(() => {
    if (user) {
      fetchDashboardData();
    }
  }, [user]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  };

  if (!user) {
    return <Login onLogin={setUser} />;
  }

  const formatCurrency = (amount) =>
    `₹ ${Number(amount || 0).toLocaleString("en-IN")}`;

  return (
    <div className="app">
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

          <a href="#" className="nav-link">◷ Attendance</a>
          <a href="#" className="nav-link">▤ Monthly Dues</a>
          <a href="#" className="nav-link">▥ Reports</a>
        </nav>

        <div className="sidebar-bottom">
          <a href="#" className="nav-link">⚙ Settings</a>

          <div className="admin-profile">
            <div className="admin-avatar">A</div>
            <div>
              <h4>{user.name || "Administrator"}</h4>
              <p>Gym Owner</p>
            </div>
          </div>

          <button onClick={handleLogout}>Logout</button>
        </div>
      </aside>

      <main className="main-content">
        {activePage === "dashboard" ? (
          <>
            <header className="topbar">
              <div>
                <h2>Dashboard</h2>
                <p>Welcome back! Here's your gym overview.</p>
              </div>

              <div className="topbar-right">
                <span className="status-dot"></span>
                <span>Admin Panel</span>
              </div>
            </header>

            <section className="dashboard-content">
              <div className="page-heading">
                <div>
                  <h1>Overview</h1>
                  <p>Track your gym performance and finances.</p>
                </div>

                <button className="date-button">This Month⌄</button>
              </div>

              {loading && <p>Loading dashboard...</p>}

              {error && <p className="login-error">{error}</p>}

              {!loading && !error && (
                <>
                  <div className="stats-grid">
                    <div className="stat-card">
                      <span className="stat-icon">♙</span>
                      <p>Total Members</p>
                      <h2>{dashboard?.totalMembers ?? 0}</h2>
                      <small>All registered members</small>
                    </div>

                    <div className="stat-card">
                      <span className="stat-icon">✓</span>
                      <p>Active Members</p>
                      <h2>{dashboard?.activeMembers ?? 0}</h2>
                      <small>Currently active</small>
                    </div>

                    <div className="stat-card">
                      <span className="stat-icon">₹</span>
                      <p>Revenue</p>
                      <h2>{formatCurrency(dashboard?.totalRevenue)}</h2>
                      <small>All-time paid collection</small>
                    </div>

                    <div className="stat-card">
                      <span className="stat-icon">◷</span>
                      <p>Pending Fees</p>
                      <h2>{formatCurrency(dashboard?.pendingFees)}</h2>
                      <small>Recorded pending payments</small>
                    </div>
                  </div>

                  <div className="content-grid">
                    <div className="panel revenue-panel">
                      <div className="panel-heading">
                        <div>
                          <h3>Revenue Overview</h3>
                          <p>Payment collection</p>
                        </div>
                        <span className="panel-tag">Overview</span>
                      </div>

                      <div className="empty-chart">
                        <span>₹</span>
                        <p>Revenue chart will appear here</p>
                      </div>
                    </div>

                    <div className="panel payment-panel">
                      <div className="panel-heading">
                        <div>
                          <h3>Payment Summary</h3>
                          <p>Member payment status</p>
                        </div>
                      </div>

                      <div className="payment-row">
                        <span>Paid Members</span>
                        <strong>{dashboard?.paidMembers ?? 0}</strong>
                      </div>

                      <div className="payment-row">
                        <span>Pending Members</span>
                        <strong>{dashboard?.pendingMembers ?? 0}</strong>
                      </div>

                      <div className="payment-row">
                        <span>Cash Collection</span>
                        <strong>{formatCurrency(dashboard?.cashCollection)}</strong>
                      </div>

                      <div className="payment-row">
                        <span>UPI Collection</span>
                        <strong>{formatCurrency(dashboard?.upiCollection)}</strong>
                      </div>
                    </div>
                  </div>

                  <div className="panel activity-panel">
                    <div className="panel-heading">
                      <div>
                        <h3>Recent Payments</h3>
                        <p>Latest member transactions</p>
                      </div>

                      <button className="view-button">View All →</button>
                    </div>

                    {payments.length === 0 ? (
                      <div className="empty-activity">
                        No payment records found.
                      </div>
                    ) : (
                      <div className="payment-list">
                        {payments.slice(0, 5).map((payment) => (
                          <div className="payment-row" key={payment._id}>
                            <span>
                              {payment.member?.name || "Unknown Member"}
                              <small>
                                {" "} • {payment.paymentMethod}
                              </small>
                            </span>

                            <strong>
                              {formatCurrency(payment.amount)}
                            </strong>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}
            </section>
          </>
        ) : activePage === "members" ? (
          <>
            <header className="topbar">
              <div>
                <h2>Members</h2>
                <p>Manage your gym members.</p>
              </div>

              <div className="topbar-right">
                <span className="status-dot"></span>
                <span>Admin Panel</span>
              </div>
            </header>

            <section className="dashboard-content">
              <Members />
            </section>
          </>
        ) : activePage === "payments" ? (
          <>
            <header className="topbar">
              <div>
                <h2>Payments</h2>
                <p>Manage gym member payments.</p>
              </div>

              <div className="topbar-right">
                <span className="status-dot"></span>
                <span>Admin Panel</span>
              </div>
            </header>

            <section className="dashboard-content">
              <Payments onPaymentSaved={fetchDashboardData} />
            </section>
          </>
        ) : null}
      </main>
    </div>
  );
}

export default App;
