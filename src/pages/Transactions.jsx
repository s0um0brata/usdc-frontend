import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  getRecentUSDCTransfers,
  getGlobalUSDCAnalytics,
  searchUSDCTransfers,
} from "../services/api";
import {
  ArrowLeftRight,
  Coins,
  TrendingUp,
  Users,
  ExternalLink,
  Search,
  X,
  Copy,
} from "lucide-react";
import "./Transactions.css";
import { AnimatePresence, motion } from "framer-motion";

// Transaction Statistics Card
function TransactionStatCard({ icon: Icon, label, value, loading }) {
  return (
    <div className="transactions-stat-card">
      <div className="transactions-stat-icon">
        <Icon size={19} />
      </div>

      <div className="transactions-stat-content">
        <p>{label}</p>

        {loading ? (
          <span className="transaction-stat-skeleton" />
        ) : (
          <h3>{value ?? "N/A"}</h3>
        )}
      </div>
    </div>
  );
}

// Format Transaction Timestamp
function formatTransactionDate(timestamp) {
  if (!timestamp) return "—";

  return new Date(Number(timestamp) * 1000).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// Shorten Wallet Address / Transaction Hash
function shortenAddress(address) {
  if (!address) return "—";

  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

// Format USDC Amount
function formatUSDCAmount(amount) {
  return Number(amount || 0).toLocaleString("en-US", {
    maximumFractionDigits: 6,
  });
}

// Main Transactions Explorer
export default function Transactions() {
  const [transfers, setTransfers] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [activeSearch, setActiveSearch] = useState("");
  const [selectedTransfer, setSelectedTransfer] = useState(null);
  const [copiedField, setCopiedField] = useState("");
  const transactionDetailsRef = useRef(null);
  const [searchParams] = useSearchParams();

  const limit = 10;

  const handleCopy = async (value, field) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);

      setTimeout(() => {
        setCopiedField("");
      }, 2000);
    } catch (error) {
      console.error("Unable to copy:", error);
    }
  };

  const handleSearch = (event) => {
    event.preventDefault();

    const query = searchInput.trim();

    if (!query) {
      setActiveSearch("");
      setPage(1);
      return;
    }

    setPage(1);
    setActiveSearch(query);
  };

  const clearSearch = () => {
    setSearchInput("");
    setActiveSearch("");
    setPage(1);
  };

  const getTransactionDirection = (transfer) => {
    if (!activeSearch || !/^0x[a-fA-F0-9]{40}$/.test(activeSearch)) {
      return null;
    }

    const wallet = activeSearch.toLowerCase();

    if (transfer.from_address?.toLowerCase() === wallet) {
      return "Sent";
    }

    if (transfer.to_address?.toLowerCase() === wallet) {
      return "Received";
    }

    return null;
  };

  // Fetch Transactions and Analytics
  useEffect(() => {
    let isMounted = true;

    const fetchTransactionData = async () => {
      try {
        setLoading(true);
        setError("");

        const transferPromise = activeSearch
          ? searchUSDCTransfers(activeSearch, page, limit)
          : getRecentUSDCTransfers(page, limit);

        const [transferResponse, analyticsResponse] = await Promise.all([
          transferPromise,
          getGlobalUSDCAnalytics(),
        ]);

        if (!transferResponse.success || !analyticsResponse.success) {
          throw new Error("Unable to retrieve transaction data.");
        }

        if (isMounted) {
          setTransfers(transferResponse.transfers);
          setTotalPages(transferResponse.total_pages);
          setAnalytics(analyticsResponse.analytics);
        }
      } catch (err) {
        console.error("Transactions Explorer Error:", err);

        if (isMounted) {
          setError("Unable to load transaction data. Please try again.");
          setTransfers([]);
          setTotalPages(1);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchTransactionData();

    return () => {
      isMounted = false;
    };
  }, [page, activeSearch]);

  useEffect(() => {
    if (!selectedTransfer) return;

    const timeoutId = setTimeout(() => {
      transactionDetailsRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [selectedTransfer]);

  // Handle searches coming from the global topbar
  useEffect(() => {
    const query = searchParams.get("search")?.trim() || "";

    setSearchInput(query);
    setActiveSearch(query);
    setPage(1);
    setSelectedTransfer(null);
  }, [searchParams]);

  return (
    <div className="transactions-page">
      {/* Page Heading */}
      <div className="page-heading">
        <div>
          <h1>Transactions Explorer</h1>
          <p>Explore USDC transfer activity on Ethereum Mainnet.</p>
        </div>
      </div>

      {/* Error Message */}
      {error && <p className="transactions-error">{error}</p>}

      {/* Transaction Statistics */}
      <div className="transactions-stats-grid">
        <TransactionStatCard
          icon={ArrowLeftRight}
          label="Total Transfers"
          value={analytics?.total_transfers?.toLocaleString("en-US")}
          loading={loading && analytics === null}
        />

        <TransactionStatCard
          icon={Coins}
          label="Total Volume"
          value={
            analytics
              ? `${Number(analytics.total_volume).toLocaleString("en-US", {
                  maximumFractionDigits: 2,
                })} USDC`
              : null
          }
          loading={loading && analytics === null}
        />

        <TransactionStatCard
          icon={TrendingUp}
          label="Average Transfer"
          value={
            analytics
              ? `${Number(analytics.average_transfer).toLocaleString("en-US", {
                  maximumFractionDigits: 2,
                })} USDC`
              : null
          }
          loading={loading && analytics === null}
        />

        <TransactionStatCard
          icon={Users}
          label="Unique Senders"
          value={analytics?.unique_senders?.toLocaleString("en-US")}
          loading={loading && analytics === null}
        />
      </div>

      <div className="transactions-search-section">
        <form onSubmit={handleSearch} className="transactions-search-form">
          <Search size={19} className="transactions-search-icon" />

          <input
            type="text"
            placeholder="Search by transaction hash, wallet address or block number..."
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
          />

          {searchInput && (
            <button
              type="button"
              className="transactions-search-clear"
              onClick={clearSearch}
              aria-label="Clear search"
            >
              <X size={17} />
            </button>
          )}

          <button type="submit" className="transactions-search-button">
            Search
          </button>
        </form>

        {activeSearch && (
          <div className="transactions-search-active">
            <span>
              Search results for: <strong>{activeSearch}</strong>
            </span>

            <button type="button" onClick={clearSearch}>
              Clear search
            </button>
          </div>
        )}
      </div>

      {/* Transactions Table */}
      <div className="transactions-table-section">
        <div className="transactions-table-heading">
          <div>
            <h2>Recent Transactions</h2>
            <p>Latest recorded USDC transfers on Ethereum Mainnet</p>
          </div>

          <span className="transactions-count">
            {transfers.length} transactions
          </span>
        </div>

        <div className="transactions-table-wrapper">
          <table className="transactions-table">
            <thead>
              <tr>
                <th>Transaction</th>
                <th>Block</th>
                <th>Timestamp</th>
                <th>From</th>
                <th>To</th>
                <th>Amount</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                Array.from({ length: 6 }).map((_, index) => (
                  <tr key={index}>
                    {Array.from({ length: 6 }).map((_, cellIndex) => (
                      <td key={cellIndex}>
                        <span className="transaction-cell-skeleton" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : transfers.length > 0 ? (
                transfers.map((transfer) => (
                  <tr
                    key={`${transfer.transaction_hash}-${transfer.log_index}`}
                  >
                    {/* Transaction Hash */}
                    <td>
                      <button
                        type="button"
                        className="transaction-hash-link transaction-hash-button"
                        onClick={() => {
                          setSelectedTransfer(transfer);
                          setCopiedField("");
                        }}
                      >
                        {shortenAddress(transfer.transaction_hash)}
                        <ExternalLink size={13} />
                      </button>
                    </td>

                    {/* Block Number */}
                    <td>
                      <a
                        href={`https://etherscan.io/block/${transfer.block_number}`}
                        target="_blank"
                        rel="noreferrer"
                        className="transaction-block-link"
                      >
                        {Number(transfer.block_number).toLocaleString("en-US")}
                      </a>
                    </td>

                    {/* Timestamp */}
                    <td className="transaction-date">
                      {formatTransactionDate(transfer.block_timestamp)}
                    </td>

                    {/* Sender */}
                    <td>
                      <a
                        href={`https://etherscan.io/address/${transfer.from_address}`}
                        target="_blank"
                        rel="noreferrer"
                        className="transaction-address-link"
                      >
                        {shortenAddress(transfer.from_address)}
                      </a>
                    </td>

                    {/* Receiver */}
                    <td>
                      <a
                        href={`https://etherscan.io/address/${transfer.to_address}`}
                        target="_blank"
                        rel="noreferrer"
                        className="transaction-address-link"
                      >
                        {shortenAddress(transfer.to_address)}
                      </a>
                    </td>

                    {/* Amount */}
                    <td className="transaction-amount">
                      {formatUSDCAmount(transfer.amount)} USDC
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="transactions-empty">
                    No transactions found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Transaction Details Panel */}
        <AnimatePresence>
          {selectedTransfer && (
            <motion.div
              className="transaction-details-panel"
              ref={transactionDetailsRef}
              initial={{ opacity: 0, y: 20, height: 0 }}
              animate={{ opacity: 1, y: 0, height: "auto" }}
              exit={{ opacity: 0, y: 15, height: 0 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              style={{ overflow: "hidden" }}
            >
              <div
                className="transaction-details-panel"
                ref={transactionDetailsRef}
              >
                <div className="transaction-details-header">
                  <div>
                    <h3>Transaction Details</h3>
                    <p>USDC Transfer on Ethereum Mainnet</p>
                    {getTransactionDirection(selectedTransfer) && (
                      <span
                        className={`transaction-direction-badge ${getTransactionDirection(
                          selectedTransfer,
                        ).toLowerCase()}`}
                      >
                        {getTransactionDirection(selectedTransfer)}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    className="transaction-details-close"
                    onClick={() => {
                      setSelectedTransfer(null);
                      setCopiedField("");
                    }}
                    aria-label="Close transaction details"
                  >
                    <X size={19} />
                  </button>
                </div>

                <div className="transaction-details-grid">
                  {/* Transaction Hash */}
                  <div className="transaction-detail-item full-width">
                    <span>Transaction Hash</span>

                    <div className="transaction-detail-value">
                      <strong>{selectedTransfer.transaction_hash}</strong>

                      <button
                        type="button"
                        onClick={() =>
                          handleCopy(selectedTransfer.transaction_hash, "hash")
                        }
                        title="Copy transaction hash"
                      >
                        {copiedField === "hash" ? (
                          "Copied!"
                        ) : (
                          <Copy size={15} />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Block Number */}
                  <div className="transaction-detail-item">
                    <span>Block Number</span>

                    <div className="transaction-detail-value">
                      <strong>
                        {Number(selectedTransfer.block_number).toLocaleString(
                          "en-US",
                        )}
                      </strong>

                      <a
                        href={`https://etherscan.io/block/${selectedTransfer.block_number}`}
                        target="_blank"
                        rel="noreferrer"
                        title="View block on Etherscan"
                      >
                        <ExternalLink size={15} />
                      </a>
                    </div>
                  </div>

                  {/* Timestamp */}
                  <div className="transaction-detail-item">
                    <span>Timestamp</span>
                    <strong>
                      {formatTransactionDate(selectedTransfer.block_timestamp)}
                    </strong>
                  </div>

                  {/* Sender */}
                  <div
                    className={`transaction-detail-item full-width ${
                      activeSearch?.toLowerCase() ===
                      selectedTransfer.from_address?.toLowerCase()
                        ? "matched-wallet"
                        : ""
                    }`}
                  >
                    <span>
                      Sender Address
                      {activeSearch?.toLowerCase() ===
                        selectedTransfer.from_address?.toLowerCase() && (
                        <small className="wallet-match-label">
                          Searched Wallet
                        </small>
                      )}
                    </span>

                    <div className="transaction-detail-value">
                      <strong>{selectedTransfer.from_address}</strong>

                      <button
                        type="button"
                        onClick={() =>
                          handleCopy(selectedTransfer.from_address, "from")
                        }
                        title="Copy sender address"
                      >
                        {copiedField === "from" ? (
                          "Copied!"
                        ) : (
                          <Copy size={15} />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Receiver */}
                  <div
                    className={`transaction-detail-item full-width ${
                      activeSearch?.toLowerCase() ===
                      selectedTransfer.to_address?.toLowerCase()
                        ? "matched-wallet"
                        : ""
                    }`}
                  >
                    <span>
                      Receiver Address
                      {activeSearch?.toLowerCase() ===
                        selectedTransfer.to_address?.toLowerCase() && (
                        <small className="wallet-match-label">
                          Searched Wallet
                        </small>
                      )}
                    </span>

                    <div className="transaction-detail-value">
                      <strong>{selectedTransfer.to_address}</strong>

                      <button
                        type="button"
                        onClick={() =>
                          handleCopy(selectedTransfer.to_address, "to")
                        }
                        title="Copy receiver address"
                      >
                        {copiedField === "to" ? "Copied!" : <Copy size={15} />}
                      </button>
                    </div>
                  </div>

                  {/* Amount */}
                  <div className="transaction-detail-item">
                    <span>Transfer Amount</span>
                    <strong className="transaction-detail-amount">
                      {formatUSDCAmount(selectedTransfer.amount)} USDC
                    </strong>
                  </div>

                  {/* Log Index */}
                  <div className="transaction-detail-item">
                    <span>Log Index</span>
                    <strong>{selectedTransfer.log_index ?? "—"}</strong>
                  </div>
                </div>

                <div className="transaction-details-footer">
                  <a
                    href={`https://etherscan.io/tx/${selectedTransfer.transaction_hash}`}
                    target="_blank"
                    rel="noreferrer"
                    className="transaction-etherscan-button"
                  >
                    View on Etherscan
                    <ExternalLink size={15} />
                  </a>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Pagination */}
        <div className="transactions-pagination">
          <span>
            Page {page} of {totalPages}
          </span>

          <div>
            <button
              disabled={page <= 1 || loading}
              onClick={() => setPage((current) => current - 1)}
            >
              Previous
            </button>

            <button
              disabled={page >= totalPages || loading}
              onClick={() => setPage((current) => current + 1)}
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
