
import { useEffect, useState } from "react";
import "../css/ServiceTypes.css";

function ServiceTypes() {
  const [serviceTypes, setServiceTypes] = useState([]);
  const [typeName, setTypeName] = useState("");
  const [loading, setLoading] = useState(true);

  // GET SERVICE TYPES
  const fetchServiceTypes = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/service-types");

      if (!response.ok) {
        throw new Error("Failed to load service types.");
      }

      const data = await response.json();
      setServiceTypes(data);
    } catch (error) {
      console.error(error);
      alert("Unable to load service types. Check your backend.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServiceTypes();
  }, []);

  // ADD SERVICE TYPE
  const handleAdd = async () => {
    if (!typeName.trim()) {
      alert("Please enter a service type name.");
      return;
    }

    try {
      const response = await fetch(
        "http://localhost:5000/api/service-types",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            type_name: typeName.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to add service type.");
      }

      setTypeName("");
      await fetchServiceTypes();
      alert("Service type added successfully!");
    } catch (error) {
      console.error("Add error:", error);
      alert(error.message);
    }
  };

  // DELETE SERVICE TYPE
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this service type?"
    );

    if (!confirmDelete) return;

    try {
      const response = await fetch(
        `http://localhost:5000/api/service-types/${id}`,
        {
          method: "DELETE",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete service type.");
      }

      await fetchServiceTypes();
      alert("Service type deleted successfully!");
    } catch (error) {
      console.error("Delete error:", error);
      alert(error.message);
    }
  };

  return (
    <div className="service-type-content">
      <div className="heading-row">
        <h1>Service Type</h1>
      </div>

      <div className="table-wrap">
        <table className="service-type-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Service Type</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="3">Loading service types...</td>
              </tr>
            ) : serviceTypes.length === 0 ? (
              <tr>
                <td colSpan="3">No service types found.</td>
              </tr>
            ) : (
              serviceTypes.map((type) => (
                <tr key={type.service_type_id}>
                  <td>{type.service_type_id}</td>
                  <td>{type.type_name}</td>
                  <td>
                    <div className="service-type-actions">
                      <button
                        className="btn btn-delete-type"
                        type="button"
                        onClick={() =>
                          handleDelete(type.service_type_id)
                        }
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <section className="service-type-form">
        <h2>Add Service Type</h2>

        <div className="service-type-form-row">
          <input
            type="text"
            placeholder="Service type name"
            aria-label="Service type name"
            value={typeName}
            onChange={(e) => setTypeName(e.target.value)}
          />

          <button
            className="btn btn-add-type"
            type="button"
            onClick={handleAdd}
          >
            Add Service Type
          </button>
        </div>
      </section>
    </div>
  );
}

export default ServiceTypes;
