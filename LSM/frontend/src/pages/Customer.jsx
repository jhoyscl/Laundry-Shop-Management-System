
import { useEffect, useState } from "react";
import "../css/Customer.css";
import API_URL from "../config/api";

function Customer() {
  const [customers, setCustomers] = useState([]);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");

  const CUSTOMER_API = `${API_URL}/api/customers`;

  // GET all customers
  const fetchCustomers = async () => {
    try {
      const response = await fetch(CUSTOMER_API);

      if (!response.ok) {
        throw new Error("Failed to fetch customers.");
      }

      const data = await response.json();
      setCustomers(data);
    } catch (error) {
      alert(error.message);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  // POST new customer
  const handleAddCustomer = async (e) => {
    e.preventDefault();

    if (!fullName.trim() || !phone.trim() || !address.trim()) {
      alert("Please complete all fields.");
      return;
    }

    try {
      const response = await fetch(CUSTOMER_API, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          full_name: fullName,
          phone,
          address,
        }),
      });

      if (!response.ok) {
        throw new Error(
          "Failed to add customer. Check if the phone number is already used."
        );
      }

      setFullName("");
      setPhone("");
      setAddress("");

      await fetchCustomers();
      alert("Customer added successfully!");
    } catch (error) {
      alert(error.message);
    }
  };

  // PUT update customer
  const handleEditCustomer = async (customer) => {
    const newName = prompt("Enter customer name:", customer.full_name);
    if (newName === null) return;

    const newPhone = prompt("Enter phone number:", customer.phone);
    if (newPhone === null) return;

    const newAddress = prompt("Enter address:", customer.address);
    if (newAddress === null) return;

    if (!newName.trim() || !newPhone.trim() || !newAddress.trim()) {
      alert("All fields are required.");
      return;
    }

    try {
      const response = await fetch(
        `${CUSTOMER_API}/${customer.customer_id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            full_name: newName,
            phone: newPhone,
            address: newAddress,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to update customer.");
      }

      await fetchCustomers();
      alert("Customer updated successfully!");
    } catch (error) {
      alert(error.message);
    }
  };

  // DELETE customer
  const handleDeleteCustomer = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this customer?"
    );

    if (!confirmDelete) return;

    try {
      const response = await fetch(`${CUSTOMER_API}/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to delete customer."
        );
      }

      await fetchCustomers();
      alert("Customer deleted successfully!");
    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <div className="customers-content">
      <div className="heading-row">
        <h1>Customers</h1>
      </div>

      <div className="table-wrap">
        <table className="customers-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Phone</th>
              <th>Address</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {customers.map((customer) => (
              <tr key={customer.customer_id}>
                <td>{customer.customer_id}</td>
                <td>{customer.full_name}</td>
                <td>{customer.phone}</td>
                <td>{customer.address}</td>
                <td>
                  <div className="customer-actions">
                    <button
                      className="btn btn-edit-customer"
                      type="button"
                      onClick={() => handleEditCustomer(customer)}
                    >
                      Edit
                    </button>

                    <button
                      className="btn btn-delete"
                      type="button"
                      onClick={() =>
                        handleDeleteCustomer(customer.customer_id)
                      }
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}

            {customers.length === 0 && (
              <tr>
                <td colSpan="5">No customers found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <section className="form-panel">
        <h2>Add Customer</h2>

        <form className="form-grid" onSubmit={handleAddCustomer}>
          <input
            type="text"
            placeholder="Full name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
          />

          <input
            type="tel"
            placeholder="Phone"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />

          <input
            type="text"
            placeholder="Address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          />

          <button className="btn btn-add" type="submit">
            Add Customer
          </button>
        </form>
      </section>
    </div>
  );
}

export default Customer;
