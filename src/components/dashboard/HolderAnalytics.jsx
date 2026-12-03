import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Copy,
  Check,
  ExternalLink,
  RefreshCw,
  Wallet,
  Search,
} from "lucide-react";
import { getUSDCHolderAnalytics } from "../../services/api";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

export default function HolderAnalytics() {
  const [holders, setHolders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [totalTrackedWallets, setTotalTrackedWallets] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [sampledWallets, setSampledWallets] = useState(0);
  const [successfulChecks, setSuccessfulChecks] = useState(0);
  const [copiedAddress, setCopiedAddress] = useState("");
  const [selectedHolder, setSelectedHolder] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [balanceFilter, setBalanceFilter] = useState("all");

  const pageSize = 10;

  const filteredHolders = holders.filter((holder) => {
    const addressMatches = holder.wallet_address
      .toLowerCase()
      .includes(searchQuery.trim().toLowerCase());

    const balance = Number(holder.balance);

    let balanceMatches = true;

    switch (balanceFilter) {
      case "below100":
        balanceMatches = balance < 100;
        break;

      case "100-1000":
        balanceMatches = balance >= 100 && balance < 1000;
        break;

      case "1000-10000":
        balanceMatches = balance >= 1000 && balance < 10000;
        break;

      case "10000-100000":
        balanceMatches = balance >= 10000 && balance < 100000;
        break;

      case "above100000":
        balanceMatches = balance >= 100000;
        break;

      default:
        balanceMatches = true;
    }

    return addressMatches && balanceMatches;
  });

  const totalPages = Math.ceil(filteredHolders.length / pageSize);

  const paginatedHolders = filteredHolders.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  const distributionRanges = [
    { name: "0–100", min: 0, max: 100 },
    { name: "100–1K", min: 100, max: 1000 },
    { name: "1K–10K", min: 1000, max: 10000 },
    { name: "10K–100K", min: 10000, max: 100000 },
    { name: "100K+", min: 100000, max: Infinity },
  ];

  const distributionData = distributionRanges.map((range) => ({
    range: range.name,
    wallets: holders.filter((holder) => {
      const balance = Number(holder.balance);
      return balance >= range.min && balance < range.max;
    }).length,
  }));

  const handleCopyAddress = async (address) => {
    try {
      await navigator.clipboard.writeText(address);
      setCopiedAddress(address);

      setTimeout(() => {
        setCopiedAddress("");
      }, 2000);
    } catch (error) {
      console.error("Failed to copy wallet address:", error);
    }
  };

  const fetchHolders = async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);

      setError("");

      const response = await getUSDCHolderAnalytics(50);

      if (!response.success) {
        throw new Error("Unable to fetch holder analytics.");
      }

      setHolders(response.holders || []);
      setTotalTrackedWallets(response.total_tracked_wallets || 0);
      setSampledWallets(response.sampled_wallets || 0);
      setSuccessfulChecks(response.successful_calls || 0);
      setCurrentPage(1);
    } catch (error) {
      console.error("Holder Analytics Error:", error);
      setError("Unable to load USDC holder analytics.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchHolders();
  }, []);

  const shortenAddress = (address) => {
    if (!address) return "—";
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const formatBalance = (balance) =>
    Number(balance).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 6,
    });

  return (
    <section className="holder-analytics-section">
      <div className="section-heading holder-heading">
        <div>
          <h2>USDC Holder Analytics</h2>
          <p>
            Current balances of sampled tracked wallets on Ethereum Mainnet.
          </p>
        </div>

        <button
          className="holder-refresh-button"
          onClick={() => fetchHolders(true)}
          disabled={loading || refreshing}
          title="Refresh holder balances"
        >
          <RefreshCw
            size={15}
            className={refreshing ? "refresh-spinning" : ""}
          />
          <span>{refreshing ? "Refreshing..." : "Refresh"}</span>
        </button>
      </div>

      <div className="holder-summary">
        <div className="holder-summary-card">
          <div className="holder-summary-icon">
            <Wallet size={20} />
          </div>
          <div>
            <span>Tracked Wallets</span>
            <strong>{totalTrackedWallets.toLocaleString("en-US")}</strong>
          </div>
        </div>

        <div className="holder-summary-card">
          <div className="holder-summary-icon">
            <Wallet size={20} />
          </div>
          <div>
            <span>Sampled Wallets</span>
            <strong>{sampledWallets.toLocaleString("en-US")}</strong>
          </div>
        </div>

        <div className="holder-summary-card">
          <div className="holder-summary-icon">
            <Wallet size={20} />
          </div>
          <div>
            <span>Successful Balance Checks</span>
            <strong>{successfulChecks.toLocaleString("en-US")}</strong>
          </div>
        </div>

        <div className="holder-sample-label">
          Random sample · Live Ethereum balances
        </div>
      </div>

      <div className="holder-distribution-card">
        <div className="holder-distribution-header">
          <div>
            <h3>USDC Balance Distribution</h3>
            <p>Sampled wallets grouped by current USDC balance</p>
          </div>
        </div>

        <ResponsiveContainer width="100%" height={280}>
          <BarChart
            data={distributionData}
            margin={{ top: 15, right: 15, left: 5, bottom: 5 }}
          >
            <CartesianGrid
              stroke="#2A3B30"
              strokeDasharray="3 3"
              vertical={false}
            />

            <XAxis
              dataKey="range"
              stroke="#879B8C"
              tick={{ fill: "#879B8C", fontSize: 11 }}
            />

            <YAxis
              allowDecimals={false}
              stroke="#879B8C"
              tick={{ fill: "#879B8C", fontSize: 11 }}
            />

            <Tooltip
              contentStyle={{
                backgroundColor: "#15221B",
                border: "1px solid #2A3B30",
                borderRadius: "10px",
                color: "#E6EEE8",
              }}
              formatter={(value) => [`${value} wallets`, "Wallet Count"]}
            />

            <Bar
              dataKey="wallets"
              name="Wallets"
              fill="#A3E6B0"
              radius={[6, 6, 0, 0]}
              maxBarSize={55}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="holder-search-wrapper">
        <div className="holder-search-input">
          <Search size={17} />
          <input
            type="text"
            placeholder="Search wallet address..."
            value={searchQuery}
            onChange={(event) => {
              setSearchQuery(event.target.value);
              setCurrentPage(1);
            }}
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setCurrentPage(1);
              }}
              aria-label="Clear search"
            >
              ×
            </button>
          )}
        </div>

        <select
          className="holder-balance-filter"
          value={balanceFilter}
          onChange={(event) => {
            setBalanceFilter(event.target.value);
            setCurrentPage(1);
          }}
        >
          <option value="all">All Balances</option>
          <option value="below100">Below 100 USDC</option>
          <option value="100-1000">100 – 1,000 USDC</option>
          <option value="1000-10000">1,000 – 10,000 USDC</option>
          <option value="10000-100000">10,000 – 100,000 USDC</option>
          <option value="above100000">Above 100,000 USDC</option>
        </select>

        <span>
          {filteredHolders.length} of {holders.length} wallets
        </span>
      </div>

      <div className="transfers-table-wrapper">
        {loading ? (
          <div className="transfers-status">
            Loading USDC holder balances...
          </div>
        ) : error ? (
          <div className="transfers-error">{error}</div>
        ) : holders.length === 0 ? (
          <div className="transfers-status">No holder data available.</div>
        ) : (
          <table className="transfers-table">
            <thead>
              <tr>
                <th>Rank</th>
                <th>Wallet Address</th>
                <th>Current Balance</th>
                <th>Details</th>
              </tr>
            </thead>

            <tbody>
              {filteredHolders.length === 0 ? (
                <tr>
                  <td colSpan={4}>
                    <div className="holder-empty-state">
                      <Search size={26} />
                      <h3>No wallets found</h3>
                      <p>
                        No wallets match your search or selected balance range.
                      </p>

                      <button
                        type="button"
                        className="holder-clear-filters"
                        onClick={() => {
                          setSearchQuery("");
                          setBalanceFilter("all");
                          setCurrentPage(1);
                        }}
                      >
                        Clear Filters
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedHolders.map((holder, index) => (
                  <motion.tr
                    key={holder.wallet_address}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.025 }}
                  >
                    <td>
                      <span className="holder-rank">#{holder.rank}</span>
                    </td>

                    <td>
                      <div className="holder-address-cell">
                        <button
                          type="button"
                          className="wallet-address transaction-explorer-link holder-detail-trigger"
                          onClick={() => setSelectedHolder(holder)}
                          title="View holder details"
                        >
                          {shortenAddress(holder.wallet_address)}
                        </button>

                        <button
                          className="holder-copy-button"
                          onClick={() =>
                            handleCopyAddress(holder.wallet_address)
                          }
                          title={
                            copiedAddress === holder.wallet_address
                              ? "Copied!"
                              : "Copy wallet address"
                          }
                          aria-label="Copy wallet address"
                        >
                          {copiedAddress === holder.wallet_address ? (
                            <Check size={14} />
                          ) : (
                            <Copy size={14} />
                          )}
                        </button>
                      </div>
                    </td>

                    <td>
                      <span className="transfer-amount">
                        {formatBalance(holder.balance)} USDC
                      </span>
                    </td>

                    <td>
                      <a
                        className="transaction-link"
                        href={`https://etherscan.io/address/${holder.wallet_address}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="View wallet on Etherscan"
                      >
                        <ExternalLink size={15} />
                      </a>
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>

      {!loading && !error && filteredHolders.length > 0 && (
        <>
          <div className="transfers-pagination">
            <span>
              Showing {(currentPage - 1) * pageSize + 1}–
              {Math.min(currentPage * pageSize, filteredHolders.length)} of{" "}
              {filteredHolders.length} wallets
            </span>

            <div>
              <button
                onClick={() => setCurrentPage((page) => page - 1)}
                disabled={currentPage === 1}
              >
                Previous
              </button>

              <button
                onClick={() => setCurrentPage((page) => page + 1)}
                disabled={currentPage === totalPages}
              >
                Next
              </button>
            </div>
          </div>

          <div className="holder-footer">
            Page {currentPage} of {totalPages} · Ranked by current USDC balance
            within this random sample.
          </div>
        </>
      )}

      {createPortal(
        <AnimatePresence>
          {selectedHolder && (
            <motion.div
              className="holder-detail-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedHolder(null)}
            >
              <motion.div
                className="holder-detail-panel"
                initial={{ opacity: 0, y: 25, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 20, scale: 0.98 }}
                transition={{ duration: 0.25 }}
                onClick={(event) => event.stopPropagation()}
              >
                <div className="holder-detail-header">
                  <div>
                    <span>WALLET DETAILS</span>
                    <h3>Holder Overview</h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedHolder(null)}
                    aria-label="Close holder details"
                  >
                    ×
                  </button>
                </div>

                <div className="holder-detail-balance">
                  <span>Current USDC Balance</span>
                  <strong>{formatBalance(selectedHolder.balance)} USDC</strong>
                  <span>Sample ranking #{selectedHolder.rank}</span>
                </div>

                <div className="holder-detail-address">
                  <span>Wallet Address</span>
                  <p>{selectedHolder.wallet_address}</p>

                  <button
                    type="button"
                    onClick={() =>
                      handleCopyAddress(selectedHolder.wallet_address)
                    }
                  >
                    {copiedAddress === selectedHolder.wallet_address ? (
                      <Check size={15} />
                    ) : (
                      <Copy size={15} />
                    )}
                    {copiedAddress === selectedHolder.wallet_address
                      ? "Copied"
                      : "Copy Address"}
                  </button>
                </div>

                <a
                  className="holder-detail-explorer"
                  href={`https://etherscan.io/address/${selectedHolder.wallet_address}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  View on Etherscan
                  <ExternalLink size={15} />
                </a>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </section>
  );
}
