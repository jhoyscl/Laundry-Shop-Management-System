
import { useState, useEffect } from "react";
import "../css/Payments.css";
import API_URL from "../config/api";

function Payments() {
  const [payments, setPayments] = useState([]);
  const [orders, setOrders] = useState([]);

  const [form, setForm] = useState({
    order_id: "",
    amount: "",
    payment_method: "Cash",
  });

  const [isSaving, setIsSaving] = useState(false);

  const fetchPayments = async () => {
    try {
      const response = await fetch(`${API_URL}/api/payments`);

      if (!response.ok) {
        throw new Error("Failed to fetch payments.");
      }

      const data = await response.json();
      setPayments(data);
    } catch (error) {
      console.error("Fetch payments error:", error);
      alert("Unable to load payments. Please check your backend.");
    }
  };

  const fetchOrders = async () => {
    try {
      const response = await fetch(
        `${API_URL}/api/laundry-orders`
      );

      if (!response.ok) {
        throw new Error("Failed to fetch orders.");
      }

      const data = await response.json();
      setOrders(data);
    } catch (error) {
      console.error("Fetch orders error:", error);
    }
  };

  useEffect(() => {
    fetchPayments();
    fetchOrders();
  }, []);

  const formatAmount = (amount) => {
    return Number(amount || 0).toLocaleString("en-PH", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const totalCollected = payments.reduce(
    (total, payment) => total + Number(payment.amount || 0),
    0
  );

  const cashTotal = payments
    .filter((payment) => payment.payment_method === "Cash")
    .reduce((total, payment) => total + Number(payment.amount || 0), 0);

  const onlineTotal = payments
    .filter((payment) =>
      ["GCash", "Maya"].includes(payment.payment_method)
    )
    .reduce((total, payment) => total + Number(payment.amount || 0), 0);

  const handleInputChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleAddPayment = async (event) => {
    event.preventDefault();

    if (!form.order_id || !form.amount || Number(form.amount) <= 0) {
      alert("Please select an order and enter a valid amount.");
      return;
    }

    try {
      setIsSaving(true);

      const response = await fetch(
        `${API_URL}/api/payments`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            order_id: Number(form.order_id),
            amount: Number(form.amount),
            payment_method: form.payment_method,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to add payment.");
      }

      alert("Payment added successfully!");

      setForm({
        order_id: "",
        amount: "",
        payment_method: "Cash",
      });

      await fetchPayments();
    } catch (error) {
      console.error("Add payment error:", error);
      alert(error.message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <main className="content payments-content">
      <div className="heading-row">
        <h1>Payments</h1>
      </div>

      <p className="subtitle">
        Record and review payments made for laundry orders.
      </p>

      <section className="summary-grid payments-summary">
        <article className="summary-card">
          <p>Total Payments</p>
          <strong>{payments.length}</strong>
        </article>

        <article className="summary-card">
          <p>Total Collected</p>
          <strong>₱ {formatAmount(totalCollected)}</strong>
        </article>

        <article className="summary-card">
          <p>Cash</p>
          <strong>₱ {formatAmount(cashTotal)}</strong>
        </article>

        <article className="summary-card">
          <p>GCash / Maya</p>
          <strong>₱ {formatAmount(onlineTotal)}</strong>
        </article>
      </section>

      <div className="table-wrap">
        <table className="wide-table payments-table">
          <thead>
            <tr>
              <th>Payment</th>
              <th>Order</th>
              <th>Customer</th>
              <th>Date</th>
              <th>Method</th>
              <th className="num">Amount</th>
            </tr>
          </thead>

          <tbody>
            {payments.length === 0 ? (
              <tr>
                <td colSpan="6" style={{ textAlign: "center" }}>
                  No payments found.
                </td>
              </tr>
            ) : (
              payments.map((payment) => {
                const method = payment.payment_method || "";

                return (
                  <tr key={payment.payment_id}>
                    <td>{payment.payment_id}</td>
                    <td>{payment.order_id}</td>
                    <td>{payment.customer_name || "Unknown"}</td>
                    <td>
                      {payment.payment_date
                        ? new Date(payment.payment_date).toLocaleDateString()
                        : payment.created_at
                          ? new Date(payment.created_at).toLocaleDateString()
                          : "—"}
                    </td>
                    <td>
                      <span className={`badge badge-${method.toLowerCase()}`}>
                        {method}
                      </span>
                    </td>
                    <td className="num">
                      {formatAmount(payment.amount)}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>

          <tfoot>
            <tr>
              <td colSpan="5">Total</td>
              <td className="num">{formatAmount(totalCollected)}</td>
            </tr>
          </tfoot>
        </table>
      </div>

      <section className="form-panel">
        <h2>Add Payment</h2>

        <form className="form-grid" onSubmit={handleAddPayment}>
          <div className="form-field">
            <label>Order</label>
            <select
              className="field-select"
              name="order_id"
              value={form.order_id}
              onChange={handleInputChange}
              required
            >
              <option value="">Select order</option>

              {orders.map((order) => (
                <option key={order.order_id} value={order.order_id}>
                  Order {order.order_id} — {order.customer_name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label>Amount</label>
            <input
              type="number"
              name="amount"
              min="0.01"
              step="0.01"
              placeholder="0.00"
              value={form.amount}
              onChange={handleInputChange}
              required
            />
          </div>

          <div className="form-field">
            <label>Payment Method</label>
            <select
              className="field-select"
              name="payment_method"
              value={form.payment_method}
              onChange={handleInputChange}
            >
              <option value="Cash">Cash</option>
              <option value="GCash">GCash</option>
              <option value="Maya">Maya</option>
            </select>
          </div>

          <button
            className="btn btn-add form-submit"
            type="submit"
            disabled={isSaving}
          >
            {isSaving ? "Saving..." : "Add Payment"}
          </button>
        </form>
      </section>
    </main>
  );
}

export default Payments;
