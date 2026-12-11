
import { useState } from "react";
import { NavLink } from "react-router-dom";
import "../css/Sidebar.css";

function Sidebar() {
  const [isOpen, setIsOpen] = useState(false);

  const menuItems = [
    { name: "Dashboard", path: "/" },
    { name: "Customers", path: "/customer" },
    { name: "Services", path: "/services" },
    { name: "Staff", path: "/staff" },
    { name: "Service Type", path: "/service-types" },
    { name: "Laundry Orders", path: "/laundry-orders" },
    { name: "Payments", path: "/payments" },
  ];

  const closeSidebar = () => {
    setIsOpen(false);
  };

  return (
    <>
      <button
        className="mobile-menu-toggle"
        onClick={() => setIsOpen(!isOpen)}
        aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
      >
        {isOpen ? "✕" : "☰"}
      </button>

      {isOpen && (
        <div
          className="sidebar-overlay"
          onClick={closeSidebar}
        ></div>
      )}

      <aside className={`sidebar ${isOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-brand">
          <h2>Laundry Shop</h2>
          <p>Management System</p>
        </div>

        <nav className="sidebar-menu">
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              onClick={closeSidebar}
              className={({ isActive }) =>
                isActive ? "menu-link active" : "menu-link"
              }
            >
              {item.name}
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  );
}

export default Sidebar;
