
import { useState, useEffect } from "react";
import "../css/Services.css";
import API_URL from "../config/api";

function Services() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  // GET ALL SERVICES
  useEffect(() => {
    fetch(`${API_URL}/api/services`)
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to fetch services.");
        }
        return response.json();
      })
      .then((data) => {
        setServices(
          data.map((service) => ({
            id: service.service_id,
            name: service.service_name,
            unit: service.pricing_unit,
            price: String(service.current_price),
          }))
        );
      })
      .catch((error) => {
        console.error("Error fetching services:", error);
        alert("Unable to load services from the database.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  // HANDLE PRICE CHANGE
  const handlePriceChange = (id, newPrice) => {
    setServices((previousServices) =>
      previousServices.map((service) =>
        service.id === id
          ? { ...service, price: newPrice }
          : service
      )
    );
  };

  // SAVE PRICE
  const handleSave = async (service) => {
    if (service.price === "" || Number(service.price) < 0) {
      alert("Please enter a valid price.");
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/api/services/${service.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            current_price: Number(service.price),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to save price.");
      }

      alert(`${service.name} price saved successfully!`);
    } catch (error) {
      console.error("Save price error:", error);
      alert(error.message);
    }
  };

  return (
    <div className="services-content">
      <div className="heading-row">
        <h1>Services</h1>
      </div>

      <div className="table-wrap services-table-wrap">
        <table className="services-table">
          <thead>
            <tr>
              <th>Service</th>
              <th>Unit</th>
              <th>Current Price</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="4">Loading services...</td>
              </tr>
            ) : services.length === 0 ? (
              <tr>
                <td colSpan="4">No services found.</td>
              </tr>
            ) : (
              services.map((service) => (
                <tr key={service.id}>
                  <td>{service.name}</td>
                  <td>{service.unit}</td>
                  <td>
                    <input
                      className="price-input"
                      type="number"
                      min="0"
                      step="0.01"
                      value={service.price}
                      onChange={(event) =>
                        handlePriceChange(service.id, event.target.value)
                      }
                      aria-label={`${service.name} price`}
                    />
                  </td>
                  <td>
                    <button
                      className="btn btn-save"
                      type="button"
                      onClick={() => handleSave(service)}
                    >
                      Save Price
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Services;
