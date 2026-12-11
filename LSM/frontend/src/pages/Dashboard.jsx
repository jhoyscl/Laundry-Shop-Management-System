
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import "../css/Dashboard.css";

function Dashboard() {
  const [customers, setCustomers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      const [customersResponse, ordersResponse, paymentsResponse] =
        await Promise.all([
          fetch("http://localhost:5000/api/customers"),
          fetch("http://localhost:5000/api/laundry-orders"),
          fetch("http://localhost:5000/api/payments"),
        ]);

      if (
        !customersResponse.ok ||
        !ordersResponse.ok ||
        !paymentsResponse.ok
      ) {
        throw new Error("Failed to load dashboard data.");
      }

      const customersData = await customersResponse.json();
      const ordersData = await ordersResponse.json();
      const paymentsData = await paymentsResponse.json();

      setCustomers(customersData);
      setOrders(ordersData);
      setPayments(paymentsData);
    } catch (error) {
      console.error("Dashboard loading error:", error);
      alert("Unable to load dashboard data. Please check your backend.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const activeOrders = orders.filter(
    (order) =>
      !["Released", "Cancelled"].includes(
        String(order.status).toLowerCase().replace(/^\w/, (c) => c.toUpperCase())
      )
  );

  const readyOrders = orders.filter(
    (order) => String(order.status).toLowerCase() === "ready"
  );

  const today = new Date().toLocaleDateString("en-CA");

  const paymentsToday = payments
    .filter((payment) => {
      if (!payment.payment_date) return false;

      return (
        new Date(payment.payment_date).toLocaleDateString("en-CA") === today
      );
    })
    .reduce((total, payment) => total + Number(payment.amount || 0), 0);

  const formatAmount = (amount) => {
    return Number(amount || 0).toLocaleString("en-PH", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const summaryCards = [
    { title: "Total Customers", value: customers.length },
    { title: "Active Orders", value: activeOrders.length },
    { title: "Ready to Pick Up", value: readyOrders.length },
    { title: "Payments Today", value: `₱ ${formatAmount(paymentsToday)}` },
  ];

  const recentOrders = [...orders]
    .sort((a, b) => Number(b.order_id) - Number(a.order_id))
    .slice(0, 5);

  return (
    <div className="dashboard-content">
      <div className="heading-row">
        <h1>Dashboard</h1>
      </div>

      <section className="summary-grid">
        {summaryCards.map((card) => (
          <article className="summary-card" key={card.title}>
            <p>{card.title}</p>
            <strong>
              {loading ? "Loading..." : card.value}
            </strong>
          </article>
        ))}
      </section>

      <section className="orders-panel">
        <div className="orders-panel-heading">
          <h2>Recent Laundry Orders</h2>

          <Link to="/laundry-orders" className="view-all">
            View All →
          </Link>
        </div>

        <div className="table-wrap dashboard-table-wrap">
          <table className="dashboard-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Status</th>
                <th>Total</th>
                <th>Paid</th>
                <th>Balance</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: "center" }}>
                    Loading orders...
                  </td>
                </tr>
              ) : recentOrders.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: "center" }}>
                    No laundry orders found.
                  </td>
                </tr>
              ) : (
                recentOrders.map((order) => (
                  <tr key={order.order_id}>
                    <td>{order.order_id}</td>
                    <td>{order.customer_name || "Unknown"}</td>
                    <td>
                      {order.order_date
                        ? new Date(order.order_date).toLocaleDateString()
                        : "—"}
                    </td>
                    <td>{order.status}</td>
                    <td>{formatAmount(order.total)}</td>
                    <td>{formatAmount(order.paid)}</td>
                    <td>{formatAmount(order.balance)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default Dashboard;
