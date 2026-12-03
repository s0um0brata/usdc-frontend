import HolderAnalytics from "../components/dashboard/HolderAnalytics";
import "./TokenHolders.css";

export default function TokenHolders() {
  return (
    <div className="token-holders-page">
      <section className="token-holders-hero">
        <div className="token-holders-hero-content">
          <span>USDC ANALYTICS</span>

          <h1>
            Discover the
            <br />
            holders behind USDC.
          </h1>

          <p>
            Explore current USDC balances across sampled tracked wallets on
            Ethereum Mainnet and discover how tokens are distributed.
          </p>
        </div>

        <div className="token-holders-hero-art" aria-hidden="true">
          <div className="holder-orbit orbit-one">
            <div className="holder-orbit-node node-one" />
            <div className="holder-orbit-node node-two" />
          </div>

          <div className="holder-orbit orbit-two">
            <div className="holder-orbit-node node-three" />
          </div>

          <div className="holder-center-icon">
            <span>USDC</span>
          </div>
        </div>
      </section>

      <div className="token-holders-content">
        <HolderAnalytics />
      </div>
    </div>
  );
}
