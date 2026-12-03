import { BrowserRouter, Routes, Route } from "react-router-dom";

import DashboardLayout from "./layouts/DashboardLayout";

import Overview from "./pages/Overview";
import Blocks from "./pages/Blocks";
import Transactions from "./pages/Transactions";
import WalletExplorer from "./pages/WalletExplorer";
import TokenHolders from "./pages/TokenHolders";
import AIAssistant from "./pages/AIAssistant";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<DashboardLayout />}>
          <Route path="/" element={<Overview />} />
          <Route path="/blocks" element={<Blocks />} />
          <Route path="/transactions" element={<Transactions />} />
          <Route path="/wallet-explorer" element={<WalletExplorer />} />
          <Route path="/holders" element={<TokenHolders />} />
          <Route path="/ai-assistant" element={<AIAssistant />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
