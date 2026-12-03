import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ExternalLink, ArrowDownLeft, ArrowUpRight } from "lucide-react";
import { getRecentUSDCTransfers } from "../../services/api";

export default function RecentTransfers() {
  const [transfers, setTransfers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const limit = 10;

  useEffect(() => {
    let isMounted = true;

    const fetchTransfers = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getRecentUSDCTransfers(page, limit);

        if (!response.success) {
          throw new Error("Unable to fetch recent transfers.");
        }

        if (isMounted) {
          setTransfers(response.transfers);
          setTotalPages(response.total_pages);
        }
      } catch (error) {
        console.error("Recent Transfers Error:", error);

        if (isMounted) {
          setError("Unable to load recent transactions.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchTransfers();

    return () => {
      isMounted = false;
    };
  }, [page]);

  const shortenAddress = (address) => {
    if (!address) return "—";
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const shortenHash = (hash) => {
    if (!hash) return "—";
    return `${hash.slice(0, 10)}...${hash.slice(-6)}`;
  };

  const formatAmount = (amount) => {
    return Number(amount).toLocaleString("en-US", {
      maximumFractionDigits: 6,
    });
  };

  return (
    <section className="recent-transfers-section">
      <div className="section-heading">
        <div>
          <h2>Recent Transactions</h2>
          <p>Latest USDC transfer events on Ethereum Mainnet.</p>
        </div>
      </div>

      <div className="transfers-table-wrapper">
        {loading ? (
          <div className="transfers-status">Loading recent transactions...</div>
        ) : error ? (
          <div className="transfers-error">{error}</div>
        ) : transfers.length === 0 ? (
          <div className="transfers-status">No transactions found.</div>
        ) : (
          <table className="transfers-table">
            <thead>
              <tr>
                <th>Transaction</th>
                <th>Block</th>
                <th>From</th>
                <th>To</th>
                <th>Amount</th>
                <th>Details</th>
              </tr>
            </thead>

            <tbody>
              {transfers.map((transfer, index) => (
                <motion.tr
                  key={`${transfer.transaction_hash}-${transfer.log_index}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.3,
                    delay: index * 0.04,
                  }}
                >
                  <td>
                    <a
                      className="transaction-hash transaction-explorer-link"
                      href={`https://etherscan.io/tx/${transfer.transaction_hash}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="View transaction on Etherscan"
                    >
                      {shortenHash(transfer.transaction_hash)}
                    </a>
                  </td>

                  <td>
                    <span className="block-number">
                      {Number(transfer.block_number).toLocaleString("en-US")}
                    </span>
                  </td>

                  <td>
                    <a
                      className="wallet-address transaction-explorer-link"
                      href={`https://etherscan.io/address/${transfer.from_address}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="View sender wallet on Etherscan"
                    >
                      {shortenAddress(transfer.from_address)}
                    </a>
                  </td>

                  <td>
                    <a
                      className="wallet-address transaction-explorer-link"
                      href={`https://etherscan.io/address/${transfer.to_address}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="View receiver wallet on Etherscan"
                    >
                      {shortenAddress(transfer.to_address)}
                    </a>
                  </td>

                  <td>
                    <span className="transfer-amount">
                      {formatAmount(transfer.amount)} USDC
                    </span>
                  </td>

                  <td>
                    <a
                      className="transaction-link"
                      href={`https://etherscan.io/tx/${transfer.transaction_hash}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="View transaction on Etherscan"
                    >
                      <ExternalLink size={15} />
                    </a>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {!loading && !error && totalPages > 1 && (
        <div className="transfers-pagination">
          <span>
            Page {page.toLocaleString("en-US")} of{" "}
            {totalPages.toLocaleString("en-US")}
          </span>

          <div>
            <button
              onClick={() => setPage((current) => current - 1)}
              disabled={page === 1}
            >
              Previous
            </button>

            <button
              onClick={() => setPage((current) => current + 1)}
              disabled={page >= totalPages}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
