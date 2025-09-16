import React, { useState } from 'react';
import * as paillierBigint from 'paillier-bigint';
import * as bigintConversion from 'bigint-conversion';
import BlockVisualizer from './BlockVisualizer.jsx';
import './MainPart.css';

export default function MainPart() {
  const [keys, setKeys] = useState(null);
  const [status, setStatus] = useState('');
  const [message, setMessage] = useState('');
  const [demoSteps, setDemoSteps] = useState([]);
  const [showDemo, setShowDemo] = useState(false);

  // Generate Paillier keypair
  async function genKeys() {
    setStatus('Generating Paillier key pair...');
    setDemoSteps([]);
    setShowDemo(true);

    setDemoSteps(prev => [...prev, 'Step 1: Generating Paillier key pair...']);
    await new Promise(res => setTimeout(res, 1000));

    try {
      const { publicKey, privateKey } = await paillierBigint.generateRandomKeys(512);
      setKeys({ publicKey, privateKey });

      setDemoSteps(prev => [
        ...prev,
        'Step 2: Key pair generated!',
        `Public Key (n): ${publicKey.n.toString().slice(0, 20)}...`,
        `Private Key (λ): ${privateKey.lambda.toString().slice(0, 20)}...`
      ]);

      setStatus('✅ Paillier keys generated successfully!');
    } catch (e) {
      setStatus(`❌ Error generating keys: ${e.message}`);
      console.error(e);
    }
  }

  // HE-DKSAP visualization
  async function heDksapDemo() {
    setStatus('Running HE-DKSAP demo...');
    setDemoSteps([]);
    setShowDemo(true);

    const steps = [
      'Step 1: Bob generates Ethereum keypair (sk₂, PK₂)',
      'Step 2: Bob generates Paillier keypair (HE_sk_b, HE_pk_b)',
      'Step 3: Bob computes C₂ = Enc_HE(sk₂)',
      'Step 4: Bob publishes C₂ on-chain',
      'Step 5: Alice retrieves C₂ and adds her secret r',
      'Step 6: Alice computes C_final = C₂ ⊕ Enc_HE(r)',
      'Step 7: Alice publishes C_final',
      'Step 8: Bob decrypts C_final with HE_sk_b',
      'Step 9: Bob derives new one-time spending key',
      'Step 10: Bob gets unlinkable stealth address'
    ];

    for (let i = 0; i < steps.length; i++) {
      setDemoSteps(prev => [...prev, steps[i]]);
      await new Promise(res => setTimeout(res, 1000));
    }

    setStatus('✅ HE-DKSAP visualization complete!');
  }

  // Encrypt & Send = simulate Alice publishing C_final
  async function encryptAndSend() {
    if (!keys) {
      setStatus('Please generate keys first.');
      return;
    }
    if (!message) {
      setStatus('Please enter Alice\'s secret (r).');
      return;
    }

    setStatus('Simulating Alice publishing C_final...');
    setDemoSteps([]);
    setShowDemo(true);

    try {
      // Bob's base ciphertext C2 (sk2 mocked as "1234" here)
      const sk2 = 1234n;
      const C2 = keys.publicKey.encrypt(sk2);

      // Alice's contribution
      const r = BigInt(message);
      const Cr = keys.publicKey.encrypt(r);

      // Homomorphic addition
      const C_final = keys.publicKey.addition(C2, Cr);

      // Show steps visually
      const steps = [
        `Alice takes Bob's C₂ = Enc_HE(sk₂)`,
        `Alice computes Enc_HE(r) for her secret r = ${r}`,
        'Alice homomorphically adds: C_final = C₂ ⊕ Enc_HE(r)',
        `C_final (truncated): ${C_final.toString().slice(0, 30)}...`,
        'Alice publishes C_final on-chain',
        'Bob decrypts C_final → recovers new one-time key'
      ];

      for (let i = 0; i < steps.length; i++) {
        setDemoSteps(prev => [...prev, steps[i]]);
        await new Promise(res => setTimeout(res, 1000));
      }

      // Send to backend as hex
      const hex = bigintConversion.bigintToHex(C_final);
      const res = await fetch('http://localhost:4000/api/send-ciphertext', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ciphertextHex: hex })
      });
      const j = await res.json();

      if (j.ok) {
        setStatus(` Alice published C_final! TX Hash: ${j.txHash.slice(0, 16)}...`);
      } else {
        setStatus(` Failed to send: ${j.error}`);
      }
    } catch (e) {
      setStatus(` Error: ${e.message}`);
      console.error(e);
    }
  }

  return (
    <div className="container">
      <header className="header">
        <h1>HE-DKSAP Prototype</h1>
        <p>Visual demo of Paillier Homomorphic Encryption & Stealth Address Protocol.</p>
      </header>

      <main className="main-content">
        <section className="card action-section">
          <h2>Actions</h2>
          <div className="button-group">
            <button className="button primary" onClick={genKeys}>Generate Paillier Keypair</button>
            <button className="button secondary" onClick={heDksapDemo}>Visualize HE-DKSAP</button>
          </div>

          {showDemo && (
            <div className="demo-pane">
              {demoSteps.map((step, idx) => (
                <p key={idx}>{step}</p>
              ))}
            </div>
          )}
        </section>

        <section className="card send-section">
          <h2>Send Encrypted Data (Alice → Bob)</h2>
          <div className="form-group">
            <input
              type="number"
              className="input-field"
              placeholder="Enter Alice's secret r..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
            <button className="button primary" onClick={encryptAndSend}>
              Publish C_final
            </button>
          </div>
        </section>

        <div className="status-bar">
          <p><strong>Status:</strong> {status}</p>
        </div>
      </main>

      
    </div>
  );
}
