import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ExternalLink, ArrowDownLeft, ArrowUpRight } from "lucide-react";
import { getWalletUSDCTransfers } from "../../services/api";

export default function WalletTransactions({ walletAddress }) {
  const [transfers, setTransfers] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [totalTransfers, setTotalTransfers] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!walletAddress) return;

    let isMounted = true;

    const fetchTransfers = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getWalletUSDCTransfers(walletAddress, page, 20);

        if (!response.success) {
          throw new Error("Unable to fetch wallet transfers.");
        }

        if (isMounted) {
          setTransfers(response.transfers);
          setTotalPages(response.total_pages);
          setTotalTransfers(response.total_transfers);
        }
      } catch (error) {
        console.error("Wallet Transfers Error:", error);

        if (isMounted) {
          setError("Unable to load wallet transaction history.");
          setTransfers([]);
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
  }, [walletAddress, page]);

  const formatAmount = (amount) => {
    return Number(amount).toLocaleString("en-US", {
      maximumFractionDigits: 6,
    });
  };

  const shortenAddress = (address) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const shortenHash = (hash) => {
    return `${hash.slice(0, 10)}...${hash.slice(-6)}`;
  };

  const formatNumber = (value) => {
    return Number(value).toLocaleString("en-US");
  };

  return (
    <section className="wallet-transactions-section">
      <div className="section-heading">
        <div>
          <h2>Wallet Transaction History</h2>
          <p>{formatNumber(totalTransfers)} indexed USDC transfer events</p>
        </div>
      </div>

      {loading && (
        <p className="transfers-status">Loading wallet transactions...</p>
      )}

      {error && <p className="transfers-error">{error}</p>}

      {!loading && !error && (
        <>
          {transfers.length === 0 ? (
            <p className="transfers-status">
              No USDC transfers found for this wallet.
            </p>
          ) : (
            <div className="transfers-table-wrapper">
              <table className="transfers-table">
                <thead>
                  <tr>
                    <th>Transaction</th>
                    <th>Direction</th>
                    <th>Counterparty</th>
                    <th>Amount</th>
                    <th>Block</th>
                    <th>Details</th>
                  </tr>
                </thead>

                <tbody>
                  {transfers.map((transfer, index) => {
                    const isSent =
                      transfer.from_address.toLowerCase() ===
                      walletAddress.toLowerCase();

                    const counterparty = isSent
                      ? transfer.to_address
                      : transfer.from_address;

                    return (
                      <motion.tr
                        key={`${transfer.transaction_hash}-${transfer.log_index}`}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: 0.25,
                          delay: index * 0.025,
                        }}
                      >
                        <td>
                          <a
                            href={`https://etherscan.io/tx/${transfer.transaction_hash}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="transaction-hash transaction-explorer-link"
                            title={transfer.transaction_hash}
                          >
                            {shortenHash(transfer.transaction_hash)}
                          </a>
                        </td>

                        <td>
                          <span
                            className={`wallet-transfer-direction ${
                              isSent ? "sent" : "received"
                            }`}
                          >
                            {isSent ? (
                              <ArrowUpRight size={15} />
                            ) : (
                              <ArrowDownLeft size={15} />
                            )}
                            {isSent ? "Sent" : "Received"}
                          </span>
                        </td>

                        <td>
                          <a
                            href={`https://etherscan.io/address/${counterparty}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="wallet-address transaction-explorer-link"
                            title={counterparty}
                          >
                            {shortenAddress(counterparty)}
                          </a>
                        </td>

                        <td className="transfer-amount">
                          {formatAmount(transfer.amount)} USDC
                        </td>

                        <td className="block-number">
                          {formatNumber(transfer.block_number)}
                        </td>

                        <td>
                          <a
                            href={`https://etherscan.io/tx/${transfer.transaction_hash}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="transaction-link"
                            aria-label="View transaction on Etherscan"
                          >
                            <ExternalLink size={16} />
                          </a>
                        </td>
                      </motion.tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {totalPages > 1 && (
            <div className="transfers-pagination">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((current) => current - 1)}
              >
                Previous
              </button>

              <span>
                Page {page} of {totalPages}
              </span>

              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((current) => current + 1)}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
