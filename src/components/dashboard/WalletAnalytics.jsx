import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Search,
  Wallet,
  ArrowDownLeft,
  ArrowUpRight,
  Activity,
  Copy,
  ExternalLink,
} from "lucide-react";
import {
  getWalletUSDCAnalytics,
  getWalletUSDCBalance,
} from "../../services/api";
import WalletTransactions from "./WalletTransactions";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  LineChart,
  Line,
  Legend,
} from "recharts";

export default function WalletAnalytics() {
  const [walletAddress, setWalletAddress] = useState("");
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [balance, setBalance] = useState(null);
  const [copiedAddress, setCopiedAddress] = useState(false);
  const [searchParams] = useSearchParams();

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(analytics.wallet_address);
      setCopiedAddress(true);

      setTimeout(() => {
        setCopiedAddress(false);
      }, 2000);
    } catch (error) {
      console.error("Unable to copy wallet address:", error);
    }
  };

  const handleSearch = async (event, providedAddress) => {
    event?.preventDefault();

    const address = (providedAddress ?? walletAddress).trim();
    setWalletAddress(address);

    if (!/^0x[a-fA-F0-9]{40}$/.test(address)) {
      setError("Please enter a valid Ethereum wallet address.");
      setAnalytics(null);
      return;
    }

    try {
      setLoading(true);
      setError("");
      setAnalytics(null);

      const response = await getWalletUSDCAnalytics(address);

      const balanceResponse = await getWalletUSDCBalance(address);

      if (!balanceResponse.success) {
        throw new Error("Unable to fetch wallet balance.");
      }

      setBalance(balanceResponse.balance);

      if (!response.success) {
        throw new Error("Unable to fetch wallet analytics.");
      }

      setAnalytics(response.analytics);
    } catch (error) {
      console.error("Wallet Analytics Error:", error);
      setError("Unable to fetch analytics for this wallet. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Handle wallet searches coming from the global topbar
  useEffect(() => {
    const address = searchParams.get("address")?.trim();

    if (!address) return;

    setWalletAddress(address);
    handleSearch(null, address);
  }, [searchParams]);

  const handleClear = () => {
    setWalletAddress("");
    setAnalytics(null);
    setError("");
    setBalance(null);
  };

  const formatNumber = (value) => {
    return Number(value).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const formatWalletDate = (timestamp) => {
    if (!timestamp) return "Not available";

    return new Date(Number(timestamp) * 1000).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const activityData = analytics
    ? [
        {
          type: "Received",
          amount: Number(analytics.total_received),
        },
        {
          type: "Sent",
          amount: Number(analytics.total_sent),
        },
      ]
    : [];

  const timelineData =
    analytics?.activity_timeline?.map((item) => ({
      date: item.date,
      dateLabel: new Date(`${item.date}T00:00:00Z`).toLocaleDateString(
        "en-IN",
        {
          day: "2-digit",
          month: "short",
        },
      ),
      received: Number(item.received),
      sent: Number(item.sent),
    })) ?? [];

  const metricCards = analytics
    ? [
        {
          title: "Total Received",
          value: `${formatNumber(analytics.total_received)} USDC`,
          description: "Total USDC received by this wallet",
          icon: ArrowDownLeft,
        },
        {
          title: "Total Sent",
          value: `${formatNumber(analytics.total_sent)} USDC`,
          description: "Total USDC sent by this wallet",
          icon: ArrowUpRight,
        },
        {
          title: "Net Movement",
          value: `${formatNumber(analytics.net_movement)} USDC`,
          description: "Difference between received and sent",
          icon: Activity,
        },
        {
          title: "Total Transfers",
          value: Number(analytics.total_transfers).toLocaleString("en-US"),
          description: "Total indexed transfer events",
          icon: Wallet,
        },
      ]
    : [];

  return (
    <section className="wallet-analytics-section">
      <div className="section-heading">
        <div>
          <h2>Wallet Analytics</h2>
          <p>Explore USDC activity for any Ethereum wallet.</p>
        </div>
      </div>

      <form className="wallet-search-form" onSubmit={handleSearch}>
        <div className="wallet-search-input-wrapper">
          <Wallet size={19} />
          <input
            type="text"
            placeholder="Enter an Ethereum wallet address..."
            value={walletAddress}
            onChange={(event) => setWalletAddress(event.target.value)}
          />
        </div>

        <div className="wallet-search-actions">
          <button type="submit" disabled={loading}>
            <Search size={17} />
            {loading ? "Searching..." : "Search Wallet"}
          </button>

          <button
            type="button"
            className="wallet-clear-button"
            disabled={loading || (!walletAddress && !analytics && !error)}
            onClick={handleClear}
          >
            Clear
          </button>
        </div>
      </form>

      {error && <p className="wallet-analytics-error">{error}</p>}

      {loading && (
        <p className="wallet-analytics-status">Fetching wallet analytics...</p>
      )}

      {analytics && !loading && (
        <>
          <motion.div
            className="wallet-analytics-results"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <div className="wallet-result-heading">
              <div>
                <span>ANALYZED WALLET</span>
                <p>{analytics.wallet_address}</p>
              </div>

              <div className="wallet-address-actions">
                <button
                  type="button"
                  onClick={handleCopyAddress}
                  title="Copy wallet address"
                >
                  {copiedAddress ? (
                    "Copied!"
                  ) : (
                    <>
                      <Copy size={15} />
                      Copy
                    </>
                  )}
                </button>

                <a
                  href={`https://etherscan.io/address/${analytics.wallet_address}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="View wallet on Etherscan"
                >
                  <ExternalLink size={15} />
                  Etherscan
                </a>
              </div>
            </div>
            {/* Wallet Activity Period */}
            <motion.div
              className="wallet-activity-period"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
            >
              <div className="wallet-period-item">
                <span>FIRST INDEXED TRANSFER</span>
                <h4>
                  {formatWalletDate(analytics.first_transaction_timestamp)}
                </h4>
                <p>Earliest recorded USDC activity</p>
              </div>

              <div className="wallet-period-divider" />

              <div className="wallet-period-item">
                <span>LATEST INDEXED TRANSFER</span>
                <h4>
                  {formatWalletDate(analytics.latest_transaction_timestamp)}
                </h4>
                <p>Most recent recorded USDC activity</p>
              </div>
            </motion.div>
            {/* Live USDC Balance */}
            <motion.div
              className="wallet-live-balance-card"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
            >
              <div className="wallet-live-balance-info">
                <span> CURRENT USDC BALANCE</span>
                <h2>
                  {balance
                    ? Number(balance.balance).toLocaleString("en-US", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 6,
                      })
                    : "—"}{" "}
                  <small>USDC</small>
                </h2>
                <p>Live balance on Ethereum Mainnet</p>
              </div>

              <div className="wallet-live-balance-icon">
                <Wallet size={25} />
              </div>
            </motion.div>

            <div className="wallet-analytics-grid">
              {metricCards.map((card, index) => {
                const Icon = card.icon;

                return (
                  <motion.div
                    className="analytics-card wallet-analytics-card"
                    key={card.title}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.35,
                      delay: index * 0.08,
                    }}
                  >
                    <div className="wallet-metric-icon">
                      <Icon size={19} />
                    </div>

                    <span>{card.title}</span>
                    <h3>{card.value}</h3>
                    <p>{card.description}</p>
                  </motion.div>
                );
              })}
            </div>
            {/* Wallet Activity Chart */}
            <motion.div
              className="wallet-activity-chart-card"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
            >
              <div className="wallet-activity-chart-heading">
                <div>
                  <h3>Wallet Activity</h3>
                  <p>Incoming vs outgoing USDC volume</p>
                </div>
                <span>USDC</span>
              </div>

              <div className="wallet-activity-chart">
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart
                    data={activityData}
                    margin={{ top: 15, right: 15, left: 10, bottom: 5 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#2A3B30"
                      vertical={false}
                    />

                    <XAxis
                      dataKey="type"
                      stroke="#879B8C"
                      tickLine={false}
                      axisLine={false}
                    />

                    <YAxis
                      stroke="#879B8C"
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(value) =>
                        Number(value).toLocaleString("en-US")
                      }
                    />

                    <Tooltip
                      cursor={{ fill: "rgba(163, 230, 176, 0.05)" }}
                      contentStyle={{
                        background: "#15221B",
                        border: "1px solid #2A3B30",
                        borderRadius: "10px",
                        color: "#E6EEE8",
                      }}
                      formatter={(value) => [
                        `${Number(value).toLocaleString("en-US")} USDC`,
                        "Volume",
                      ]}
                    />

                    <Bar
                      dataKey="amount"
                      fill="#A3E6B0"
                      radius={[7, 7, 0, 0]}
                      maxBarSize={75}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </motion.div>

            <motion.div
              className="wallet-activity-chart-card wallet-timeline-card"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
            >
              <div className="wallet-chart-header">
                <div>
                  <h3>Historical Activity</h3>
                  <p>Daily incoming and outgoing USDC volume</p>
                </div>
                <Activity size={20} />
              </div>

              {timelineData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart
                    data={timelineData}
                    margin={{ top: 15, right: 15, left: 5, bottom: 5 }}
                  >
                    <CartesianGrid
                      stroke="#2A3B30"
                      strokeDasharray="3 3"
                      vertical={false}
                    />

                    <XAxis
                      dataKey="dateLabel"
                      stroke="#879B8C"
                      tick={{ fill: "#879B8C", fontSize: 11 }}
                    />

                    <YAxis
                      stroke="#879B8C"
                      tick={{ fill: "#879B8C", fontSize: 11 }}
                      width={75}
                    />

                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#15221B",
                        border: "1px solid #2A3B30",
                        borderRadius: "10px",
                        color: "#E6EEE8",
                      }}
                      formatter={(value, name) => [
                        `${Number(value).toLocaleString("en-US", {
                          maximumFractionDigits: 2,
                        })} USDC`,
                        name,
                      ]}
                    />

                    <Legend />

                    <Line
                      type="monotone"
                      dataKey="received"
                      name="Received"
                      stroke="#A3E6B0"
                      strokeWidth={2.5}
                      dot={{ r: 3 }}
                      activeDot={{ r: 6 }}
                    />

                    <Line
                      type="monotone"
                      dataKey="sent"
                      name="Sent"
                      stroke="#D6BD83"
                      strokeWidth={2.5}
                      dot={{ r: 3 }}
                      activeDot={{ r: 6 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="wallet-timeline-empty">
                  <Activity size={24} />
                  <p>No historical activity available for this wallet.</p>
                </div>
              )}
            </motion.div>

            {/* Net Movement Indicator */}
            <motion.div
              className={`wallet-net-movement ${
                Number(analytics.net_movement) > 0
                  ? "positive"
                  : Number(analytics.net_movement) < 0
                    ? "negative"
                    : "neutral"
              }`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
            >
              <div className="wallet-net-movement-info">
                <span>NET FLOW ANALYSIS</span>

                <h4>
                  {Number(analytics.net_movement) > 0
                    ? "Positive Net Movement"
                    : Number(analytics.net_movement) < 0
                      ? "Negative Net Movement"
                      : "Balanced Movement"}
                </h4>

                <p>
                  {Number(analytics.net_movement) > 0
                    ? "This wallet received more USDC than it sent."
                    : Number(analytics.net_movement) < 0
                      ? "This wallet sent more USDC than it received."
                      : "USDC received and sent are currently equal."}
                </p>
              </div>

              <strong>
                {Number(analytics.net_movement) > 0 ? "+" : ""}
                {Number(analytics.net_movement).toLocaleString("en-US", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 6,
                })}{" "}
                USDC
              </strong>
            </motion.div>
          </motion.div>

          <WalletTransactions walletAddress={analytics.wallet_address} />
        </>
      )}
    </section>
  );
}
