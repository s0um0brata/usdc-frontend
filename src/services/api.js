const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

export const apiRequest = async (endpoint) => {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`);

    if (!response.ok) {
      throw new Error(`HTTP Error: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error("API Request Failed:", error);
    throw error;
  }
};

export const checkBackendHealth = async () => {
  return await apiRequest("/api/health");
};

// Fetch global USDC analytics
export const getGlobalUSDCAnalytics = async () => {
  return await apiRequest("/api/usdc/analytics");
};

// Fetch recent USDC transfers with pagination
export const getRecentUSDCTransfers = async (page = 1, limit = 10) => {
  return await apiRequest(
    `/api/usdc/saved-transfers?page=${page}&limit=${limit}`,
  );
};

// Fetch analytics for a specific Ethereum wallet
export const getWalletUSDCAnalytics = async (walletAddress) => {
  return await apiRequest(
    `/api/usdc/wallet/${encodeURIComponent(walletAddress)}/analytics`,
  );
};

// Fetch paginated USDC transfers for a specific wallet
export const getWalletUSDCTransfers = async (
  walletAddress,
  page = 1,
  limit = 20,
) => {
  return await apiRequest(
    `/api/usdc/wallet/${encodeURIComponent(walletAddress)}/transfers?page=${page}&limit=${limit}`,
  );
};

// Fetch USDC holder analytics from a random sample of tracked wallets
export const getUSDCHolderAnalytics = async (sampleSize = 50) => {
  return await apiRequest(`/api/usdc/holders/sample?sample_size=${sampleSize}`);
};

// Fetch the latest Ethereum blocks
export const getLatestBlocks = async (limit = 10) => {
  return await apiRequest(`/api/blockchain/blocks?limit=${limit}`);
};

// Fetch details of a specific Ethereum block
export const getBlockDetails = async (blockNumber) => {
  return await apiRequest(`/api/blockchain/blocks/${blockNumber}`);
};

export const searchUSDCTransfers = async (query, page = 1, limit = 10) =>
  apiRequest(
    `/api/usdc/search?query=${encodeURIComponent(query)}&page=${page}&limit=${limit}`,
  );

// Fetch live USDC balance for a specific Ethereum wallet
export const getWalletUSDCBalance = async (walletAddress) => {
  return await apiRequest(
    `/api/usdc/wallet/${encodeURIComponent(walletAddress)}/balance`,
  );
};

// Send a message to the AI Assistant
// Send conversation history to the AI Assistant
export const sendAIChatMessage = async (messages) => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/ai/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ messages }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "Failed to generate AI response.");
    }

    return data;
  } catch (error) {
    console.error("AI Chat Request Failed:", error);
    throw error;
  }
};
