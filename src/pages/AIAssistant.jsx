import { useState, useRef, useEffect } from "react";
import {
  Bot,
  Send,
  Sparkles,
  User,
  RefreshCw,
  AlertCircle,
} from "lucide-react";
import "./AIAssistant.css";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { sendAIChatMessage } from "../services/api";

export default function AIAssistant() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const suggestions = [
    "What is USDC and how does it work?",
    "Explain how Ethereum transactions work.",
    "What is the purpose of gas fees?",
    "How can I analyze a USDC wallet?",
  ];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, loading]);

  const handleSendMessage = async (message = input) => {
    const trimmedMessage = message.trim();

    if (!trimmedMessage || loading) return;

    const userMessage = {
      id: Date.now(),
      role: "user",
      content: trimmedMessage,
    };

    const updatedMessages = [...messages, userMessage];

    setMessages(updatedMessages);
    setInput("");
    setError("");
    setLoading(true);

    try {
      const conversationHistory = updatedMessages
        .slice(-20)
        .map(({ role, content }) => ({
          role,
          content,
        }));

      const response = await sendAIChatMessage(conversationHistory);

      setMessages((previous) => [
        ...previous,
        {
          id: Date.now() + 1,
          role: "assistant",
          content: response.reply,
        },
      ]);
    } catch (err) {
      setError(err.message || "Unable to connect to the AI Assistant.");
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      handleSendMessage();
    }
  };

  const clearConversation = () => {
    setMessages([]);
    setError("");
    setInput("");
  };

  return (
    <div className="ai-assistant-page">
      <div className="ai-assistant-header">
        <div>
          <span className="ai-assistant-eyebrow">BLOCKCHAIN INTELLIGENCE</span>

          <h1>AI Assistant</h1>

          <p>Your intelligent companion for Ethereum and USDC analytics.</p>
        </div>

        <div className="ai-assistant-model">
          <span className="ai-status-dot" />
          Groq AI
        </div>
      </div>

      <div className="ai-chat-container">
        <div className="ai-chat-toolbar">
          <div className="ai-chat-title">
            <div className="ai-chat-icon">
              <Bot size={19} />
            </div>

            <div>
              <h3>USDC Intelligence</h3>
              <span>Blockchain AI Assistant</span>
            </div>
          </div>

          <button
            className="ai-clear-button"
            onClick={clearConversation}
            disabled={messages.length === 0 || loading}
            title="Clear conversation"
          >
            <RefreshCw size={14} />
            New Chat
          </button>
        </div>

        <div className="ai-chat-messages">
          {messages.length === 0 ? (
            <div className="ai-welcome">
              <div className="ai-welcome-icon">
                <Sparkles size={30} />
              </div>

              <h2>Explore blockchain with AI.</h2>

              <p>
                Ask questions about Ethereum, USDC, smart contracts,
                transactions, wallets, and blockchain technology.
              </p>

              <div className="ai-suggestions">
                {suggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => handleSendMessage(suggestion)}
                    disabled={loading}
                  >
                    <Sparkles size={14} />
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="ai-message-list">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`ai-message ${
                    message.role === "user"
                      ? "ai-user-message"
                      : "ai-assistant-message"
                  }`}
                >
                  <div className="ai-message-avatar">
                    {message.role === "user" ? (
                      <User size={17} />
                    ) : (
                      <Bot size={17} />
                    )}
                  </div>

                  <div className="ai-message-content">
                    <span className="ai-message-author">
                      {message.role === "user" ? "You" : "USDC Assistant"}
                    </span>

                    <div className="ai-message-text">
                      {message.role === "assistant" ? (
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                          {message.content}
                        </ReactMarkdown>
                      ) : (
                        message.content
                      )}
                    </div>
                  </div>
                </div>
              ))}

              {loading && (
                <div className="ai-message ai-assistant-message">
                  <div className="ai-message-avatar">
                    <Bot size={17} />
                  </div>

                  <div className="ai-message-content">
                    <span className="ai-message-author">USDC Assistant</span>

                    <div className="ai-typing-indicator">
                      <span />
                      <span />
                      <span />
                      <small>Thinking...</small>
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {error && (
          <div className="ai-chat-error">
            <AlertCircle size={16} />
            {error}
          </div>
        )}

        <div className="ai-chat-input-area">
          <div className="ai-chat-input-wrapper">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask anything about Ethereum or USDC..."
              rows={1}
              disabled={loading}
            />

            <button
              className="ai-send-button"
              onClick={() => handleSendMessage()}
              disabled={!input.trim() || loading}
              title="Send message"
            >
              <Send size={18} />
            </button>
          </div>

          <span className="ai-input-hint">
            Press Enter to send · Shift + Enter for a new line
          </span>
        </div>
      </div>
    </div>
  );
}
