"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Phone, ShoppingCart, Star, Calendar, MessageCircle } from "lucide-react";

export default function CustomerProfilePage() {
  const { id } = useParams();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/customers/${id}`).then((r) => r.json()).then(setData).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-honey-600" /></div>;
  if (!data?.customer) return <div className="text-center py-10">Customer not found</div>;

  const { customer, sales, favoriteProducts, avgOrderQty } = data;

  const whatsapp = () => {
    const num = customer.mobile.replace(/\D/g, "");
    window.open(`https://wa.me/${num.startsWith("88") ? num : "88" + num}`, "_blank");
  };

  return (
    <div className="space-y-6">
      <Link href="/dashboard/customers" className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700"><ArrowLeft size={16} /> Back to Customers</Link>

      <div className="bg-white dark:bg-gray-900 rounded-xl p-6 border border-gray-200 dark:border-gray-800">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">{customer.name}</h1>
            <p className="text-gray-500 flex items-center gap-1 mt-1"><Phone size={14} /> {customer.mobile}</p>
            <p className="text-gray-500 text-sm mt-1">{customer.address} {customer.district && `• ${customer.district}`}</p>
            {customer.notes && <p className="text-sm mt-2 bg-yellow-50 dark:bg-yellow-900/20 p-2 rounded">{customer.notes}</p>}
          </div>
          <button onClick={whatsapp} className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg text-sm hover:bg-green-600">
            <MessageCircle size={16} /> WhatsApp
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Total Purchases", value: customer.totalPurchases, icon: ShoppingCart },
          { label: "Total Spent", value: `৳${customer.totalSpent.toLocaleString()}`, icon: Star },
          { label: "Avg Order Qty", value: `${avgOrderQty.toFixed(1)} units`, icon: ShoppingCart },
          { label: "Last Purchase", value: customer.lastPurchaseDate ? new Date(customer.lastPurchaseDate).toLocaleDateString() : "Never", icon: Calendar },
        ].map((s) => (
          <div key={s.label} className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-800">
            <p className="text-xs text-gray-500">{s.label}</p>
            <p className="text-lg font-bold mt-1">{s.value}</p>
          </div>
        ))}
      </div>

      {favoriteProducts.length > 0 && (
        <div className="bg-white dark:bg-gray-900 rounded-xl p-5 border border-gray-200 dark:border-gray-800">
          <h3 className="font-semibold mb-3">Favorite Products</h3>
          <div className="flex flex-wrap gap-2">
            {favoriteProducts.map((p: any) => (
              <span key={p.name} className="px-3 py-1 bg-honey-100 dark:bg-honey-900/30 text-honey-800 dark:text-honey-300 rounded-full text-sm">
                {p.name} ({p.qty} units)
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="bg-white dark:bg-gray-900 rounded-xl p-5 border border-gray-200 dark:border-gray-800">
        <h3 className="font-semibold mb-4">Purchase History</h3>
        <div className="space-y-3">
          {sales.map((s: any) => (
            <div key={s._id} className="p-3 border border-gray-100 dark:border-gray-800 rounded-lg">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">{new Date(s.date).toLocaleDateString()}</span>
                <span className="font-bold text-green-600">৳{s.total.toLocaleString()}</span>
              </div>
              <div className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                {s.items.map((i: any) => `${i.productName} x${i.quantity}`).join(", ")}
              </div>
              {s.discount > 0 && <span className="text-xs text-orange-500">Discount: ৳{s.discount}</span>}
            </div>
          ))}
          {sales.length === 0 && <p className="text-gray-400 text-center py-4">No purchases yet</p>}
        </div>
      </div>
    </div>
  );
}
