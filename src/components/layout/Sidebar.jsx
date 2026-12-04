
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Blocks,
  ArrowLeftRight,
  Users,
  Bot,
  Coins,
  Wallet,
  X,
} from "lucide-react";

const menuItems = [
  { name: "Overview", path: "/", icon: LayoutDashboard },
  { name: "Blocks", path: "/blocks", icon: Blocks },
  { name: "Transactions", path: "/transactions", icon: ArrowLeftRight },
  { name: "Wallet Explorer", path: "/wallet-explorer", icon: Wallet },
  { name: "Token Holders", path: "/holders", icon: Users },
  { name: "AI Assistant", path: "/ai-assistant", icon: Bot },
];

export default function Sidebar({ isOpen, onClose }) {
  return (
    <>
      {isOpen && (
        <div className="sidebar-overlay" onClick={onClose} />
      )}

      <aside className={`sidebar ${isOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-icon">
            <Coins size={23} />
          </div>

          <span>
            USDC<span className="brand-light">Analytics</span>
          </span>

          <button
            className="sidebar-close"
            onClick={onClose}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <div className="sidebar-section">
          <p className="sidebar-label">WORKSPACE</p>

          <nav>
            {menuItems.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === "/"}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `nav-link ${isActive ? "active" : ""}`
                  }
                >
                  <Icon size={19} />
                  <span>{item.name}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>
      </aside>
    </>
  );
}
