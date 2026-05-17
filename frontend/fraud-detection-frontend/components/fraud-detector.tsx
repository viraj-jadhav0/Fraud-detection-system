'use client';

import { useState } from 'react';
import { AlertCircle, CheckCircle2, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';

type PredictionResult = {
  prediction: 0 | 1;
} | null;

export function FraudDetector() {
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PredictionResult>(null);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!amount || isNaN(parseFloat(amount))) {
      setError('Please enter a valid transaction amount');
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const features = new Array(30).fill(0);
      features[29] = parseFloat(amount);

      const response = await fetch('http://127.0.0.1:5000/predict', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ features }),
      });

      if (!response.ok) {
        throw new Error('Failed to analyze transaction');
      }

      const data = await response.json();
      setResult(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'An error occurred while analyzing the transaction'
      );
    } finally {
      setLoading(false);
    }
  };

  const isFraud = result?.prediction === 1;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 flex items-center justify-center p-4">
      {/* Decorative background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="p-3 bg-blue-500/20 rounded-full backdrop-blur-md border border-blue-400/30">
              <Shield className="w-8 h-8 text-blue-400" />
            </div>
          </div>
          <h1 className="text-4xl font-bold text-white mb-2 text-balance">
            Fraud Detection System
          </h1>
          <p className="text-slate-400 text-balance">
            AI-powered transaction analysis
          </p>
        </div>

        {/* Main Card */}
        <Card className="backdrop-blur-xl bg-white/10 border border-white/20 shadow-2xl p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Input Section */}
            <div className="space-y-2">
              <label htmlFor="amount" className="block text-sm font-medium text-slate-200">
                Transaction Amount
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-medium">
                  $
                </span>
                <Input
                  id="amount"
                  type="number"
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  disabled={loading}
                  step="0.01"
                  min="0"
                  className="pl-8 bg-white/10 border-white/20 text-white placeholder-slate-500 focus:border-blue-400 focus:ring-blue-400/50"
                />
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="p-4 bg-red-500/20 border border-red-400/50 rounded-lg">
                <p className="text-sm text-red-200">{error}</p>
              </div>
            )}

            {/* Submit Button */}
            <Button
              type="submit"
              disabled={loading || !amount}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Analyzing...
                </div>
              ) : (
                'Check Transaction'
              )}
            </Button>
          </form>

          {/* Result Display */}
          {result && (
            <div className="mt-8 animate-in fade-in duration-300">
              {isFraud ? (
                <div className="p-6 bg-red-500/20 border border-red-400/50 rounded-xl">
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0">
                      <AlertCircle className="w-6 h-6 text-red-400 mt-1" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-red-300 mb-2">
                        🚨 Fraud Detected
                      </h3>
                      <p className="text-red-200 text-sm">
                        This transaction has been flagged as potentially fraudulent. Please verify your account activity immediately.
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-6 bg-emerald-500/20 border border-emerald-400/50 rounded-xl">
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0">
                      <CheckCircle2 className="w-6 h-6 text-emerald-400 mt-1" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-emerald-300 mb-2">
                        ✅ Safe Transaction
                      </h3>
                      <p className="text-emerald-200 text-sm">
                        This transaction appears to be legitimate and has been approved for processing.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <Button
                onClick={() => {
                  setResult(null);
                  setAmount('');
                }}
                variant="outline"
                className="w-full mt-6 bg-white/10 border-white/20 text-white hover:bg-white/20"
              >
                Check Another Transaction
              </Button>
            </div>
          )}
        </Card>

        {/* Footer */}
        <p className="text-center text-xs text-slate-500 mt-6">
          Your transactions are secured with advanced AI-powered analysis
        </p>
      </div>
    </div>
  );
}
