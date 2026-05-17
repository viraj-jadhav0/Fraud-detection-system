"use client";
import { useState, useEffect } from "react";

export default function Home() {
  const [amount, setAmount] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const handleCheck = async () => {
    setLoading(true);
    setResult("");

    try {
      const features = new Array(30).fill(0);
      features[29] = parseFloat(amount || "0");

      const response = await fetch("http://localhost:5000/predict", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ features })
      });

      const data = await response.json();

      if (data.prediction === 1) {
        setResult("fraud");
      } else {
        setResult("safe");
      }
    } catch (error) {
      setResult("error");
    }

    setLoading(false);
  };

  return (
    <main className="h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 to-slate-800 text-white">
      
      <div className="bg-white/10 backdrop-blur-lg p-10 rounded-2xl shadow-2xl w-[380px] text-center transition-all duration-300 hover:scale-105">

        <h1 className="text-2xl font-bold mb-2">Fraud Detection</h1>
        <p className="text-gray-300 text-sm mb-6">AI-powered transaction analysis</p>

        <input
          type="number"
          placeholder="Enter Amount"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="w-full p-3 rounded-lg bg-white/20 outline-none mb-4"
        />

        <button
          onClick={handleCheck}
          className="w-full bg-indigo-500 hover:bg-indigo-600 transition p-3 rounded-lg font-semibold"
        >
          {loading ? "Checking..." : "Check Transaction"}
        </button>

        {/* RESULT SECTION */}
        {result === "fraud" && (
          <div className="mt-6 p-4 bg-red-500/20 border border-red-500 rounded-lg animate-pulse">
            🚨 Fraud Detected
          </div>
        )}

        {result === "safe" && (
          <div className="mt-6 p-4 bg-green-500/20 border border-green-500 rounded-lg animate-fade">
            ✅ Safe Transaction
          </div>
        )}

        {result === "error" && (
          <div className="mt-6 p-4 bg-yellow-500/20 border border-yellow-500 rounded-lg">
            ⚠️ API Error
          </div>
        )}

      </div>
    </main>
  );
}