"use client";

import { useCallback, useEffect, useState } from "react";

type Order = {
  id: string;
  orderNo: string;
  status: string;
  paymentStatus: string;
  paymentMethod: string;
  total: string;
  createdAt: string;
  shippingAddress: {
    contact?: { name?: string; phone?: string; email?: string };
    address?: {
      division?: string;
      district?: string;
      upazila?: string;
      addressLine?: string;
      deliveryNote?: string;
    };
  };
};

type OrderDetail = Order & {
  items: Array<{
    id: string;
    productName: string;
    variantName: string | null;
    price: string;
    quantity: number;
  }>;
  history: Array<{ id: string; status: string; createdAt: string }>;
  internalNotes: Array<{ id: string; body: string; createdAt: string }>;
};

const statuses = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
  "returned",
  "refunded",
];

function getStatusBadgeStyle(status: string) {
  switch (status.toLowerCase()) {
    case "delivered":
    case "confirmed":
      return "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400/20 dark:bg-emerald-500/15 dark:text-emerald-300";
    case "processing":
    case "shipped":
    case "pending":
      return "border-amber-500/25 bg-amber-500/10 text-amber-800 dark:border-amber-400/25 dark:bg-amber-500/15 dark:text-amber-300";
    case "cancelled":
    case "returned":
    case "refunded":
      return "border-red-500/20 bg-red-500/10 text-red-700 dark:border-red-400/20 dark:bg-red-500/15 dark:text-red-300";
    default:
      return "border-zinc-200 bg-zinc-100 text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300";
  }
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [selected, setSelected] = useState<OrderDetail | null>(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [note, setNote] = useState("");
  const [courier, setCourier] = useState("mock");
  const [trackingId, setTrackingId] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const baseUrl = process.env.NEXT_PUBLIC_API_URL;
    if (!baseUrl) {
      setError("Dashboard API is not configured.");
      return;
    }
    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    if (status) params.set("status", status);
    if (paymentMethod) params.set("paymentMethod", paymentMethod);
    if (from) params.set("from", from);
    if (to) params.set("to", `${to}T23:59:59.999`);
    const response = await fetch(`${baseUrl}/api/v1/admin/orders?${params}`, {
      credentials: "include",
    });
    const result = (await response.json()) as {
      data?: Order[];
      message?: string;
    };
    if (!response.ok) {
      setError(result.message ?? "Unable to load orders.");
      return;
    }
    setError("");
    setOrders(result.data ?? []);
  }, [from, paymentMethod, search, status, to]);

  useEffect(() => {
    void Promise.resolve().then(load);
    const timer = window.setInterval(() => void load(), 30_000);
    return () => window.clearInterval(timer);
  }, [load]);

  async function showDetails(id: string) {
    const baseUrl = process.env.NEXT_PUBLIC_API_URL;
    if (!baseUrl) return setError("Dashboard API is not configured.");
    const response = await fetch(`${baseUrl}/api/v1/admin/orders/${id}`, {
      credentials: "include",
    });
    const result = (await response.json()) as {
      data?: OrderDetail;
      message?: string;
    };
    if (!response.ok || !result.data)
      return setError(result.message ?? "Unable to load order details.");
    setSelected(result.data);
  }

  async function update(id: string, nextStatus: string) {
    const baseUrl = process.env.NEXT_PUBLIC_API_URL;
    if (!baseUrl) return setError("Dashboard API is not configured.");
    const response = await fetch(
      `${baseUrl}/api/v1/admin/orders/${id}/status`,
      {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      }
    );
    const result = (await response.json()) as { message?: string };
    if (!response.ok) {
      setError(result.message ?? "Unable to update order status.");
      return;
    }
    await load();
    if (selected?.id === id) await showDetails(id);
  }

  async function addNote(id: string) {
    const baseUrl = process.env.NEXT_PUBLIC_API_URL;
    if (!baseUrl) return setError("Dashboard API is not configured.");
    const response = await fetch(`${baseUrl}/api/v1/admin/orders/${id}/notes`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body: note }),
    });
    const result = (await response.json()) as { message?: string };
    if (!response.ok) {
      setError(result.message ?? "Unable to add note.");
      return;
    }
    setNote("");
    await showDetails(id);
  }

  async function assignCourier(id: string) {
    const baseUrl = process.env.NEXT_PUBLIC_API_URL;
    if (!baseUrl) return setError("Dashboard API is not configured.");
    const response = await fetch(
      `${baseUrl}/api/v1/admin/orders/${id}/courier`,
      {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider: courier, trackingId }),
      }
    );
    const result = (await response.json()) as { message?: string };
    if (!response.ok) {
      setError(result.message ?? "Unable to assign courier.");
      return;
    }
    setTrackingId("");
    await showDetails(id);
    await load();
  }

  return (
    <main className="min-h-screen bg-[#FAFAFA] p-4 text-zinc-900 transition-colors duration-300 sm:p-6 lg:p-8 dark:bg-zinc-950 dark:text-zinc-100">
      <div className="mx-auto max-w-7xl space-y-8">
        {/* HEADER */}
        <header className="flex flex-col justify-between gap-4 border-b border-zinc-200/80 pb-6 sm:flex-row sm:items-end dark:border-zinc-800">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-amber-700 dark:text-amber-400">
              Fulfillment &amp; Dispatch
            </span>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl dark:text-white">
              Orders Management
            </h1>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              Search by order number or phone. New orders sync automatically every 30 seconds.
            </p>
          </div>

          <div className="flex items-center gap-3 self-start sm:self-auto">
            <span className="inline-flex items-center gap-2 rounded-full border border-zinc-200/80 bg-white px-3.5 py-1.5 text-xs font-medium text-zinc-600 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              Live · 30s
            </span>
            <span className="inline-flex items-center rounded-full border border-zinc-200/80 bg-white px-3.5 py-1.5 text-xs font-semibold tabular-nums text-zinc-800 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200">
              {orders.length.toLocaleString("en-BD")} orders
            </span>
          </div>
        </header>

        {/* ERROR ALERT */}
        {error && (
          <div
            role="alert"
            className="flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50/80 px-4 py-3.5 text-sm font-medium text-red-800 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
          >
            <svg
              className="h-5 w-5 shrink-0 text-red-600 dark:text-red-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
            <span>{error}</span>
          </div>
        )}

        {/* FILTER BAR */}
        <section className="rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-[0_2px_10px_-4px_rgba(0,0,0,0.04)] sm:p-5 dark:border-zinc-800 dark:bg-zinc-900/70">
          <form
            className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5"
            onSubmit={(event) => {
              event.preventDefault();
              void load();
            }}
          >
            <div className="relative">
              <svg
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400 dark:text-zinc-500"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 1010.5 18a7.5 7.5 0 006.15-3.35z"
                />
              </svg>
              <input
                aria-label="Search order number or phone"
                className="w-full rounded-xl border border-zinc-200/90 bg-zinc-50/60 py-2.5 pr-3.5 pl-9 text-sm text-zinc-900 placeholder:text-zinc-400 transition-colors focus:border-zinc-900 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950/70 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-amber-400 dark:focus:bg-zinc-950"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Order no. or phone"
              />
            </div>

            <select
              aria-label="Filter by status"
              className="w-full rounded-xl border border-zinc-200/90 bg-zinc-50/60 px-3.5 py-2.5 text-sm font-medium capitalize text-zinc-900 transition-colors focus:border-zinc-900 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950/70 dark:text-zinc-100 dark:focus:border-amber-400 dark:focus:bg-zinc-950"
              value={status}
              onChange={(event) => setStatus(event.target.value)}
            >
              <option value="">All statuses</option>
              {statuses.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by payment method"
              className="w-full rounded-xl border border-zinc-200/90 bg-zinc-50/60 px-3.5 py-2.5 text-sm font-medium uppercase text-zinc-900 transition-colors focus:border-zinc-900 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950/70 dark:text-zinc-100 dark:focus:border-amber-400 dark:focus:bg-zinc-950"
              value={paymentMethod}
              onChange={(event) => setPaymentMethod(event.target.value)}
            >
              <option value="" className="normal-case">
                All payment methods
              </option>
              {["cod", "bkash", "nagad", "rocket", "card"].map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>

            <input
              aria-label="Start date"
              type="date"
              className="w-full rounded-xl border border-zinc-200/90 bg-zinc-50/60 px-3.5 py-2.5 text-sm text-zinc-900 transition-colors focus:border-zinc-900 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950/70 dark:text-zinc-100 dark:focus:border-amber-400 dark:focus:bg-zinc-950"
              value={from}
              onChange={(event) => setFrom(event.target.value)}
            />

            <input
              aria-label="End date"
              type="date"
              className="w-full rounded-xl border border-zinc-200/90 bg-zinc-50/60 px-3.5 py-2.5 text-sm text-zinc-900 transition-colors focus:border-zinc-900 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950/70 dark:text-zinc-100 dark:focus:border-amber-400 dark:focus:bg-zinc-950"
              value={to}
              onChange={(event) => setTo(event.target.value)}
            />
          </form>
        </section>

        {/* ORDERS LIST */}
        <section aria-label="Orders list" className="space-y-3">
          {orders.map((order) => {
            const isSelected = selected?.id === order.id;
            return (
              <article
                key={order.id}
                className={`group rounded-2xl border p-5 transition-all duration-200 ${
                  isSelected
                    ? "border-zinc-900 bg-white shadow-md dark:border-amber-400/70 dark:bg-zinc-900"
                    : "border-zinc-200/80 bg-white shadow-[0_2px_10px_-4px_rgba(0,0,0,0.04)] hover:border-zinc-900 dark:border-zinc-800 dark:bg-zinc-900/70 dark:hover:border-amber-400/50"
                }`}
              >
                <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <strong className="font-mono text-base font-bold tracking-tight text-zinc-900 dark:text-white">
                        {order.orderNo}
                      </strong>
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${getStatusBadgeStyle(
                          order.status
                        )}`}
                      >
                        {order.status}
                      </span>
                      <span className="inline-flex items-center rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-0.5 text-[11px] font-semibold uppercase text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">
                        {order.paymentMethod} · {order.paymentStatus}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-500 dark:text-zinc-400">
                      <span className="text-sm font-bold tabular-nums text-zinc-900 dark:text-amber-400">
                        ৳{Number(order.total).toLocaleString("en-BD")}
                      </span>
                      <span aria-hidden="true">·</span>
                      <time dateTime={order.createdAt} className="tabular-nums">
                        {new Date(order.createdAt).toLocaleString()}
                      </time>
                      {order.shippingAddress?.contact?.name && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-medium text-zinc-700 dark:text-zinc-300">
                            {order.shippingAddress.contact.name}
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <select
                      aria-label={`Update status for ${order.orderNo}`}
                      value={order.status}
                      onChange={(event) =>
                        void update(order.id, event.target.value)
                      }
                      className="rounded-xl border border-zinc-200/90 bg-zinc-50/80 px-3.5 py-2 text-xs font-semibold capitalize text-zinc-900 transition-colors focus:border-zinc-900 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-amber-400"
                    >
                      {statuses.map((value) => (
                        <option key={value} value={value}>
                          {value}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={() => void showDetails(order.id)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-950 px-4 py-2 text-xs font-semibold text-white transition-all duration-200 hover:bg-amber-500 hover:text-zinc-950 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-amber-400 dark:hover:text-zinc-950"
                    >
                      Details / Invoice
                    </button>
                  </div>
                </div>
              </article>
            );
          })}

          {!orders.length && (
            <div className="rounded-2xl border border-dashed border-zinc-300 bg-white py-16 text-center dark:border-zinc-800 dark:bg-zinc-900/50">
              <p className="text-sm font-medium text-zinc-600 dark:text-zinc-300">
                No matching orders found.
              </p>
              <p className="mt-1 text-xs text-zinc-400 dark:text-zinc-500">
                Try adjusting your search query, status, or date filters.
              </p>
            </div>
          )}
        </section>

        {/* SELECTED ORDER DETAIL & INVOICE PANEL */}
        {selected && (
          <section
            aria-label="Order detail and invoice"
            className="overflow-hidden rounded-2xl border border-zinc-300 bg-white shadow-xl dark:border-zinc-700 dark:bg-zinc-900"
          >
            {/* Invoice Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-200/80 bg-zinc-950 px-6 py-5 text-white dark:border-zinc-800">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-widest text-amber-400">
                  Order Dossier &amp; Invoice
                </span>
                <div className="mt-1 flex flex-wrap items-center gap-3">
                  <h2 className="font-mono text-xl font-bold tracking-tight sm:text-2xl">
                    Order {selected.orderNo}
                  </h2>
                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${getStatusBadgeStyle(
                      selected.status
                    )}`}
                  >
                    {selected.status}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2.5 print:hidden">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold text-zinc-950 transition-colors hover:bg-amber-300"
                >
                  <svg
                    className="h-4 w-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"
                    />
                  </svg>
                  Print Invoice
                </button>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="rounded-xl border border-zinc-700 bg-zinc-900 px-3.5 py-2 text-xs font-semibold text-zinc-200 transition-colors hover:bg-zinc-800 hover:text-white"
                >
                  Close
                </button>
              </div>
            </div>

            <div className="space-y-8 p-6 sm:p-8">
              {/* Summary Strip */}
              <div className="grid gap-4 rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-4 sm:grid-cols-3 dark:border-zinc-800 dark:bg-zinc-950/60">
                <div>
                  <span className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                    Order Status
                  </span>
                  <span className="mt-1 block text-sm font-bold capitalize text-zinc-900 dark:text-zinc-100">
                    {selected.status}
                  </span>
                </div>
                <div>
                  <span className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                    Payment
                  </span>
                  <span className="mt-1 block text-sm font-bold uppercase text-zinc-900 dark:text-zinc-100">
                    {selected.paymentMethod} / {selected.paymentStatus}
                  </span>
                </div>
                <div>
                  <span className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                    Total Payable
                  </span>
                  <span className="mt-1 block text-lg font-bold tabular-nums text-amber-700 dark:text-amber-400">
                    ৳{Number(selected.total).toLocaleString("en-BD")}
                  </span>
                </div>
              </div>

              {/* Customer & Delivery */}
              <div className="grid gap-6 md:grid-cols-2">
                <div className="rounded-xl border border-zinc-200/80 p-5 dark:border-zinc-800">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                    Customer &amp; Delivery
                  </h3>
                  <p className="mt-3 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    {selected.shippingAddress.contact?.name} ·{" "}
                    {selected.shippingAddress.contact?.phone}
                    {selected.shippingAddress.contact?.email
                      ? ` · ${selected.shippingAddress.contact.email}`
                      : ""}
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {selected.shippingAddress.address?.addressLine},{" "}
                    {selected.shippingAddress.address?.upazila},{" "}
                    {selected.shippingAddress.address?.district},{" "}
                    {selected.shippingAddress.address?.division}
                  </p>
                  {selected.shippingAddress.address?.deliveryNote && (
                    <p className="mt-2 rounded-lg bg-amber-500/10 px-3 py-1.5 text-xs font-medium text-amber-800 dark:text-amber-300">
                      Note: {selected.shippingAddress.address.deliveryNote}
                    </p>
                  )}
                </div>

                {/* Courier Assignment */}
                <div className="rounded-xl border border-zinc-200/80 p-5 print:hidden dark:border-zinc-800">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                    Courier &amp; Dispatch
                  </h3>
                  <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                    Assign a logistics partner and consignment tracking ID
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2.5">
                    <select
                      aria-label="Courier provider"
                      className="rounded-xl border border-zinc-200/90 bg-zinc-50/60 px-3.5 py-2.5 text-xs font-semibold uppercase text-zinc-900 focus:border-zinc-900 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-amber-400"
                      value={courier}
                      onChange={(event) => setCourier(event.target.value)}
                    >
                      {["steadfast", "pathao", "redx", "mock"].map(
                        (provider) => (
                          <option key={provider} value={provider}>
                            {provider}
                          </option>
                        )
                      )}
                    </select>
                    <input
                      aria-label="Tracking ID"
                      className="min-w-40 flex-1 rounded-xl border border-zinc-200/90 bg-zinc-50/60 px-3.5 py-2.5 font-mono text-xs text-zinc-900 placeholder:font-sans placeholder:text-zinc-400 focus:border-zinc-900 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-amber-400"
                      value={trackingId}
                      onChange={(event) => setTrackingId(event.target.value)}
                      placeholder="Tracking ID"
                    />
                    <button
                      type="button"
                      onClick={() => void assignCourier(selected.id)}
                      className="rounded-xl bg-zinc-950 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-amber-500 hover:text-zinc-950 dark:bg-amber-400 dark:text-zinc-950 dark:hover:bg-amber-300"
                    >
                      Assign Courier
                    </button>
                  </div>
                </div>
              </div>

              {/* Line Items */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                  Order Line Items
                </h3>
                <ul className="mt-3 divide-y divide-zinc-100 rounded-xl border border-zinc-200/80 dark:divide-zinc-800 dark:border-zinc-800">
                  {selected.items.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between gap-4 px-4 py-3 text-sm"
                    >
                      <div>
                        <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                          {item.productName}
                        </span>
                        {item.variantName && (
                          <span className="ml-2 rounded-md bg-zinc-100 px-2 py-0.5 text-xs text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
                            {item.variantName}
                          </span>
                        )}
                        <span className="ml-2 text-xs font-semibold text-zinc-500">
                          × {item.quantity}
                        </span>
                      </div>
                      <span className="font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
                        ৳{Number(item.price).toLocaleString("en-BD")}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Status History & Internal Notes */}
              <div className="grid gap-6 md:grid-cols-2 print:hidden">
                <div className="rounded-xl border border-zinc-200/80 p-5 dark:border-zinc-800">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                    Status History
                  </h3>
                  <ul className="mt-3 space-y-2.5 text-xs">
                    {selected.history.map((entry) => (
                      <li
                        key={entry.id}
                        className="flex items-center justify-between gap-2 rounded-lg bg-zinc-50/80 px-3 py-2 dark:bg-zinc-950/60"
                      >
                        <span className="font-semibold capitalize text-zinc-900 dark:text-zinc-200">
                          {entry.status}
                        </span>
                        <span className="tabular-nums text-zinc-500 dark:text-zinc-400">
                          {new Date(entry.createdAt).toLocaleString()}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-zinc-200/80 p-5 dark:border-zinc-800">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                    Internal Notes
                  </h3>
                  <ul className="mt-3 space-y-2.5 text-xs">
                    {selected.internalNotes.map((entry) => (
                      <li
                        key={entry.id}
                        className="rounded-lg bg-zinc-50/80 px-3 py-2 dark:bg-zinc-950/60"
                      >
                        <p className="font-medium text-zinc-900 dark:text-zinc-200">
                          {entry.body}
                        </p>
                        <span className="mt-1 block text-[11px] tabular-nums text-zinc-400">
                          {new Date(entry.createdAt).toLocaleString()}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <input
                      aria-label="Internal note"
                      className="min-w-48 flex-1 rounded-xl border border-zinc-200/90 bg-zinc-50/60 px-3.5 py-2 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-amber-400"
                      value={note}
                      onChange={(event) => setNote(event.target.value)}
                      placeholder="Add internal note..."
                    />
                    <button
                      type="button"
                      onClick={() => void addNote(selected.id)}
                      className="rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-800 transition-colors hover:border-zinc-900 hover:bg-zinc-900 hover:text-white dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:border-amber-400 dark:hover:bg-amber-400 dark:hover:text-zinc-950"
                    >
                      Add Note
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}