"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Phone, Check, MessageCircle, Clock } from "lucide-react";

export default function FollowUpsPage() {
  const [customers, setCustomers] = useState<any[]>([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [callNotes, setCallNotes] = useState<Record<string, string>>({});

  const load = () => {
    setLoading(true);
    fetch(`/api/followups?type=${filter}`).then((r) => r.json()).then(setCustomers).finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, [filter]);

  const markCalled = async (customerId: string) => {
    await fetch("/api/followups", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ customer: customerId, status: "called", callNotes: callNotes[customerId] || "", type: "manual" }),
    });
    load();
  };

  const markCompleted = async (customerId: string) => {
    await fetch("/api/followups", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ customer: customerId, status: "completed", completedDate: new Date(), type: "manual" }),
    });
    load();
  };

  const whatsapp = (mobile: string) => {
    const num = mobile.replace(/\D/g, "");
    window.open(`https://wa.me/${num.startsWith("88") ? num : "88" + num}`, "_blank");
  };

  const typeLabels: Record<string, string> = {
    no_purchase_15: "No purchase 15 days",
    no_purchase_30: "No purchase 30 days",
    refill_due: "Frequent buyer - refill due",
  };

  const typeColors: Record<string, string> = {
    no_purchase_15: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
    no_purchase_30: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
    refill_due: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
  };

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Follow-ups & Reminders</h1>

      <div className="flex flex-wrap gap-2">
        {[
          { value: "all", label: "All" },
          { value: "15days", label: "15 Days" },
          { value: "30days", label: "30 Days" },
          { value: "frequent", label: "Frequent Buyers" },
        ].map((f) => (
          <button key={f.value} onClick={() => setFilter(f.value)}
            className={`px-3 py-1.5 rounded-lg text-sm ${filter === f.value ? "bg-honey-600 text-white" : "bg-gray-200 dark:bg-gray-700"}`}>{f.label}</button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-32"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-honey-600" /></div>
      ) : (
        <div className="space-y-3">
          {customers.map((c) => (
            <div key={c._id} className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-800">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <Link href={`/dashboard/customers/${c._id}`} className="font-medium text-honey-600 hover:underline">{c.name}</Link>
                  <p className="text-sm text-gray-500">{c.mobile} • {c.district}</p>
                  <div className="flex flex-wrap gap-2 mt-2">
                    <span className={`px-2 py-0.5 rounded-full text-xs ${typeColors[c.followUpType] || "bg-gray-100"}`}>
                      {typeLabels[c.followUpType] || c.followUpType}
                    </span>
                    <span className="text-xs text-gray-400">
                      <Clock size={12} className="inline mr-1" />
                      Last purchase: {c.lastPurchaseDate ? new Date(c.lastPurchaseDate).toLocaleDateString() : "Never"}
                    </span>
                    <span className="text-xs text-gray-400">Purchases: {c.totalPurchases} | Spent: ৳{c.totalSpent.toLocaleString()}</span>
                  </div>
                  {c.followUp?.status === "called" && (
                    <p className="text-xs text-green-600 mt-1">Already called{c.followUp.callNotes ? `: ${c.followUp.callNotes}` : ""}</p>
                  )}
                </div>
                <div className="flex flex-col gap-2">
                  <div className="flex gap-1">
                    <button onClick={() => whatsapp(c.mobile)} className="p-2 bg-green-500 text-white rounded-lg hover:bg-green-600" title="WhatsApp"><MessageCircle size={16} /></button>
                    <button onClick={() => markCalled(c._id)} className="p-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600" title="Mark Called"><Phone size={16} /></button>
                    <button onClick={() => markCompleted(c._id)} className="p-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600" title="Mark Completed"><Check size={16} /></button>
                  </div>
                  <input placeholder="Call notes..." value={callNotes[c._id] || ""} onChange={(e) => setCallNotes({ ...callNotes, [c._id]: e.target.value })}
                    className="px-2 py-1 border border-gray-300 dark:border-gray-700 rounded text-xs bg-white dark:bg-gray-800" />
                </div>
              </div>
            </div>
          ))}
          {customers.length === 0 && <p className="text-center text-gray-400 py-8">No follow-ups needed right now</p>}
        </div>
      )}
    </div>
  );
}
