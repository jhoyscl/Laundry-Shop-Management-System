
import { useEffect, useState } from "react";
import "../css/Staff.css";
import API_URL from "../config/api";

const STAFF_API = `${API_URL}/api/staff`;

function Staff() {
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const [formData, setFormData] = useState({
    full_name: "",
    role: "",
    phone: "",
    is_active: true,
  });

  const [editingId, setEditingId] = useState(null);

  // GET STAFF FROM DATABASE
  const fetchStaff = async () => {
    try {
      const response = await fetch(STAFF_API);

      if (!response.ok) {
        throw new Error("Failed to fetch staff.");
      }

      const data = await response.json();
      setStaff(data);
    } catch (error) {
      console.error("Fetch staff error:", error);
      setMessage("Unable to load staff records.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStaff();
  }, []);

  // HANDLE INPUT CHANGES
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: name === "is_active" ? value === "true" : value,
    }));
  };

  // CLEAR FORM
  const resetForm = () => {
    setFormData({
      full_name: "",
      role: "",
      phone: "",
      is_active: true,
    });

    setEditingId(null);
    setMessage("");
  };

  // ADD OR UPDATE STAFF
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      const url = editingId
        ? `${STAFF_API}/${editingId}`
        : STAFF_API;

      const method = editingId ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to save staff.");
      }

      await fetchStaff();

      setMessage(
        editingId
          ? "Staff updated successfully!"
          : "Staff added successfully!"
      );

      resetForm();
    } catch (error) {
      console.error("Save staff error:", error);
      setMessage(error.message);
    }
  };

  // EDIT STAFF
  const handleEdit = (member) => {
    setEditingId(member.staff_id);

    setFormData({
      full_name: member.full_name,
      role: member.role,
      phone: member.phone,
      is_active: member.is_active,
    });

    setMessage("");
  };

  return (
    <div className="staff-content">
      <div className="heading-row">
        <h1>Staff</h1>
      </div>

      {message && <p>{message}</p>}

      <div className="table-wrap staff-table-wrap">
        <table className="staff-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Role</th>
              <th>Phone</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="6">Loading staff...</td>
              </tr>
            ) : staff.length === 0 ? (
              <tr>
                <td colSpan="6">No staff records found.</td>
              </tr>
            ) : (
              staff.map((member) => (
                <tr key={member.staff_id}>
                  <td>{member.staff_id}</td>
                  <td>{member.full_name}</td>
                  <td>{member.role}</td>
                  <td>{member.phone}</td>

                  <td>
                    <span
                      className={
                        member.is_active
                          ? "status-active"
                          : "status-inactive"
                      }
                    >
                      {member.is_active ? "Active" : "Inactive"}
                    </span>
                  </td>

                  <td>
                    <button
                      className="btn btn-edit"
                      type="button"
                      onClick={() => handleEdit(member)}
                    >
                      Edit
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <section className="form-panel">
        <h2>{editingId ? "Edit Staff" : "Add Staff"}</h2>

        <form className="form-grid" onSubmit={handleSubmit}>
          <input
            type="text"
            name="full_name"
            placeholder="Full name"
            value={formData.full_name}
            onChange={handleChange}
            required
          />

          <select
            className="staff-role"
            name="role"
            value={formData.role}
            onChange={handleChange}
            required
          >
            <option value="" disabled>Select role</option>
            <option value="Cashier">Cashier</option>
            <option value="Laundry Attendant">
              Laundry Attendant
            </option>
            <option value="Manager">Manager</option>
          </select>

          <input
            type="tel"
            name="phone"
            placeholder="Phone"
            value={formData.phone}
            onChange={handleChange}
            required
          />

          {editingId && (
            <select
              name="is_active"
              value={String(formData.is_active)}
              onChange={handleChange}
            >
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </select>
          )}

          <button className="btn btn-add" type="submit">
            {editingId ? "Save Changes" : "Add Staff"}
          </button>

          {editingId && (
            <button
              className="btn btn-edit"
              type="button"
              onClick={resetForm}
            >
              Cancel
            </button>
          )}
        </form>
      </section>
    </div>
  );
}

export default Staff;
