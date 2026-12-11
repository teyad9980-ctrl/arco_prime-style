"use client";

import React, { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

interface OrderItem {
  id?: string | number;
  name: string;
  price: number;
  quantity: number;
  size?: string;
  color?: string;
}

interface Order {
  id: number;
  created_at: string;
  name: string;
  phone: string;
  governorate: string;
  address: string;
  payment_method: string;
  subtotal: number;
  shipping_fee: number;
  total_amount: number;
  items: OrderItem[];
  status: string;
}

export default function AdminOrdersPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passwordInput, setPasswordInput] = useState("");
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [filterStatus, setFilterStatus] = useState("all");

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput === process.env.NEXT_PUBLIC_ADMIN_PASSWORD) {
      setIsAuthenticated(true);
    } else {
      alert("كلمة المرور غير صحيحة");
    }
  };

  const fetchOrders = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .order("id", { ascending: false });

    if (error) {
      console.error("Error fetching orders:", error);
    } else if (data) {
      setOrders(data);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchOrders();
    }
  }, [isAuthenticated]);

  const updateOrderStatus = async (orderId: number, newStatus: string) => {
    const { error } = await supabase
      .from("orders")
      .update({ status: newStatus })
      .eq("id", orderId);

    if (error) {
      alert("حصل خطأ أثناء تحديث الحالة");
      console.error(error);
      return;
    }

    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId ? { ...order, status: newStatus } : order
      )
    );
  };

  if (!isAuthenticated) {
    return (
      <div
        dir="rtl"
        className="min-h-screen bg-neutral-950 text-white flex items-center justify-center p-4"
      >
        <form
          onSubmit={handleLogin}
          className="w-full max-w-sm bg-neutral-900 border border-neutral-800 p-6 rounded-xl space-y-4"
        >
          <h1 className="text-xl font-bold text-center">
            لوحة تحكم ARCO PRIME STYLE
          </h1>
          <p className="text-xs text-neutral-400 text-center">
            أدخل كلمة مرور الإدارة لعرض الأوردرات
          </p>
          <input
            type="password"
            placeholder="كلمة المرور"
            value={passwordInput}
            onChange={(e) => setPasswordInput(e.target.value)}
            className="w-full bg-neutral-800 border border-neutral-700 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-white"
            required
          />
          <button
            type="submit"
            className="w-full bg-white text-black font-semibold py-2.5 rounded-lg text-sm hover:bg-neutral-200 transition"
          >
            دخول
          </button>
        </form>
      </div>
    );
  }

  const filteredOrders =
    filterStatus === "all"
      ? orders
      : orders.filter((o) => o.status === filterStatus);

  return (
    <div dir="rtl" className="min-h-screen bg-neutral-950 text-white p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-800 pb-4">
          <div>
            <h1 className="text-2xl font-bold">إدارة الطلبات</h1>
            <p className="text-sm text-neutral-400">
              إجمالي الطلبات: {orders.length}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="bg-neutral-900 border border-neutral-700 rounded-lg px-3 py-2 text-sm"
            >
              <option value="all">كل الحالات</option>
              <option value="pending">قيد المراجعة (Pending)</option>
              <option value="confirmed">تم التأكيد (Confirmed)</option>
              <option value="shipped">تم الشحن (Shipped)</option>
              <option value="delivered">تم التوصيل (Delivered)</option>
              <option value="cancelled">ملغي (Cancelled)</option>
            </select>
            <button
              onClick={fetchOrders}
              className="bg-neutral-800 hover:bg-neutral-700 px-4 py-2 rounded-lg text-sm transition"
            >
              تحديث
            </button>
          </div>
        </div>

        {loading ? (
          <p className="text-center text-neutral-400 py-10">جاري تحميل الطلبات...</p>
        ) : filteredOrders.length === 0 ? (
          <p className="text-center text-neutral-400 py-10">لا توجد طلبات حالياً.</p>
        ) : (
          <div className="grid gap-4">
            {filteredOrders.map((order) => (
              <div
                key={order.id}
                className="bg-neutral-900 border border-neutral-800 rounded-xl p-5 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-800 pb-3">
                  <div className="flex items-center gap-3">
                    <span className="bg-white text-black font-bold px-3 py-1 rounded-md text-sm">
                      طلب #{order.id}
                    </span>
                    <span className="text-xs text-neutral-400">
                      {new Date(order.created_at).toLocaleString("ar-EG")}
                    </span>
                  </div>

                  <select
                    value={order.status}
                    onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                    className="bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-1.5 text-sm font-medium"
                  >
                    <option value="pending">قيد المراجعة</option>
                    <option value="confirmed">تم التأكيد</option>
                    <option value="shipped">تم الشحن</option>
                    <option value="delivered">تم التوصيل</option>
                    <option value="cancelled">ملغي</option>
                  </select>
                </div>

                <div className="grid md:grid-cols-2 gap-4 text-sm">
                  <div className="space-y-1 text-neutral-300">
                    <p>
                      <span className="text-neutral-500">العميل:</span> {order.name}
                    </p>
                    <p>
                      <span className="text-neutral-500">الموبايل:</span>{" "}
                      <a
                        href={`tel:${order.phone}`}
                        className="underline text-white"
                      >
                        {order.phone}
                      </a>
                    </p>
                    <p>
                      <span className="text-neutral-500">المحافظة:</span>{" "}
                      {order.governorate}
                    </p>
                    <p>
                      <span className="text-neutral-500">العنوان:</span>{" "}
                      {order.address}
                    </p>
                    <p>
                      <span className="text-neutral-500">الدفع:</span>{" "}
                      {order.payment_method}
                    </p>
                  </div>

                  <div className="bg-neutral-950/60 p-3 rounded-lg space-y-2">
                    <p className="text-xs text-neutral-400 font-semibold">
                      المنتجات المطلوبة:
                    </p>
                    {Array.isArray(order.items) &&
                      order.items.map((item, idx) => (
                        <div
                          key={idx}
                          className="flex justify-between text-xs border-b border-neutral-800/70 pb-1.5"
                        >
                          <span>
                            {item.name}{" "}
                            {item.size ? `(${item.size})` : ""}{" "}
                            {item.color ? `- ${item.color}` : ""} × {item.quantity}
                          </span>
                          <span>{item.price * item.quantity} ج.م</span>
                        </div>
                      ))}
                    <div className="pt-1 flex justify-between text-sm font-bold text-white">
                      <span>الإجمالي (شامل الشحن {order.shipping_fee} ج.م):</span>
                      <span>{order.total_amount} ج.م</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}