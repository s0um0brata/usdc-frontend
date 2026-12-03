import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { getLatestBlocks, getBlockDetails } from "../services/api";
import { AnimatePresence, motion } from "framer-motion";
import {
  RefreshCw,
  ArrowLeftRight,
  Gauge,
  Fuel,
  Hash,
  X,
  Copy,
  Check,
} from "lucide-react";
import "./Blocks.css";

function BlocksSkeleton() {
  return (
    <div className="blocks-table-wrapper">
      <table className="blocks-table">
        <thead>
          <tr>
            <th>Block</th>
            <th>Timestamp</th>
            <th>Transactions</th>
            <th>Miner</th>
            <th>Gas Used</th>
            <th>Base Fee</th>
          </tr>
        </thead>

        <tbody>
          {Array.from({ length: 8 }).map((_, index) => (
            <tr key={index} className="skeleton-row">
              {Array.from({ length: 6 }).map((_, cellIndex) => (
                <td key={cellIndex}>
                  <span className="skeleton-line" />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function DetailValue({ loading, children }) {
  return loading ? (
    <span className="detail-value-skeleton" />
  ) : (
    <strong>{children}</strong>
  );
}

function CopyButton({ value }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 1500);
    } catch (error) {
      console.error("Unable to copy:", error);
    }
  };

  return (
    <button
      className="block-copy-btn"
      onClick={handleCopy}
      title={copied ? "Copied!" : "Copy to clipboard"}
      aria-label={copied ? "Copied" : "Copy to clipboard"}
    >
      {copied ? <Check size={15} /> : <Copy size={15} />}
    </button>
  );
}

export default function Blocks() {
  const [blocks, setBlocks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedBlock, setSelectedBlock] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState("");
  const [searchParams] = useSearchParams();

  const fetchBlocks = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getLatestBlocks(10);

      if (response.success) {
        setBlocks(response.blocks);
      } else {
        setError("Unable to retrieve Ethereum blocks.");
      }
    } catch (err) {
      setError("Failed to load blocks. Please try again.");
      console.error("Blocks API error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBlocks();
  }, []);

  const handleBlockSelect = async (block) => {
    setSelectedBlock({
      number: block.number,
      timestamp: block.timestamp ?? 0,
      hash: block.hash ?? "",
      parent_hash: block.parent_hash ?? "",
      miner: block.miner ?? "",
      transactions: block.transactions ?? 0,
      gas_used: block.gas_used ?? 0,
      gas_limit: block.gas_limit ?? 0,
      base_fee_per_gas: block.base_fee_per_gas ?? null,
    });
    setDetailsLoading(true);
    setDetailsError("");

    try {
      const response = await getBlockDetails(block.number);

      if (response.success) {
        setSelectedBlock(response.block);
      } else {
        setDetailsError("Unable to retrieve block details.");
      }
    } catch (error) {
      console.error("Block details error:", error);
      setDetailsError("Failed to load block details.");
    } finally {
      setDetailsLoading(false);
    }
  };

  // Handle block searches coming from the global topbar
  useEffect(() => {
    const blockNumber = searchParams.get("block");

    if (!blockNumber) return;

    const parsedBlockNumber = Number(blockNumber);

    if (!Number.isSafeInteger(parsedBlockNumber) || parsedBlockNumber <= 0) {
      return;
    }

    handleBlockSelect({ number: parsedBlockNumber });
  }, [searchParams]);

  return (
    <div className="blocks-page">
      <div className="page-heading">
        <div>
          <h1>Blocks Explorer</h1>
          <p>Explore the latest Ethereum Mainnet blocks.</p>
        </div>

        <button
          className="blocks-refresh-btn"
          onClick={fetchBlocks}
          disabled={loading}
        >
          <RefreshCw
            className={loading ? "refresh-icon spinning" : "refresh-icon"}
            size={16}
          />
          <span>{loading ? "Refreshing..." : "Refresh Blocks"}</span>
        </button>
      </div>
      {!error && (
        <div className="blocks-stats-grid">
          <div className="blocks-stat-card">
            <div className="blocks-stat-icon">
              <Hash size={19} />
            </div>
            <div>
              <p>Latest Block</p>
              <h3>
                {loading ? (
                  <span className="stat-skeleton" />
                ) : (
                  (blocks[0]?.number.toLocaleString() ?? "N/A")
                )}
              </h3>
            </div>
          </div>

          <div className="blocks-stat-card">
            <div className="blocks-stat-icon">
              <ArrowLeftRight size={19} />
            </div>
            <div>
              <p>Transactions</p>
              <h3>
                {loading ? (
                  <span className="stat-skeleton" />
                ) : (
                  (blocks[0]?.transactions.toLocaleString() ?? "N/A")
                )}
              </h3>
            </div>
          </div>

          <div className="blocks-stat-card">
            <div className="blocks-stat-icon">
              <Gauge size={19} />
            </div>
            <div>
              <p>Gas Utilization</p>
              <h3>
                {loading ? (
                  <span className="stat-skeleton" />
                ) : blocks[0] ? (
                  `${((blocks[0].gas_used / blocks[0].gas_limit) * 100).toFixed(2)}%`
                ) : (
                  "N/A"
                )}
              </h3>
            </div>
          </div>

          <div className="blocks-stat-card">
            <div className="blocks-stat-icon">
              <Fuel size={19} />
            </div>
            <div>
              <p>Base Fee</p>
              <h3>
                {loading ? (
                  <span className="stat-skeleton" />
                ) : blocks[0]?.base_fee_per_gas != null ? (
                  `${(blocks[0].base_fee_per_gas / 1e9).toFixed(4)} Gwei`
                ) : (
                  "N/A"
                )}
              </h3>
            </div>
          </div>
        </div>
      )}

      <AnimatePresence>
        {selectedBlock && (
          <motion.div
            className="block-details-panel"
            key="block-details"
            initial={{ opacity: 0, y: 8, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.99 }}
            transition={{ duration: 0.22, ease: "easeInOut" }}
          >
            <div className="block-details-header">
              <div>
                <h2>Block #{selectedBlock.number.toLocaleString()}</h2>
                <p>Ethereum Mainnet Block Details</p>
              </div>

              <button
                className="block-details-close"
                onClick={() => setSelectedBlock(null)}
                aria-label="Close block details"
              >
                <X size={19} />
              </button>
            </div>

            <div className="block-details-grid">
              <div className="block-detail-item">
                <span>Block Number</span>
                <DetailValue loading={detailsLoading}>
                  {selectedBlock.number.toLocaleString()}
                </DetailValue>
              </div>

              <div className="block-detail-item">
                <span>Timestamp</span>
                <DetailValue loading={detailsLoading}>
                  {new Date(selectedBlock.timestamp * 1000).toLocaleString()}
                </DetailValue>
              </div>

              <div className="block-detail-item full-width">
                <span>Block Hash</span>
                <div className="detail-copy-row">
                  <DetailValue loading={detailsLoading}>
                    {selectedBlock.hash}
                  </DetailValue>
                  {!detailsLoading && <CopyButton value={selectedBlock.hash} />}
                </div>
              </div>

              <div className="block-detail-item full-width">
                <span>Parent Hash</span>
                <div className="detail-copy-row">
                  <DetailValue loading={detailsLoading}>
                    {selectedBlock.parent_hash}
                  </DetailValue>
                  {!detailsLoading && (
                    <CopyButton value={selectedBlock.parent_hash} />
                  )}
                </div>
              </div>

              <div className="block-detail-item full-width">
                <span>Miner Address</span>
                <div className="detail-copy-row">
                  <DetailValue loading={detailsLoading}>
                    {selectedBlock.miner}
                  </DetailValue>
                  {!detailsLoading && (
                    <CopyButton value={selectedBlock.miner} />
                  )}
                </div>
              </div>

              <div className="block-detail-item">
                <span>Transactions</span>
                <DetailValue loading={detailsLoading}>
                  {selectedBlock.transactions.toLocaleString()}
                </DetailValue>
              </div>

              <div className="block-detail-item">
                <span>Gas Used</span>
                <DetailValue loading={detailsLoading}>
                  {selectedBlock.gas_used.toLocaleString()}
                </DetailValue>
              </div>

              <div className="block-detail-item">
                <span>Gas Limit</span>
                <DetailValue loading={detailsLoading}>
                  {selectedBlock.gas_limit.toLocaleString()}
                </DetailValue>
              </div>

              <div className="block-detail-item">
                <span>Gas Utilization</span>
                <DetailValue loading={detailsLoading}>
                  {(
                    (selectedBlock.gas_used / selectedBlock.gas_limit) *
                    100
                  ).toFixed(2)}
                  %
                </DetailValue>
              </div>

              <div className="block-detail-item">
                <span>Base Fee</span>
                <DetailValue loading={detailsLoading}>
                  {selectedBlock.base_fee_per_gas != null
                    ? (selectedBlock.base_fee_per_gas / 1e9).toFixed(4) +
                      " Gwei"
                    : "N/A"}
                </DetailValue>
              </div>
            </div>

            {detailsError && (
              <p className="block-details-error">{detailsError}</p>
            )}

            <a
              className="block-details-external-link"
              href={`https://etherscan.io/block/${selectedBlock.number}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              View on Etherscan ↗
            </a>
          </motion.div>
        )}
      </AnimatePresence>

      {loading && <BlocksSkeleton />}

      {error && <p>{error}</p>}

      {!loading && !error && (
        <div className="blocks-table-wrapper">
          <table className="blocks-table">
            <thead>
              <tr>
                <th>Block</th>
                <th>Timestamp</th>
                <th>Transactions</th>
                <th>Miner</th>
                <th>Gas Used</th>
                <th>Base Fee</th>
              </tr>
            </thead>

            <tbody>
              {blocks.map((block) => (
                <tr key={block.number}>
                  <td>
                    <button
                      className="blocks-number-link"
                      onClick={() => handleBlockSelect(block)}
                    >
                      {block.number.toLocaleString()}
                    </button>
                  </td>

                  <td>{new Date(block.timestamp * 1000).toLocaleString()}</td>

                  <td>{block.transactions.toLocaleString()}</td>

                  <td>
                    <a
                      href={`https://etherscan.io/address/${block.miner}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {block.miner.slice(0, 8)}...
                      {block.miner.slice(-6)}
                    </a>
                  </td>

                  <td>
                    {((block.gas_used / block.gas_limit) * 100).toFixed(2)}%
                  </td>

                  <td>
                    {block.base_fee_per_gas !== null
                      ? (block.base_fee_per_gas / 1e9).toFixed(4) + " Gwei"
                      : "N/A"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
