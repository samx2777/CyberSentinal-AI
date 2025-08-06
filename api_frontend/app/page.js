
"use client";
import ReactMarkdown from "react-markdown";

import styles from "./page.module.css";
import { useState, useEffect } from "react";

const CodeBlock = ({ children, className }) => {
  const [copied, setCopied] = useState(false);
  const language = className ? className.replace("language-", "") : "";

  const handleCopy = () => {
    navigator.clipboard.writeText(children).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div className={styles.codeBlockContainer}>
      <div className={styles.codeBlockHeader}>
        {language && <span className={styles.codeLanguage}>{language}</span>}
        <button onClick={handleCopy} className={styles.copyButton}>
          {copied ? "Copied!" : "Copy"}
        </button>
      </div>
      <pre className={styles.codeContent}>
        <code className={className}>{children}</code>
      </pre>
    </div>
  );
};

export default function Home() {
  const [input, setInput] = useState("");
  const [chatHistory, setChatHistory] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userPrompt = input;
    setInput(""); // Clear the input field immediately
    setLoading(true);

    try {
      const res = await fetch("http://localhost:8000/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_prompt: userPrompt }),
      });
      const data = await res.json();
      setChatHistory(prevHistory => [...prevHistory, { prompt: userPrompt, response: data.response }]);
    } catch (err) {
      setChatHistory(prevHistory => [...prevHistory, { prompt: userPrompt, response: "Error: " + err.message }]);
    }
    setLoading(false);
  };

  // Falling bits animation logic
  useEffect(() => {
    const bitsContainer = document.querySelector(`.${styles.fallingBits}`);
    if (!bitsContainer) return;
    const bitsCount = 40;
    const spans = [];
    for (let i = 0; i < bitsCount; i++) {
      const span = document.createElement('span');
      span.textContent = Math.random() > 0.5 ? '0' : '1';
      span.style.left = `${Math.random() * 100}vw`;
      span.style.animationDuration = `${1.8 + Math.random() * 2.5}s`;
      span.style.animationDelay = `${Math.random() * 2}s`;
      span.style.fontSize = `${1 + Math.random() * 1.5}rem`;
      bitsContainer.appendChild(span);
      spans.push(span);
    }
    return () => { spans.forEach(s => s.remove()); };
  }, []);

  return (
    <div className={styles.page}>
      <div className={styles.fallingBits}></div>
      <main className={styles.main}>
        <h1 className={styles.heading}>
          CyberSentinel AI
        </h1>
        <p className={styles.tagline}>Your dedicated AI for advanced cyber threat analysis and defense strategies.</p>
        {chatHistory.length === 0 && (
          <form onSubmit={handleSubmit} className={styles.initialForm}>
            <textarea
              rows="4"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Describe your cybersecurity scenario or question..."
              required
            />
            <button type="submit" disabled={loading}>
              {loading ? "Analyzing..." : "Analyze"}
            </button>
          </form>
        )}

        {chatHistory.map((chat, index) => (
          <div key={index} className={styles.chatEntry}>
            <div className={styles.userPrompt}>User: {chat.prompt}</div>
            <div className={styles.responsePanel}>
              <ReactMarkdown
                components={{
                  p: ({node, ...props}) => <p className={styles.responseParagraph} {...props} />,
                  ol: ({node, ...props}) => <ol {...props} />,
                  ul: ({node, ...props}) => <ul {...props} />,
                  li: ({node, ...props}) => <li className={styles.responseListItem} {...props} />,
                  code: ({node, inline, className, children, ...props}) => {
                    if (inline) {
                      return <code className={className} {...props}>{children}</code>;
                    } else {
                      return <CodeBlock className={className}>{children}</CodeBlock>;
                    }
                  },
                }}
              >{chat.response}</ReactMarkdown>
            </div>
          </div>
        ))}

        {chatHistory.length > 0 && (
          <form onSubmit={handleSubmit} className={styles.followUpForm}>
            <textarea
              rows="2"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Continue the conversation..."
              required
            />
            <button type="submit" disabled={loading}>
              {loading ? "Sending..." : "Send"}
            </button>
          </form>
        )}
      </main>
    </div>
  );
}
