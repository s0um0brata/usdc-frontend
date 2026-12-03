import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { getGlobalUSDCAnalytics } from "../services/api";
import RecentTransfers from "../components/dashboard/RecentTransfers";
import WalletAnalytics from "../components/dashboard/WalletAnalytics";
import HolderAnalytics from "../components/dashboard/HolderAnalytics";

export default function Overview() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const fetchAnalytics = async () => {
      try {
        const response = await getGlobalUSDCAnalytics();

        if (!response.success) {
          throw new Error("Unable to fetch USDC analytics.");
        }

        if (isMounted) {
          setAnalytics(response.analytics);
          setError("");
        }
      } catch (error) {
        console.error("Analytics Error:", error);

        if (isMounted) {
          setError("Unable to refresh USDC analytics.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    // Initial fetch
    fetchAnalytics();

    // Refresh every 60 seconds
    const intervalId = setInterval(fetchAnalytics, 60000);

    return () => {
      isMounted = false;
      clearInterval(intervalId);
    };
  }, []);

  const formatNumber = (value) => {
    return Number(value).toLocaleString("en-US", {
      maximumFractionDigits: 2,
    });
  };

  const metricCards = analytics
    ? [
        {
          title: "Total Transfers",
          value: formatNumber(analytics.total_transfers),
          description: "Indexed USDC transfer events",
        },
        {
          title: "Total Volume",
          value: `${formatNumber(analytics.total_volume)} USDC`,
          description: "Total indexed transfer volume",
        },
        {
          title: "Average Transfer",
          value: `${formatNumber(analytics.average_transfer)} USDC`,
          description: "Average amount per transfer",
        },
        {
          title: "Unique Senders",
          value: formatNumber(analytics.unique_senders),
          description: "Distinct sending addresses",
        },
        {
          title: "Unique Receivers",
          value: formatNumber(analytics.unique_receivers),
          description: "Distinct receiving addresses",
        },
      ]
    : [];

  return (
    <div>
      <div className="page-heading">
        <h1>Dashboard Overview</h1>
        <p>Monitor USDC activity across Ethereum.</p>
      </div>

      <motion.div
        className="welcome-card"
        whileHover={{
          scale: 1.005,
          borderColor: "#A3E6B0",
        }}
        transition={{ duration: 0.25 }}
      >
        <div>
          <span>USDC ANALYTICS</span>
          <h2>Your blockchain intelligence starts here.</h2>
          <p>
            Explore token activity, transactions and on-chain analytics from
            Ethereum.
          </p>
        </div>
      </motion.div>

      <section className="analytics-section">
        <div className="section-heading">
          <div>
            <h2>Global Analytics</h2>
            <p>USDC activity indexed from Ethereum Mainnet.</p>
          </div>
        </div>

        {loading && (
          <p className="analytics-status">Loading USDC analytics...</p>
        )}

        {error && <p className="analytics-error">{error}</p>}

        {!loading && !error && analytics && (
          <div className="analytics-grid">
            {metricCards.map((card, index) => (
              <motion.div
                className="analytics-card"
                key={card.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.4,
                  delay: index * 0.08,
                }}
              >
                <span>{card.title}</span>
                <h3>{card.value}</h3>
                <p>{card.description}</p>
              </motion.div>
            ))}
          </div>
        )}
      </section>
      <WalletAnalytics />
      <RecentTransfers />
      <HolderAnalytics />
    </div>
  );
}
