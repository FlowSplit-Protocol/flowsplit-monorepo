"use client";

import React, { useState, useEffect } from "react";

export default function FlowSplitDashboard() {
  const [walletAddress, setWalletAddress] = useState("");
  const [tokenAmount, setTokenAmount] = useState("");
  const [duration, setDuration] = useState(30);
  const [splitPercentage, setSplitPercentage] = useState(50);
  const [drippingProgress, setDrippingProgress] = useState(0);

  // Simulate dripping funds
  useEffect(() => {
    const interval = setInterval(() => {
      setDrippingProgress((prev) => (prev >= 100 ? 0 : prev + 0.5));
    }, 100);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 selection:bg-indigo-500/30 flex flex-col items-center justify-center p-6 sm:p-12 font-sans relative overflow-hidden">
      {/* Dynamic Background Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-indigo-600/20 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-purple-600/20 blur-[120px] pointer-events-none" />

      {/* Header */}
      <header className="mb-12 text-center z-10">
        <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight mb-4 bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 text-transparent bg-clip-text drop-shadow-sm">
          FlowSplit
        </h1>
        <p className="text-slate-400 text-lg md:text-xl font-medium max-w-2xl mx-auto">
          Programmable money streams. Seamlessly split, stream, and save your funds in real-time.
        </p>
      </header>

      {/* Dashboard Grid */}
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-2 gap-8 z-10">
        
        {/* Sender Panel */}
        <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800/50 rounded-3xl p-8 shadow-2xl hover:shadow-indigo-500/10 transition-shadow duration-500 flex flex-col">
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-blue-500 flex items-center justify-center shadow-lg shadow-indigo-500/30">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-white">Sender Panel</h2>
          </div>

          <div className="space-y-6 flex-grow">
            {/* Wallet Address */}
            <div>
              <label className="block text-sm font-semibold text-slate-400 mb-2">Recipient Wallet Address</label>
              <input
                type="text"
                value={walletAddress}
                onChange={(e) => setWalletAddress(e.target.value)}
                placeholder="G..."
                className="w-full bg-slate-950/50 border border-slate-700/50 rounded-xl px-4 py-3 text-slate-200 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all duration-300 font-mono text-sm"
              />
            </div>

            {/* Token Amount */}
            <div>
              <label className="block text-sm font-semibold text-slate-400 mb-2">Total Amount to Stream (USDC)</label>
              <div className="relative">
                <span className="absolute left-4 top-3 text-slate-500">$</span>
                <input
                  type="number"
                  value={tokenAmount}
                  onChange={(e) => setTokenAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full bg-slate-950/50 border border-slate-700/50 rounded-xl pl-8 pr-4 py-3 text-slate-200 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all duration-300 font-medium"
                />
              </div>
            </div>

            {/* Duration Slider */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-sm font-semibold text-slate-400">Stream Duration</label>
                <span className="text-indigo-400 font-bold bg-indigo-500/10 px-3 py-1 rounded-lg text-sm">{duration} Days</span>
              </div>
              <input
                type="range"
                min="1"
                max="365"
                value={duration}
                onChange={(e) => setDuration(parseInt(e.target.value))}
                className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500 hover:accent-indigo-400 transition-all"
              />
              <div className="flex justify-between text-xs text-slate-500 mt-2 font-medium">
                <span>1 Day</span>
                <span>1 Year</span>
              </div>
            </div>
          </div>

          <button className="mt-8 w-full py-4 rounded-xl font-bold text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 focus:ring-4 focus:ring-purple-500/30 transition-all duration-300 shadow-lg shadow-indigo-500/25 active:scale-[0.98]">
            Initialize Stream
          </button>
        </div>

        {/* Recipient Panel */}
        <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800/50 rounded-3xl p-8 shadow-2xl hover:shadow-pink-500/10 transition-shadow duration-500 flex flex-col relative overflow-hidden">
          {/* Subtle decoration */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-pink-500/10 to-transparent rounded-bl-full pointer-events-none" />

          <div className="flex items-center space-x-3 mb-6 z-10">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-pink-500 to-purple-500 flex items-center justify-center shadow-lg shadow-pink-500/30">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-white">Recipient Panel</h2>
          </div>

          <div className="space-y-8 flex-grow z-10">
            {/* Live Progress Bar */}
            <div className="bg-slate-950/50 p-6 rounded-2xl border border-slate-800/50">
              <div className="flex justify-between items-end mb-3">
                <div>
                  <label className="block text-sm font-semibold text-slate-400">Incoming Stream</label>
                  <div className="text-2xl font-bold text-white mt-1">
                    <span className="text-pink-400">{(Number(tokenAmount || 0) * (drippingProgress / 100)).toFixed(4)}</span>
                    <span className="text-slate-500 text-lg ml-2">USDC</span>
                  </div>
                </div>
                <div className="text-sm font-bold text-pink-400 bg-pink-500/10 px-3 py-1 rounded-lg animate-pulse">
                  Live
                </div>
              </div>
              <div className="w-full bg-slate-800 rounded-full h-3 mb-1 overflow-hidden relative">
                <div
                  className="bg-gradient-to-r from-pink-500 to-purple-500 h-3 rounded-full transition-all duration-100 ease-linear relative"
                  style={{ width: `${drippingProgress}%` }}
                >
                  <div className="absolute top-0 right-0 bottom-0 left-0 bg-[linear-gradient(45deg,transparent_25%,rgba(255,255,255,0.2)_25%,rgba(255,255,255,0.2)_50%,transparent_50%,transparent_75%,rgba(255,255,255,0.2)_75%,rgba(255,255,255,0.2)_100%)] bg-[length:20px_20px] animate-[slide_1s_linear_infinite]" />
                </div>
              </div>
              <div className="flex justify-between text-xs text-slate-500 font-medium">
                <span>0%</span>
                <span>{drippingProgress.toFixed(1)}% Vested</span>
                <span>100%</span>
              </div>
            </div>

            {/* Split Percentage Slider */}
            <div>
              <div className="flex justify-between items-center mb-4">
                <label className="block text-sm font-semibold text-slate-400">Auto-Routing Split</label>
              </div>
              
              <div className="flex items-center gap-4 mb-4">
                 <div className="flex-1 bg-slate-950/50 p-4 rounded-xl border border-slate-800/50 flex flex-col items-center justify-center transition-colors data-[active=true]:border-purple-500/50 data-[active=true]:bg-purple-500/5" data-active={splitPercentage > 50}>
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Savings</span>
                    <span className="text-xl font-bold text-white">{splitPercentage}%</span>
                 </div>
                 <div className="flex-1 bg-slate-950/50 p-4 rounded-xl border border-slate-800/50 flex flex-col items-center justify-center transition-colors data-[active=true]:border-pink-500/50 data-[active=true]:bg-pink-500/5" data-active={splitPercentage <= 50}>
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Spending</span>
                    <span className="text-xl font-bold text-white">{100 - splitPercentage}%</span>
                 </div>
              </div>

              <input
                type="range"
                min="0"
                max="100"
                value={splitPercentage}
                onChange={(e) => setSplitPercentage(parseInt(e.target.value))}
                className="w-full h-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-pink-500/50"
              />
            </div>
          </div>

          <button className="mt-8 w-full py-4 rounded-xl font-bold text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 focus:ring-4 focus:ring-slate-700/50 transition-all duration-300 shadow-lg active:scale-[0.98]">
            Update Routes
          </button>
        </div>

      </div>

      <style dangerouslySetInnerHTML={{__html: `
        @keyframes slide {
          from { background-position: 20px 0; }
          to { background-position: 0 0; }
        }
        
        /* Custom Range Slider Thumb Styling */
        input[type=range]::-webkit-slider-thumb {
          -webkit-appearance: none;
          height: 20px;
          width: 20px;
          border-radius: 50%;
          background: #ffffff;
          cursor: pointer;
          border: 3px solid #6366f1; /* Indigo for sender */
          box-shadow: 0 0 10px rgba(0,0,0,0.3);
          transition: transform 0.1s;
        }
        input[type=range]::-webkit-slider-thumb:hover {
          transform: scale(1.1);
        }
        
        /* The recipient slider uses pink/purple, let's override its thumb if needed, but the default above works decently well if we just keep it simple, or we can use Tailwind's accent color which covers most of it. Tailwind accent-color works on the thumb. */
      `}} />
    </div>
  );
}
