import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Blocks,
  ArrowLeftRight,
  Users,
  Bot,
  Settings,
  Coins,
  Wallet,
} from "lucide-react";

const menuItems = [
  { name: "Overview", path: "/", icon: LayoutDashboard },
  { name: "Blocks", path: "/blocks", icon: Blocks },
  { name: "Transactions", path: "/transactions", icon: ArrowLeftRight },
  { name: "Wallet Explorer", path: "/wallet-explorer", icon: Wallet },
  { name: "Token Holders", path: "/holders", icon: Users },
  { name: "AI Assistant", path: "/ai-assistant", icon: Bot },
];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-icon">
          <Coins size={23} />
        </div>
        <span>
          USDC<span className="brand-light">Analytics</span>
        </span>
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

      {/* <div className="sidebar-bottom">
        <Settings size={18} />
        <span>Settings</span>
      </div> */}
    </aside>
  );
}
