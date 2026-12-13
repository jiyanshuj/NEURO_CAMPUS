// src/components/StudentPaymentEntryForm.jsx
import React, { useState } from "react";
import { supabase } from "../supabaseClient";

const StudentPaymentEntryForm = ({ enrollmentNumber = "", onPaymentAdded }) => {
  const lockedEnrollment = enrollmentNumber ? String(enrollmentNumber).trim() : "";
  const [formData, setFormData] = useState({
    payment_id: "",
    enrollment_number: lockedEnrollment,
    amount: "",
    payment_method: "UPI (static)",
    transaction_id: "",
  });

  const [message, setMessage] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "enrollment_number" && lockedEnrollment) return;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      const targetEnrollment = (lockedEnrollment || formData.enrollment_number).trim();
      const paymentId = formData.payment_id.trim();
      const transactionId = formData.transaction_id.trim();
      const allowedMethods = ["UPI (static)", "UPI", "Card", "Net Banking", "Cash"];
      const parsedAmount = Number(formData.amount);
      if (!targetEnrollment || !/^[A-Za-z0-9_-]{1,64}$/.test(targetEnrollment)) {
        throw new Error("Valid enrollment number is required.");
      }
      if (!paymentId || paymentId.length > 64) {
        throw new Error("Payment ID must be 1 to 64 characters.");
      }
      if (!transactionId || transactionId.length > 100) {
        throw new Error("Transaction ID must be 1 to 100 characters.");
      }
      if (!allowedMethods.includes(formData.payment_method)) {
        throw new Error("Invalid payment method.");
      }
      if (!Number.isFinite(parsedAmount) || parsedAmount <= 0 || parsedAmount > 10_000_000) {
        throw new Error("Amount must be a positive number up to 10,000,000.");
      }

      // Fetch account_id using enrollment_number
      const {
        data: accountData, error: accountError } = await supabase
  .from("accounts") // ✅ now refers to the public view
  .select("account_id")
  .eq("enrollment_number", targetEnrollment)
  .single();

      if (accountError || !accountData) {
        throw new Error("Invalid enrollment number. Account not found.");
      }

      const account_id = accountData.account_id;

      // Insert payment record (status always forced to pending)
      const { error } = await supabase.from("payments").insert({
        payment_id: formData.payment_id.trim(),
        account_id,
        enrollment_number: targetEnrollment,
        amount: parsedAmount,
        payment_method: formData.payment_method,
        transaction_id: formData.transaction_id.trim(),
        status: "pending",
      });

      if (error) {
        throw error;
      }

      setMessage("✅ Payment submitted successfully.");
      setFormData({
        payment_id: "",
        enrollment_number: lockedEnrollment,
        amount: "",
        payment_method: "UPI (static)",
        transaction_id: "",
      });
      if (onPaymentAdded) onPaymentAdded();
    } catch (err) {
      setMessage("❌ Error submitting payment: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const isSuccess = typeof message === "string" && message.startsWith("✅");

  return (
    <div className="w-full">
      {message && (
        <div
          className={`mb-4 rounded-2xl border px-3.5 py-2.5 text-xs sm:text-sm font-medium ${
            isSuccess
              ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-500"
              : "border-red-500/30 bg-red-500/15 text-red-500"
          }`}
        >
          {message}
        </div>
      )}
      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[color:var(--tp-muted)] mb-1">
            Payment ID
          </label>
          <input
            name="payment_id"
            value={formData.payment_id}
            onChange={handleChange}
            placeholder="Unique Payment ID"
            className="w-full rounded-xl border border-[color:var(--tp-edge)] bg-[color:var(--tp-inset)] px-3.5 py-2 text-sm text-[color:var(--tp-text)] placeholder:text-[color:var(--tp-muted)] focus:outline-none focus:ring-2 focus:ring-blue-500/40"
            required
          />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[color:var(--tp-muted)] mb-1">
            Enrollment Number
          </label>
          <input
            name="enrollment_number"
            value={lockedEnrollment || formData.enrollment_number}
            onChange={handleChange}
            readOnly={Boolean(lockedEnrollment)}
            className="w-full rounded-xl border border-[color:var(--tp-edge)] bg-[color:var(--tp-inset)] px-3.5 py-2 text-sm text-[color:var(--tp-text)] opacity-80 focus:outline-none"
            required
          />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[color:var(--tp-muted)] mb-1">
            Amount (₹)
          </label>
          <input
            type="number"
            name="amount"
            value={formData.amount}
            onChange={handleChange}
            placeholder="e.g. 25000"
            className="w-full rounded-xl border border-[color:var(--tp-edge)] bg-[color:var(--tp-inset)] px-3.5 py-2 text-sm text-[color:var(--tp-text)] placeholder:text-[color:var(--tp-muted)] focus:outline-none focus:ring-2 focus:ring-blue-500/40"
            required
          />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[color:var(--tp-muted)] mb-1">
            Payment Method
          </label>
          <select
            name="payment_method"
            value={formData.payment_method}
            onChange={handleChange}
            className="w-full rounded-xl border border-[color:var(--tp-edge)] bg-[color:var(--tp-inset)] px-3.5 py-2 text-sm text-[color:var(--tp-text)] focus:outline-none focus:ring-2 focus:ring-blue-500/40"
          >
            <option>UPI (static)</option>
            <option>Cash</option>
            <option>Bank Transfer</option>
            <option>Other</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[color:var(--tp-muted)] mb-1">
            Transaction ID
          </label>
          <input
            name="transaction_id"
            value={formData.transaction_id}
            onChange={handleChange}
            placeholder="e.g. UPI Ref No / Bank Txn ID"
            className="w-full rounded-xl border border-[color:var(--tp-edge)] bg-[color:var(--tp-inset)] px-3.5 py-2 text-sm text-[color:var(--tp-text)] placeholder:text-[color:var(--tp-muted)] focus:outline-none focus:ring-2 focus:ring-blue-500/40"
            required
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full h-11 rounded-2xl bg-[#338ced] hover:bg-[#4a9bf2] text-white text-sm font-semibold transition active:scale-95 disabled:opacity-50"
        >
          {loading ? "Submitting..." : "Submit Payment"}
        </button>
      </form>
    </div>
  );
};

export default StudentPaymentEntryForm;
