import React, { useEffect, useState } from "react";
import { Nav } from "react-bootstrap";

function Sidebar({ isOpen }) {
  const [profile, setProfile] = useState({ username: "Guest", avatar: null });
  const [openSettings, setOpenSettings] = useState(false);

  useEffect(() => {
    try {
      const username = localStorage.getItem("username") || "Guest";
      const avatar = localStorage.getItem("avatar") || null;
      setProfile({ username, avatar });
    } catch (err) {
      console.error("Sidebar: failed to read profile", err);
    }
  }, []);

  const initialsFor = (name) => {
    if (!name) return "G";
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  return (
    <div
      className={`bg-dark text-white p-3 vh-100 d-flex flex-column transition`}
      style={{
        width: isOpen ? "250px" : "60px",
        transition: "width 0.3s",
      }}
    >
      <h2
        className="text-center mb-4"
        style={{ display: isOpen ? "block" : "none" }}
      >
        Finance ERP
      </h2>

      <Nav className="flex-column">
        <Nav.Link href="/" className="text-white">
          <i className="fa fa-home me-2"></i> {isOpen && "Home"}
        </Nav.Link>
        <Nav.Link href="customers" className="text-white">
          <i className="fa fa-box me-2"></i> {isOpen && "Customers"}
        </Nav.Link>
        <Nav.Link href="locations" className="text-white">
          <i className="fa fa-store me-2"></i> {isOpen && "Locations"}
        </Nav.Link>
        <Nav.Link href="finances" className="text-white">
          <i className="fa fa-money-bill me-2"></i> {isOpen && "Finances"}
        </Nav.Link>
        <Nav.Link href="users" className="text-white">
          <i className="fa fa-user me-2"></i> {isOpen && "Users"}
        </Nav.Link>

        {/* Settings menu with toggle */}
        <div>
          <Nav.Link
            onClick={() => setOpenSettings(!openSettings)}
            className="text-white"
          >
            <i className="fa fa-cog me-2"></i> {isOpen && "Settings"}
            {isOpen && (
              <i
                className={`fa ms-auto ${
                  openSettings ? "fa-chevron-up" : "fa-chevron-down"
                }`}
                style={{ float: "right" }}
              />
            )}
          </Nav.Link>

          {openSettings && isOpen && (
            <div className="ms-4">
              <Nav.Link href="masters" className="text-white">
                Masters
              </Nav.Link>
              <Nav.Link href="roles" className="text-white">
                Roles
              </Nav.Link>
              <Nav.Link href="permissions" className="text-white">
                Permissions
              </Nav.Link>
            </div>
          )}
        </div>
      </Nav>

      {/* Bottom Profile + Logout */}
      <div className="mt-auto">
        <Nav.Link href="users" className="text-white d-flex align-items-center">
          {profile.avatar ? (
            <img
              src={profile.avatar}
              alt="avatar"
              className="rounded-circle me-2"
              style={{
                width: isOpen ? 36 : 40,
                height: isOpen ? 36 : 40,
                objectFit: "cover",
              }}
            />
          ) : (
            <div
              className="bg-secondary text-white rounded-circle d-flex align-items-center justify-content-center me-2"
              style={{
                width: isOpen ? 36 : 40,
                height: isOpen ? 36 : 40,
                fontWeight: 600,
              }}
            >
              {profile.username && profile.username !== "Guest" ? (
                initialsFor(profile.username)
              ) : (
                <i className="fa fa-user" />
              )}
            </div>
          )}
          {isOpen && <span>{profile.username}</span>}
        </Nav.Link>

        <Nav.Link
          href="login"
          className="text-white"
          onClick={() => {
            localStorage.clear();
          }}
        >
          <i className="fa fa-sign-out-alt me-2"></i> {isOpen && "Log Out"}
        </Nav.Link>
      </div>
    </div>
  );
}

export default Sidebar;
