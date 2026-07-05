import { useState, useEffect,useRef } from "react";
import API from "../api/axios";
import VoiceAssistant from "../components/VoiceAssitants";
const PACKS = [
  { amount: 10, label: "Starter", price: "₹49", popular: false },
  { amount: 25, label: "Creator", price: "₹99", popular: true },
  { amount: 50, label: "Pro", price: "₹179", popular: false },
];

export default function Credits() {
  const [buying, setBuying] = useState(null);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [history, setHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [userCredits, setUserCredits] = useState(null);
  const starterRef = useRef(null);
  const creatorRef = useRef(null);
  const proRef = useRef(null);

  useEffect(() => {
    fetchHistory();
    fetchCredits();
  }, []);

  const fetchCredits = async () => {
    try {
      const res = await API.get("/auth/me");
      setUserCredits(res.data.credits);
    } catch {}
  };

  const fetchHistory = async () => {
    setLoadingHistory(true);
    try {
      const res = await API.get("/thumbnail/buy-history");
      setHistory(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingHistory(false);
    }
  };

  const handleBuy = async (amount) => {
    setBuying(amount);
    setError("");
    setSuccess("");
    try {
      // Step 1 - create order from backend
      const orderRes = await API.post("/payment/create-order", { amount });
      const { orderId, amount: orderAmount, currency, keyId } = orderRes.data;

      // Step 2 - open Razorpay popup
      const options = {
        key: keyId,
        amount: orderAmount,
        currency,
        name: "ThumbAI",
        description: `${amount} Credits Pack`,
        order_id: orderId,
        handler: async function (response) {
          // Step 3 - verify payment on backend
          try {
            const verifyRes = await API.post("/payment/verify", {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              credits: amount,
            });
            setSuccess(`✅ ${amount} credits added! Total: ${verifyRes.data.totalCredits} credits`);
            setUserCredits(verifyRes.data.totalCredits);
            fetchHistory();
          } catch {
            setError("Payment done but verification failed. Contact support.");
          }
        },
        prefill: {
          name: "",
          email: "",
        },
        theme: {
          color: "#7c3aed",
        },
        modal: {
          ondismiss: () => setBuying(null),
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on("payment.failed", (response) => {
        setError("Payment failed: " + response.error.description);
        setBuying(null);
      });
      rzp.open();
    } catch (err) {
      setError(err.response?.data?.message || "Could not initiate payment.");
      setBuying(null);
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-16 px-4 bg-zinc-50 dark:bg-zinc-950">
      <div className="max-w-2xl mx-auto">

        {/* Header */}
        <div className="flex items-center justify-between mb-10">
          <div>
            <h1 className="text-3xl font-bold text-zinc-900 dark:text-white">Buy Credits</h1>
            <p className="text-zinc-500 dark:text-zinc-400 mt-1 text-sm">Each thumbnail generation costs 1 credit</p>
          </div>
          {userCredits !== null && (
            <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-50 dark:bg-violet-900/20 border border-violet-200 dark:border-violet-800">
              <svg className="w-4 h-4 text-violet-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="text-sm font-semibold text-violet-700 dark:text-violet-300">{userCredits} credits</span>
            </div>
          )}
        </div>

        {/* Packs */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          {PACKS.map((pack) => (
            <div
              key={pack.amount}
              className={`relative rounded-2xl border p-5 bg-white dark:bg-zinc-900 flex flex-col items-center gap-3 transition-all ${
                pack.popular
                  ? "border-violet-500 shadow-lg shadow-violet-500/10"
                  : "border-zinc-200 dark:border-zinc-800"
              }`}
            >
              {pack.popular && (
                <span className="absolute -top-3 px-3 py-0.5 rounded-full bg-violet-600 text-white text-xs font-semibold">
                  Popular
                </span>
              )}
              <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">{pack.label}</p>
              <p className="text-3xl font-bold text-zinc-900 dark:text-white">{pack.amount}</p>
              <p className="text-xs text-zinc-400 dark:text-zinc-500">credits</p>
              <p className="text-sm font-semibold text-violet-600 dark:text-violet-400">{pack.price}</p>
              <button ref = {pack.amount===10?starterRef:pack.amount===25?creatorRef:proRef}
                onClick={() => handleBuy(pack.amount)}
                disabled={buying !== null}
                className={`w-full py-2 rounded-xl text-sm font-semibold transition-colors flex items-center justify-center gap-2 ${
                  pack.popular
                    ? "bg-violet-600 hover:bg-violet-700 text-white"
                    : "bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200"
                } disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                {buying === pack.amount
                  ? <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                  : "Buy now"
                }
              </button>
            </div>
          ))}
        </div>

        {/* Success / Error */}
        {success && (
          <div className="px-4 py-3 rounded-xl bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-400 text-sm mb-4">
            {success}
          </div>
        )}
        {error && (
          <div className="px-4 py-3 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-sm mb-4">
            {error}
          </div>
        )}

        {/* Transaction history */}
        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden">
          <div className="px-5 py-4 border-b border-zinc-100 dark:border-zinc-800">
            <h2 className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">Transaction History</h2>
          </div>

          {loadingHistory && (
            <div className="p-5 space-y-3">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-10 bg-zinc-100 dark:bg-zinc-800 rounded-xl animate-pulse" />
              ))}
            </div>
          )}

          {!loadingHistory && history.length === 0 && (
            <div className="px-5 py-10 text-center text-sm text-zinc-400 dark:text-zinc-500">
              No transactions yet
            </div>
          )}

          {!loadingHistory && history.length > 0 && (
            <ul className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {history.map((tx) => (
                <li key={tx._id} className="flex items-center justify-between px-5 py-3.5">
                  <div>
                    <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">{tx.description}</p>
                    <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-0.5">
                      {new Date(tx.createdAt).toLocaleDateString()} · {tx.type}
                    </p>
                  </div>
                  <span className={`text-sm font-semibold ${tx.amount > 0 ? "text-green-500" : "text-red-400"}`}>
                    {tx.amount > 0 ? `+${tx.amount}` : tx.amount}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      <VoiceAssistant onBuy={(amount) => {
        if (amount === 10) starterRef.current?.click();
        else if (amount === 25) creatorRef.current?.click();
        else if (amount === 50) proRef.current?.click();
      }} />
    </div>
  );
}