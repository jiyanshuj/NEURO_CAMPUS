// src/pages/guest/GuestPage.jsx
import React, { useState } from "react";
import { UserPlus, CheckCircle, AlertCircle } from "lucide-react";
import { supabase } from "../../supabaseClient";

const GuestPage = ({ dark = true }) => {
  const [form, setForm] = useState({ name: "", number: "" });
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus(null);

    if (form.name.trim().length < 3) {
      setStatus({ type: "error", text: "Name must be at least 3 characters long." });
      return;
    }
    if (!/^\d{10}$/.test(form.number.trim())) {
      setStatus({ type: "error", text: "Please enter a valid 10-digit contact number." });
      return;
    }

    setSubmitting(true);
    try {
      const { error } = await supabase.from("guests").insert([
        {
          name: form.name.trim(),
          contact_number: form.number.trim(),
          visited_at: new Date().toISOString(),
        },
      ]);

      if (error) {
        console.error("Supabase insert error:", error);
        setStatus({ type: "error", text: "Something went wrong. Please try again." });
      } else {
        setStatus({
          type: "success",
          text: `Welcome ${form.name.trim()}, we’ll contact you at ${form.number.trim()}!`,
        });
        setForm({ name: "", number: "" });
      }
    } catch (err) {
      console.error("Unexpected error:", err);
      setStatus({ type: "error", text: "An error occurred while submitting the form." });
    } finally {
      setSubmitting(false);
    }
  };

  const primaryBtn = dark
    ? "bg-[#338ced] hover:bg-[#4a9bf2] text-white"
    : "bg-slate-900 hover:bg-slate-800 text-white";

  return (
    <div className="flex items-center justify-center py-6 sm:py-12 min-h-[65vh]">
      <form
        onSubmit={handleSubmit}
        className="tp-glass tp-card w-full max-w-md rounded-3xl p-6 sm:p-8 space-y-5"
      >
        <div className="text-center">
          <span className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-blue-500 to-teal-400 text-white shadow">
            <UserPlus className="w-6 h-6" />
          </span>
          <h2 className="text-2xl font-bold tracking-tight text-[color:var(--tp-text)]">
            Guest Registration
          </h2>
          <p className="mt-1 text-sm text-[color:var(--tp-muted)]">
            Leave your contact details for campus inquiries &amp; guided visits
          </p>
        </div>

        {status && (
          <div
            className={`flex items-center gap-2 rounded-2xl border p-3 text-sm ${
              status.type === "success"
                ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-500"
                : "border-red-500/30 bg-red-500/15 text-red-500"
            }`}
          >
            {status.type === "success" ? (
              <CheckCircle className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{status.text}</span>
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[color:var(--tp-muted)] mb-1.5">
            Full Name
          </label>
          <input
            type="text"
            placeholder="Your Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full rounded-2xl border border-[color:var(--tp-edge)] bg-[color:var(--tp-inset)] px-4 py-2.5 text-sm text-[color:var(--tp-text)] placeholder:text-[color:var(--tp-muted)] focus:outline-none focus:ring-2 focus:ring-blue-500/40"
            required
            minLength={3}
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[color:var(--tp-muted)] mb-1.5">
            Contact Number
          </label>
          <input
            type="tel"
            placeholder="10-digit mobile number"
            value={form.number}
            onChange={(e) => setForm({ ...form, number: e.target.value })}
            className="w-full rounded-2xl border border-[color:var(--tp-edge)] bg-[color:var(--tp-inset)] px-4 py-2.5 text-sm text-[color:var(--tp-text)] placeholder:text-[color:var(--tp-muted)] focus:outline-none focus:ring-2 focus:ring-blue-500/40"
            required
            pattern="\d{10}"
            title="Enter a valid 10-digit number"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className={`w-full h-11 rounded-2xl text-sm font-semibold transition active:scale-95 disabled:opacity-50 ${primaryBtn}`}
        >
          {submitting ? "Submitting..." : "Register Visit"}
        </button>
      </form>
    </div>
  );
};

export default GuestPage;
