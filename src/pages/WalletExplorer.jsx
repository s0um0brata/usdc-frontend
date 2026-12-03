export default function WalletExplorer() {
  return (
    <div className="wallet-explorer-page">
      <section className="wallet-explorer-hero">
        <div className="wallet-explorer-hero-content">
          <span>USDC ANALYTICS</span>
          <h1>
            Explore the world
            <br />
            behind every wallet.
          </h1>
          <p>
            Discover wallet activity, track USDC movements, and explore on-chain
            transactions on Ethereum.
          </p>
        </div>

        <div className="wallet-blockchain-art" aria-hidden="true">
          <svg viewBox="0 0 420 220" fill="none">
            <path
              d="M65 110 L150 55 L245 105 L345 45 M150 55 L160 165 L245 105 L330 175 M65 110 L160 165 L260 190"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeOpacity="0.4"
            />

            <path
              d="M150 55 L245 105 L330 175"
              stroke="currentColor"
              strokeWidth="1"
              strokeDasharray="5 7"
              strokeOpacity="0.5"
            />

            {[
              [65, 110],
              [150, 55],
              [245, 105],
              [345, 45],
              [160, 165],
              [330, 175],
              [260, 190],
            ].map(([x, y], index) => (
              <g key={index}>
                <circle
                  cx={x}
                  cy={y}
                  r="17"
                  fill="#A3E6B0"
                  fillOpacity="0.09"
                  stroke="#A3E6B0"
                  strokeOpacity="0.65"
                />
                <circle cx={x} cy={y} r="5" fill="#A3E6B0" />
              </g>
            ))}

            <rect
              x="225"
              y="85"
              width="40"
              height="40"
              rx="8"
              fill="#A3E6B0"
              fillOpacity="0.12"
              stroke="#A3E6B0"
              strokeOpacity="0.6"
            />
            <path
              d="M235 98 L255 98 M235 105 L255 105 M235 112 L250 112"
              stroke="#A3E6B0"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </section>

      <div className="wallet-explorer-content">
        <WalletAnalyticsSection />
      </div>
    </div>
  );
}

import WalletAnalyticsSection from "../components/dashboard/WalletAnalytics";
