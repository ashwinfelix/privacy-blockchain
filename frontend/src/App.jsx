import React from 'react';
import MainPart from './MainPart.jsx';
import BlockVisualizer from './BlockVisualizer.jsx';
import './App.css';

export default function App() {
  return (
    <div className="app-wrapper">
      <div className="main-container">
        <MainPart />
        <BlockVisualizer />
      </div>
    </div>
  );
}
