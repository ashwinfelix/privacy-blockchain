import React, { useEffect, useState } from "react";
import './BlockVisualizer.css';

export default function BlockVisualizer() {
  const [blocks, setBlocks] = useState([]);

  useEffect(() => {
    const fetchBlocks = async () => {
      try {
        const res = await fetch("http://localhost:4000/api/blocks?count=5");
        const data = await res.json();
        if (!data.ok) throw new Error(data.error || "Failed to fetch blocks");
        setBlocks(data.blocks);
      } catch (err) {
        console.error("Error fetching blocks:", err);
      }
    };
    fetchBlocks();
  }, []);

  const renderTx = (t, i) => (
    <div key={i} className="tx-item">
      <div><strong>From:</strong> {t.from.slice(0, 10)}...</div>
      <div><strong>To:</strong> {t.to ? t.to.slice(0, 10) : "Contract"}</div>
      <div><strong>Tx Hash:</strong> {t.hash ? t.hash.slice(0, 16) + "..." : "N/A"}</div>
      {t.ciphertext && (
        <div><strong>Ciphertext:</strong> {t.ciphertext.slice(0, 24)}...</div>
      )}
    </div>
  );

  return (
    <div className="visualizer">
      {blocks.map((b, idx) => (
        <React.Fragment key={b.number}>
          <div className="block-card">
            <div><strong>Block:</strong> {b.number}</div>
            <div><strong>Hash:</strong> {b.hash.slice(0, 16)}...</div>
            {b.txs.length > 0 ? (
              <div className="tx-list">
                <strong>Transactions:</strong>
                {b.txs.map((t, i) => renderTx(t, i))}
              </div>
            ) : (
              <div>No transactions</div>
            )}
          </div>
          {idx < blocks.length - 1 && <div className="arrow">➡️</div>}
        </React.Fragment>
      ))}
    </div>
  );
}
