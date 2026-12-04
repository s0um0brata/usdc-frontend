import { useEffect, useRef, useState } from "react";
import {
  Search,
  Bell,
  Menu,
  ChevronDown,
  Blocks,
  ArrowLeftRight,
  Wallet,
  X,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { checkBackendHealth } from "../../services/api";

function detectSearchType(value) {
  const query = value.trim();

  if (!query) return null;

  if (
    /^\d+$/.test(query) &&
    Number.isSafeInteger(Number(query)) &&
    Number(query) > 0
  ) {
    return {
      type: "block",
      label: "Block Number",
      description: "Open block details",
      icon: Blocks,
    };
  }

  if (/^0x[a-fA-F0-9]{64}$/.test(query)) {
    return {
      type: "transaction",
      label: "Transaction Hash",
      description: "Find this transaction",
      icon: ArrowLeftRight,
    };
  }

  if (/^0x[a-fA-F0-9]{40}$/.test(query)) {
    return {
      type: "wallet",
      label: "Wallet Address",
      description: "Explore wallet analytics",
      icon: Wallet,
    };
  }

  return {
    type: "invalid",
    label: "Unsupported search",
    description:
      "Enter a valid block number, transaction hash, or wallet address",
    icon: Search,
  };
}

export default function Topbar({ onMenuClick, sidebarOpen }) {
  const navigate = useNavigate();
  const searchRef = useRef(null);

  const [backendStatus, setBackendStatus] = useState("checking");
  const [statusDropdownOpen, setStatusDropdownOpen] = useState(false);
  const [searchInput, setSearchInput] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);

  const searchResult = detectSearchType(searchInput);
  const SearchTypeIcon = searchResult?.icon;

  useEffect(() => {
    let mounted = true;

    const checkConnection = async () => {
      try {
        const data = await checkBackendHealth();

        if (mounted) {
          setBackendStatus(
            data.success && data.status === "healthy"
              ? "connected"
              : "disconnected",
          );
        }
      } catch {
        if (mounted) {
          setBackendStatus("disconnected");
        }
      }
    };

    checkConnection();

    return () => {
      mounted = false;
    };
  }, []);

  // Keyboard shortcut: Ctrl + K or Cmd + K
  useEffect(() => {
    const handleShortcut = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchRef.current?.focus();
        setSearchOpen(true);
      }

      if (event.key === "Escape") {
        setSearchOpen(false);
        searchRef.current?.blur();
      }
    };

    window.addEventListener("keydown", handleShortcut);

    return () => {
      window.removeEventListener("keydown", handleShortcut);
    };
  }, []);

  const handleSearch = (event) => {
    event.preventDefault();

    const query = searchInput.trim();
    const result = detectSearchType(query);

    if (!result || result.type === "invalid") {
      setSearchOpen(true);
      return;
    }

    setSearchOpen(false);

    if (result.type === "block") {
      navigate(`/blocks?block=${encodeURIComponent(query)}`);
    } else if (result.type === "transaction") {
      navigate(`/transactions?search=${encodeURIComponent(query)}`);
    } else if (result.type === "wallet") {
      navigate(`/wallet-explorer?address=${encodeURIComponent(query)}`);
    }

    setSearchInput("");
    searchRef.current?.blur();
  };

  const handleSearchChange = (event) => {
    setSearchInput(event.target.value);
    setSearchOpen(true);
  };

  const handleSearchClear = () => {
    setSearchInput("");
    setSearchOpen(false);
    searchRef.current?.focus();
  };

  return (
    <header className="topbar">
      <button
        className="mobile-menu"
        onClick={onMenuClick}
        aria-label={
          sidebarOpen ? "Close navigation menu" : "Open navigation menu"
        }
        aria-expanded={sidebarOpen}
      >
        <Menu size={21} />
      </button>

      <div className="topbar-search-container">
        <form className="topbar-search" onSubmit={handleSearch}>
          <Search size={18} className="topbar-search-icon" />

          <input
            ref={searchRef}
            type="text"
            placeholder="Search blocks, transactions, wallets..."
            value={searchInput}
            onChange={handleSearchChange}
            onFocus={() => {
              if (searchInput) setSearchOpen(true);
            }}
            autoComplete="off"
            aria-label="Search blocks, transactions, and wallets"
          />

          {searchInput ? (
            <button
              type="button"
              className="topbar-search-clear"
              onClick={handleSearchClear}
              aria-label="Clear search"
            >
              <X size={15} />
            </button>
          ) : (
            <span className="search-shortcut">Ctrl K</span>
          )}
        </form>

        {searchOpen && searchInput.trim() && searchResult && (
          <div className="topbar-search-dropdown">
            <div className="topbar-search-result">
              <div className="topbar-search-result-icon">
                <SearchTypeIcon size={18} />
              </div>

              <div className="topbar-search-result-content">
                <strong>{searchResult.label}</strong>
                <span>{searchResult.description}</span>
              </div>

              {searchResult.type !== "invalid" && (
                <span className="topbar-search-enter">Enter ↵</span>
              )}
            </div>

            {searchResult.type === "invalid" && (
              <div className="topbar-search-hint">
                Supported searches: block number, transaction hash (66
                characters), or wallet address (42 characters).
              </div>
            )}
          </div>
        )}
      </div>

      <div className="topbar-right">
        <div className="network-status">
          <span className="status-dot" />
          Ethereum Mainnet
        </div>

        <div
          className={`backend-status ${backendStatus}`}
          title="Python FastAPI backend status"
        >
          <span className="backend-status-dot" />

          <span>
            {backendStatus === "checking"
              ? "Checking API"
              : backendStatus === "connected"
                ? "API Connected"
                : "API Offline"}
          </span>
        </div>

        <div className="mobile-status-dropdown">
          <button
            className="mobile-status-trigger"
            onClick={() => setStatusDropdownOpen(!statusDropdownOpen)}
            aria-expanded={statusDropdownOpen}
            aria-label="Toggle network status"
          >
            <span className="status-dot" />
            <span>Network Status</span>
            <ChevronDown
              size={16}
              className={
                statusDropdownOpen
                  ? "dropdown-chevron open"
                  : "dropdown-chevron"
              }
            />
          </button>

          {statusDropdownOpen && (
            <div className="mobile-status-menu">
              <div className="mobile-menu-network-status">
                <span className="status-dot" />
                <span>Ethereum Mainnet</span>
              </div>

              <div className={`backend-status ${backendStatus}`}>
                <span className="backend-status-dot" />
                <span>
                  {backendStatus === "checking"
                    ? "Checking API"
                    : backendStatus === "connected"
                      ? "API Connected"
                      : "API Offline"}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
