
import { useState, useEffect } from "react";
import "../css/LaundryOrders.css";
import API_URL from "../config/api";

function LaundryOrders() {
  const [orders, setOrders] = useState([]);
  const [items, setItems] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [staff, setStaff] = useState([]);
  const [services, setServices] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);

  // VIEW ORDER DETAILS
  const [viewingOrder, setViewingOrder] = useState(null);
  const [viewOrderItems, setViewOrderItems] = useState([]);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);

  // SEARCH AND FILTER
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [editForm, setEditForm] = useState({
    customer_id: "",
    staff_id: "",
    due_date: "",
    status: "Received",
    notes: "",
  });

  const [addForm, setAddForm] = useState({
    customer_id: "",
    staff_id: "",
    due_date: "",
    status: "Received",
    service_id: "",
    quantity: "",
    weight_kg: "",
    notes: "",
  });

  const [isSaving, setIsSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  // FILTERED ORDERS
  const filteredOrders = orders.filter((order) => {
    const search = searchTerm.toLowerCase().trim();

    const matchesSearch =
      String(order.id).toLowerCase().includes(search) ||
      String(order.customer || "").toLowerCase().includes(search) ||
      String(order.staff || "").toLowerCase().includes(search);

    const matchesStatus =
      statusFilter === "All" || order.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // FORMAT DATE FOR DATETIME-LOCAL INPUT
  const formatDateForInput = (dateValue) => {
    if (!dateValue) return "";

    const date = new Date(dateValue);
    const offset = date.getTimezoneOffset();
    const localDate = new Date(date.getTime() - offset * 60000);

    return localDate.toISOString().slice(0, 16);
  };

  // FETCH ORDERS AND ORDER ITEMS
  const fetchLaundryData = async () => {
    try {
      const [ordersResponse, itemsResponse] = await Promise.all([
        fetch(`${API_URL}/api/laundry-orders`),
        fetch(`${API_URL}/api/laundry-orders/items`),
      ]);

      if (!ordersResponse.ok || !itemsResponse.ok) {
        throw new Error("Failed to fetch laundry data.");
      }

      const ordersData = await ordersResponse.json();
      const itemsData = await itemsResponse.json();

      setOrders(
        ordersData.map((order) => ({
          id: order.order_id,
          customerId: order.customer_id,
          staffId: order.staff_id,
          customer: order.customer_name,
          staff: order.staff_name,
          orderDate: new Date(order.order_date).toLocaleString(),
          dueDate: new Date(order.due_date).toLocaleString(),
          dueDateValue: order.due_date,
          status: order.status,
          total: Number(order.total).toLocaleString("en-PH", {
            minimumFractionDigits: 2,
          }),
          paid: Number(order.paid).toLocaleString("en-PH", {
            minimumFractionDigits: 2,
          }),
          balance: Number(order.balance).toLocaleString("en-PH", {
            minimumFractionDigits: 2,
          }),
          notes: order.notes || "",
        }))
      );

      setItems(
        itemsData.map((item) => ({
          order: item.order_id,
          item: item.item_no,
          service: item.service_name,
          quantity: Number(item.quantity).toFixed(2),
          weight:
            item.weight_kg == null
              ? "—"
              : Number(item.weight_kg).toFixed(2),
          price: Number(item.unit_price).toFixed(2),
          subtotal: Number(item.subtotal).toLocaleString("en-PH", {
            minimumFractionDigits: 2,
          }),
        }))
      );
    } catch (error) {
      console.error("Laundry data error:", error);
      alert("Failed to load laundry data: " + error.message);
    }
  };

  // FETCH DROPDOWN DATA
  useEffect(() => {
    const fetchDropdownData = async () => {
      try {
        const [
          customersResponse,
          staffResponse,
          servicesResponse,
        ] = await Promise.all([
          fetch(`${API_URL}/api/customers`),
          fetch(`${API_URL}/api/staff`),
          fetch(`${API_URL}/api/services`),
        ]);

        if (
          !customersResponse.ok ||
          !staffResponse.ok ||
          !servicesResponse.ok
        ) {
          throw new Error("Failed to fetch dropdown data.");
        }

        setCustomers(await customersResponse.json());
        setStaff(await staffResponse.json());
        setServices(await servicesResponse.json());
      } catch (error) {
        console.error("Dropdown data error:", error);
      }
    };

    fetchLaundryData();
    fetchDropdownData();
  }, []);

  // CHECK IF SERVICE IS PER KG
  const isSelectedServicePerKg = () => {
    const selectedService = services.find(
      (service) =>
        Number(service.service_id) === Number(addForm.service_id)
    );

    return selectedService
      ? String(selectedService.pricing_unit).toLowerCase().includes("kg")
      : false;
  };

  // HANDLE SERVICE SELECTION
  const handleServiceChange = (event) => {
    const serviceId = event.target.value;

    const selectedService = services.find(
      (service) => Number(service.service_id) === Number(serviceId)
    );

    const isPerKg = selectedService
      ? String(selectedService.pricing_unit).toLowerCase().includes("kg")
      : false;

    setAddForm((previous) => ({
      ...previous,
      service_id: serviceId,
      weight_kg: isPerKg ? previous.quantity : "",
    }));
  };

  // HANDLE QUANTITY CHANGE
  const handleQuantityChange = (event) => {
    const quantity = event.target.value;

    setAddForm((previous) => {
      const selectedService = services.find(
        (service) =>
          Number(service.service_id) === Number(previous.service_id)
      );

      const isPerKg = selectedService
        ? String(selectedService.pricing_unit).toLowerCase().includes("kg")
        : false;

      return {
        ...previous,
        quantity,
        weight_kg: isPerKg ? quantity : previous.weight_kg,
      };
    });
  };

  // ADD LAUNDRY ORDER
  const handleAddOrder = async (event) => {
    event.preventDefault();

    if (
      !addForm.customer_id ||
      !addForm.staff_id ||
      !addForm.due_date ||
      !addForm.service_id ||
      !addForm.quantity
    ) {
      alert("Please complete all required fields.");
      return;
    }

    const selectedService = services.find(
      (service) =>
        Number(service.service_id) === Number(addForm.service_id)
    );

    if (!selectedService) {
      alert("Please select a valid service.");
      return;
    }

    const quantity = Number(addForm.quantity);
    const isPerKg = String(selectedService.pricing_unit)
      .toLowerCase()
      .includes("kg");

    const weight = isPerKg
      ? quantity
      : addForm.weight_kg
        ? Number(addForm.weight_kg)
        : null;

    if (!Number.isFinite(quantity) || quantity <= 0) {
      alert("Please enter a valid quantity.");
      return;
    }

    if (
      weight !== null &&
      (!Number.isFinite(weight) || weight <= 0)
    ) {
      alert("Please enter a valid weight.");
      return;
    }

    setIsSaving(true);

    try {
      const response = await fetch(
        `${API_URL}/api/laundry-orders`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            customer_id: Number(addForm.customer_id),
            staff_id: Number(addForm.staff_id),
            due_date: addForm.due_date,
            status: addForm.status,
            notes: addForm.notes,
            items: [
              {
                service_id: Number(addForm.service_id),
                quantity,
                weight_kg: weight,
                unit_price: Number(selectedService.current_price),
              },
            ],
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || result.message || "Failed to add order."
        );
      }

      await fetchLaundryData();

      setAddForm({
        customer_id: "",
        staff_id: "",
        due_date: "",
        status: "Received",
        service_id: "",
        quantity: "",
        weight_kg: "",
        notes: "",
      });

      alert("Laundry order added successfully!");
    } catch (error) {
      console.error("Add laundry order error:", error);
      alert("Failed to add laundry order: " + error.message);
    } finally {
      setIsSaving(false);
    }
  };

  // DELETE LAUNDRY ORDER
  const handleDeleteOrder = async (orderId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this laundry order?"
    );

    if (!confirmDelete) return;

    try {
      const response = await fetch(
        `${API_URL}/api/laundry-orders/${orderId}`,
        { method: "DELETE" }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || result.message || "Failed to delete order."
        );
      }

      await fetchLaundryData();

      if (selectedOrder?.id === orderId) {
        setSelectedOrder(null);
      }

      alert("Laundry order deleted successfully!");
    } catch (error) {
      console.error("Delete laundry order error:", error);
      alert("Failed to delete laundry order: " + error.message);
    }
  };

  // VIEW LAUNDRY ORDER DETAILS
  const handleViewDetails = async (orderId) => {
    setIsLoadingDetails(true);
    setViewingOrder(null);
    setViewOrderItems([]);

    try {
      const [orderResponse, itemsResponse] = await Promise.all([
        fetch(`${API_URL}/api/laundry-orders/${orderId}`),
        fetch(`${API_URL}/api/laundry-orders/${orderId}/items`),
      ]);

      const orderData = await orderResponse.json();
      const itemsData = await itemsResponse.json();

      if (!orderResponse.ok) {
        throw new Error(
          orderData.message || "Failed to fetch order details."
        );
      }

      if (!itemsResponse.ok) {
        throw new Error(
          itemsData.message || "Failed to fetch order items."
        );
      }

      setViewingOrder(orderData);
      setViewOrderItems(itemsData);
    } catch (error) {
      console.error("View order details error:", error);
      alert("Failed to load order details: " + error.message);
    } finally {
      setIsLoadingDetails(false);
    }
  };

  // CLOSE VIEW DETAILS
  const closeViewDetails = () => {
    setViewingOrder(null);
    setViewOrderItems([]);
  };

  // OPEN EDIT MODAL
  const openEditModal = (order) => {
    setSelectedOrder(order);

    setEditForm({
      customer_id: String(order.customerId),
      staff_id: String(order.staffId),
      due_date: formatDateForInput(order.dueDateValue),
      status: order.status,
      notes: order.notes || "",
    });
  };

  // CLOSE EDIT MODAL
  const closeEditModal = () => {
    setSelectedOrder(null);
  };

  // SAVE EDITED ORDER TO DATABASE
  const handleSaveChanges = async (event) => {
    event.preventDefault();

    if (
      !selectedOrder ||
      !editForm.customer_id ||
      !editForm.staff_id ||
      !editForm.due_date
    ) {
      alert("Please complete all required fields.");
      return;
    }

    setIsEditing(true);

    try {
      const response = await fetch(
        `${API_URL}/api/laundry-orders/${selectedOrder.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            customer_id: Number(editForm.customer_id),
            staff_id: Number(editForm.staff_id),
            due_date: editForm.due_date,
            status: editForm.status,
            notes: editForm.notes,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || result.message || "Failed to update order."
        );
      }

      await fetchLaundryData();

      closeEditModal();

      alert("Laundry order updated successfully!");
    } catch (error) {
      console.error("Update laundry order error:", error);
      alert("Failed to update laundry order: " + error.message);
    } finally {
      setIsEditing(false);
    }
  };

  return (
    <div className="orders-content">
      <div className="heading-row">
        <h1>Laundry Orders</h1>
      </div>

      {/* SEARCH AND FILTER */}
      <div className="orders-search-filter">
        <input
          type="text"
          className="orders-search-input"
          placeholder="Search order ID, customer, or staff..."
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
        />

        <select
          className="orders-status-filter"
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
        >
          <option value="All">All Status</option>
          <option value="Received">Received</option>
          <option value="Washing">Washing</option>
          <option value="Drying">Drying</option>
          <option value="Ready">Ready</option>
          <option value="Released">Released</option>
          <option value="Cancelled">Cancelled</option>
        </select>

        <button
          type="button"
          className="orders-clear-filter"
          onClick={() => {
            setSearchTerm("");
            setStatusFilter("All");
          }}
        >
          Clear
        </button>
      </div>

      {/* LAUNDRY ORDERS TABLE */}
      <div className="table-wrap">
        <table className="wide-table orders-table">
          <thead>
            <tr>
              <th>Order</th>
              <th>Customer</th>
              <th>Staff</th>
              <th>Order Date</th>
              <th>Due Date</th>
              <th>Status</th>
              <th className="num">Total</th>
              <th className="num">Paid</th>
              <th className="num">Balance</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredOrders.map((order) => (
              <tr key={order.id}>
                <td>{order.id}</td>
                <td>{order.customer}</td>
                <td>{order.staff}</td>
                <td>{order.orderDate}</td>
                <td>{order.dueDate}</td>
                <td>
                  <span className={`badge badge-${order.status.toLowerCase()}`}>
                    {order.status}
                  </span>
                </td>
                <td className="num">{order.total}</td>
                <td className="num">{order.paid}</td>
                <td className="num">{order.balance}</td>

                <td className="actions-cell">
                  <button
                    type="button"
                    className="order-action-btn"
                    onClick={() => handleViewDetails(order.id)}
                  >
                    View
                  </button>

                  <button
                    type="button"
                    className="order-action-btn btn-edit-order"
                    onClick={() => openEditModal(order)}
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    className="order-action-btn btn-delete-order"
                    onClick={() => handleDeleteOrder(order.id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}

            {filteredOrders.length === 0 && (
              <tr>
                <td colSpan="10">No matching laundry orders found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* ORDER ITEMS TABLE */}
      <section className="form-panel order-items-panel">
        <h2>Order Items</h2>

        <div className="table-wrap">
          <table className="wide-table items-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Item No</th>
                <th>Service</th>
                <th className="num">Quantity</th>
                <th className="num">Weight (kg)</th>
                <th className="num">Unit Price</th>
                <th className="num">Subtotal</th>
              </tr>
            </thead>

            <tbody>
              {items.map((item, index) => (
                <tr key={index}>
                  <td>{item.order}</td>
                  <td>{item.item}</td>
                  <td>{item.service}</td>
                  <td className="num">{item.quantity}</td>
                  <td className="num">{item.weight}</td>
                  <td className="num">{item.price}</td>
                  <td className="num">{item.subtotal}</td>
                </tr>
              ))}

              {items.length === 0 && (
                <tr>
                  <td colSpan="7">No order items found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* ADD LAUNDRY ORDER FORM */}
      <section className="form-panel">
        <form className="form-grid" onSubmit={handleAddOrder}>
          <div className="form-field">
            <label>Customer</label>
            <select
              className="field-select"
              value={addForm.customer_id}
              onChange={(event) =>
                setAddForm({ ...addForm, customer_id: event.target.value })
              }
              required
            >
              <option value="">Select customer</option>
              {customers.map((customer) => (
                <option key={customer.customer_id} value={customer.customer_id}>
                  {customer.full_name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label>Staff</label>
            <select
              className="field-select"
              value={addForm.staff_id}
              onChange={(event) =>
                setAddForm({ ...addForm, staff_id: event.target.value })
              }
              required
            >
              <option value="">Select staff</option>
              {staff.map((member) => (
                <option key={member.staff_id} value={member.staff_id}>
                  {member.full_name} ({member.role})
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label>Due Date</label>
            <input
              type="datetime-local"
              value={addForm.due_date}
              onChange={(event) =>
                setAddForm({ ...addForm, due_date: event.target.value })
              }
              required
            />
          </div>

          <div className="form-field">
            <label>Status</label>
            <select
              className="field-select"
              value={addForm.status}
              onChange={(event) =>
                setAddForm({ ...addForm, status: event.target.value })
              }
            >
              {[
                "Received",
                "Washing",
                "Drying",
                "Ready",
                "Released",
                "Cancelled",
              ].map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label>Service</label>
            <select
              className="field-select"
              value={addForm.service_id}
              onChange={handleServiceChange}
              required
            >
              <option value="">Select service</option>
              {services.map((service) => (
                <option key={service.service_id} value={service.service_id}>
                  {service.service_name} — ₱
                  {Number(service.current_price).toFixed(2)} /{" "}
                  {service.pricing_unit}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label>Quantity</label>
            <input
              type="number"
              min="0.01"
              step="0.01"
              placeholder="0.00"
              value={addForm.quantity}
              onChange={handleQuantityChange}
              required
            />
          </div>

          <div className="form-field">
            <label>Weight (kg)</label>
            <input
              type="number"
              min="0.01"
              step="0.01"
              placeholder="Optional"
              value={addForm.weight_kg}
              onChange={(event) =>
                setAddForm({ ...addForm, weight_kg: event.target.value })
              }
              readOnly={isSelectedServicePerKg()}
            />
          </div>

          <div className="form-field">
            <label>Notes</label>
            <input
              type="text"
              maxLength="255"
              placeholder="Optional notes"
              value={addForm.notes}
              onChange={(event) =>
                setAddForm({ ...addForm, notes: event.target.value })
              }
            />
          </div>

          <button
            className="btn btn-add form-submit"
            type="submit"
            disabled={isSaving}
          >
            {isSaving ? "Saving..." : "Add Order"}
          </button>
        </form>
      </section>

      {/* EDIT LAUNDRY ORDER MODAL */}
      {selectedOrder && (
        <div className="edit-modal-overlay" onClick={closeEditModal}>
          <div
            className="edit-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="edit-modal-header">
              <h2>Edit Laundry Order</h2>
              <button
                type="button"
                className="edit-modal-close"
                onClick={closeEditModal}
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleSaveChanges}>
              <div className="edit-modal-grid">
                <div className="form-field">
                  <label>Customer</label>
                  <select
                    value={editForm.customer_id}
                    onChange={(event) =>
                      setEditForm({
                        ...editForm,
                        customer_id: event.target.value,
                      })
                    }
                    required
                  >
                    <option value="">Select customer</option>
                    {customers.map((customer) => (
                      <option
                        key={customer.customer_id}
                        value={customer.customer_id}
                      >
                        {customer.full_name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-field">
                  <label>Staff</label>
                  <select
                    value={editForm.staff_id}
                    onChange={(event) =>
                      setEditForm({
                        ...editForm,
                        staff_id: event.target.value,
                      })
                    }
                    required
                  >
                    <option value="">Select staff</option>
                    {staff.map((member) => (
                      <option key={member.staff_id} value={member.staff_id}>
                        {member.full_name} ({member.role})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-field">
                  <label>Due Date</label>
                  <input
                    type="datetime-local"
                    value={editForm.due_date}
                    onChange={(event) =>
                      setEditForm({
                        ...editForm,
                        due_date: event.target.value,
                      })
                    }
                    required
                  />
                </div>

                <div className="form-field">
                  <label>Status</label>
                  <select
                    value={editForm.status}
                    onChange={(event) =>
                      setEditForm({
                        ...editForm,
                        status: event.target.value,
                      })
                    }
                  >
                    {[
                      "Received",
                      "Washing",
                      "Drying",
                      "Ready",
                      "Released",
                      "Cancelled",
                    ].map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-field edit-notes">
                  <label>Notes</label>
                  <input
                    type="text"
                    maxLength="255"
                    placeholder="Optional notes"
                    value={editForm.notes}
                    onChange={(event) =>
                      setEditForm({
                        ...editForm,
                        notes: event.target.value,
                      })
                    }
                  />
                </div>
              </div>

              <div className="edit-modal-actions">
                <button
                  type="button"
                  className="edit-cancel-btn"
                  onClick={closeEditModal}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="edit-save-btn"
                  disabled={isEditing}
                >
                  {isEditing ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* VIEW ORDER DETAILS MODAL */}
      {(isLoadingDetails || viewingOrder) && (
        <div
          className="edit-modal-overlay"
          onClick={closeViewDetails}
        >
          <div
            className="edit-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="edit-modal-header">
              <h2>Laundry Order Details</h2>
              <button
                type="button"
                className="edit-modal-close"
                onClick={closeViewDetails}
              >
                &times;
              </button>
            </div>

            {isLoadingDetails ? (
              <p>Loading order details...</p>
            ) : (
              <>
                <div className="edit-modal-grid">
                  <p>
                    <strong>Order ID:</strong> {viewingOrder.order_id}
                  </p>

                  <p>
                    <strong>Customer:</strong>{" "}
                    {customers.find(
                      (c) =>
                        Number(c.customer_id) ===
                        Number(viewingOrder.customer_id)
                    )?.full_name || "—"}
                  </p>

                  <p>
                    <strong>Staff:</strong>{" "}
                    {staff.find(
                      (s) =>
                        Number(s.staff_id) ===
                        Number(viewingOrder.staff_id)
                    )?.full_name || "—"}
                  </p>

                  <p>
                    <strong>Status:</strong> {viewingOrder.status}
                  </p>

                  <p>
                    <strong>Order Date:</strong>{" "}
                    {viewingOrder.order_date
                      ? new Date(viewingOrder.order_date).toLocaleString()
                      : "—"}
                  </p>

                  <p>
                    <strong>Due Date:</strong>{" "}
                    {viewingOrder.due_date
                      ? new Date(viewingOrder.due_date).toLocaleString()
                      : "—"}
                  </p>

                  <p>
                    <strong>Notes:</strong>{" "}
                    {viewingOrder.notes || "No notes"}
                  </p>
                </div>

                <h3>Order Items</h3>

                <div className="table-wrap">
                  <table className="wide-table">
                    <thead>
                      <tr>
                        <th>Service</th>
                        <th>Quantity</th>
                        <th>Weight (kg)</th>
                        <th>Unit Price</th>
                        <th>Subtotal</th>
                      </tr>
                    </thead>

                    <tbody>
                      {viewOrderItems.map((item) => (
                        <tr key={item.item_no}>
                          <td>{item.service_name}</td>
                          <td>{item.quantity}</td>
                          <td>{item.weight_kg ?? "—"}</td>
                          <td>
                            {Number(item.unit_price).toFixed(2)}
                          </td>
                          <td>
                            {Number(item.subtotal).toFixed(2)}
                          </td>
                        </tr>
                      ))}

                      {viewOrderItems.length === 0 && (
                        <tr>
                          <td colSpan="5">No order items found.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default LaundryOrders;
