// src/components/AccountsAndPaymentsPanel.jsx
import React, { useState, useEffect } from "react";
import { supabase } from "../supabaseClient";

const AccountsAndPaymentsPanel = ({ readOnly = false }) => {
  const [accounts, setAccounts] = useState([]);
  const [payments, setPayments] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [paymentSearch, setPaymentSearch] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editValues, setEditValues] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchAccounts();
    fetchPayments();
  }, []);

  const fetchAccounts = async () => {
    const { data, error } = await supabase.from("accounts").select("*");
    if (!error) setAccounts(data);
    else console.error("Fetch accounts error:", error);
  };

  const fetchPayments = async () => {
    const { data, error } = await supabase
      .from("payments")
      .select("payment_id, transaction_id, amount, status, created_at, enrollment_number, account_id")
      .order("created_at", { ascending: false });
    if (!error) setPayments(data);
    else console.error("Fetch payments error:", error);
  };

  const handleSave = async (id) => {
    if (readOnly) return;
    const values = editValues[id];
    if (!values) return;

    const totalFees = Number(values.total_fees);
    const feesPaid = Number(values.fees_paid);
    if (!Number.isFinite(totalFees) || totalFees < 0 || !Number.isFinite(feesPaid) || feesPaid < 0) {
      alert("Fees values must be non-negative numbers.");
      return;
    }

    const { error } = await supabase
      .from("accounts")
      .update({
        total_fees: totalFees,
        fees_paid: feesPaid,
        fees_due: Math.max(0, totalFees - feesPaid),
        updated_at: new Date().toISOString(),
      })
      .eq("account_id", id);

    if (error) console.error("Save error:", error);
    else {
      fetchAccounts();
      setEditingId(null);
    }
  };

  const handleVerifyPayment = async (payment) => {
    if (readOnly || loading) return;
    if (!payment || payment.status === "approved") return;
    const paymentAmount = Number(payment.amount);
    if (!Number.isFinite(paymentAmount) || paymentAmount <= 0) return;

    setLoading(true);
    const { payment_id, account_id } = payment;

    try {
      const { data: accountData, error: accountFetchError } = await supabase
        .from("accounts")
        .select("fees_paid, total_fees")
        .eq("account_id", account_id)
        .single();

      if (accountFetchError || !accountData) {
        console.error("Failed to fetch account:", accountFetchError);
        setLoading(false);
        return;
      }

      const updatedPaid = Number(accountData.fees_paid) + paymentAmount;
      const updatedDue = Number(accountData.total_fees) - updatedPaid;
      const currentDateTime = new Date().toISOString();

      const { error: paymentError } = await supabase
        .from("payments")
        .update({ status: "approved" })
        .eq("payment_id", payment_id)
        .eq("status", "pending");

      if (paymentError) {
        console.error("Failed to update payment:", paymentError);
        setLoading(false);
        return;
      }

      const { error: accountUpdateError } = await supabase
        .from("accounts")
        .update({
          fees_paid: updatedPaid,
          fees_due: updatedDue,
          last_payment_at: currentDateTime,
          last_payment_amount: paymentAmount,
          last_payment_date: currentDateTime,
          updated_at: currentDateTime,
        })
        .eq("account_id", account_id);

      if (accountUpdateError) {
        console.error("Failed to update account:", accountUpdateError);
        setLoading(false);
        return;
      }

      setPayments(prevPayments => 
        prevPayments.map(p => 
          p.payment_id === payment_id ? { ...p, status: "approved" } : p
        )
      );

      setAccounts(prevAccounts => 
        prevAccounts.map(acc => 
          acc.account_id === account_id ? {
            ...acc,
            fees_paid: updatedPaid,
            fees_due: updatedDue,
            last_payment_at: currentDateTime,
            last_payment_amount: paymentAmount,
            last_payment_date: currentDateTime,
            updated_at: currentDateTime,
          } : acc
        )
      );

      await Promise.all([fetchAccounts(), fetchPayments()]);

    } catch (error) {
      console.error("Error in handleVerifyPayment:", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredAccounts = accounts.filter((acc) =>
    acc.enrollment_number.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredPayments = payments.filter((pay) =>
    pay.enrollment_number.toLowerCase().includes(paymentSearch.toLowerCase())
  );

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <div className="tp-glass tp-card rounded-3xl p-4 sm:p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-500">Approved</p>
          <p className="mt-2 text-2xl sm:text-3xl font-bold text-[color:var(--tp-text)]">
            {filteredPayments.filter((p) => p.status === "approved").length}
          </p>
        </div>

        <div className="tp-glass tp-card rounded-3xl p-4 sm:p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-amber-500">Pending</p>
          <p className="mt-2 text-2xl sm:text-3xl font-bold text-[color:var(--tp-text)]">
            {filteredPayments.filter((p) => p.status === "pending").length}
          </p>
        </div>

        <div className="tp-glass tp-card rounded-3xl p-4 sm:p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#338ced]">Total Amount</p>
          <p className="mt-2 text-2xl sm:text-3xl font-bold text-[color:var(--tp-text)]">
            ₹{filteredPayments.reduce((sum, p) => sum + Number(p.amount), 0).toLocaleString()}
          </p>
        </div>
      </div>

      {/* Accounts Section */}
      <div className="tp-glass tp-card rounded-3xl overflow-hidden">
        <div className="px-4 sm:px-6 py-4 border-b border-[color:var(--tp-edge)] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-[color:var(--tp-text)]">
              Student Accounts
            </h2>
            <p className="text-xs sm:text-sm text-[color:var(--tp-muted)] mt-0.5">
              Manage student financial records
            </p>
          </div>
          <span className="tp-chip self-start sm:self-auto rounded-full px-3 py-1 text-xs font-semibold text-[color:var(--tp-text)]">
            {accounts.length} total accounts
          </span>
        </div>

        <div className="p-3 sm:p-6">
          <div className="mb-4">
            <input
              type="text"
              placeholder="Search accounts by enrollment number..."
              className="w-full px-4 py-2.5 border border-[color:var(--tp-edge)] bg-[color:var(--tp-inset)] text-[color:var(--tp-text)] rounded-2xl text-sm focus:ring-2 focus:ring-blue-500/40 focus:outline-none"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="overflow-x-auto rounded-2xl border border-[color:var(--tp-edge)]">
            <table className="w-full text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-[color:var(--tp-edge)] tp-inset">
                  <th className="text-left py-3 px-4 font-semibold text-[color:var(--tp-text)]">
                    Enrollment Number
                  </th>
                  <th className="text-left py-3 px-4 font-semibold text-[color:var(--tp-text)]">
                    Total Fees
                  </th>
                  <th className="text-left py-3 px-4 font-semibold text-[color:var(--tp-text)]">
                    Fees Paid
                  </th>
                  <th className="text-left py-3 px-4 font-semibold text-[color:var(--tp-text)]">
                    Fees Due
                  </th>
                  <th className="text-left py-3 px-4 font-semibold text-[color:var(--tp-text)]">
                    Updated At
                  </th>
                  <th className="text-left py-3 px-4 font-semibold text-[color:var(--tp-text)]">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[color:var(--tp-edge)]">
                {filteredAccounts.map((acc) => {
                  const isEditing = editingId === acc.account_id;
                  return (
                    <tr key={acc.account_id} className="tp-hover transition">
                      <td className="py-3 px-4">
                        <span className="font-semibold text-[color:var(--tp-text)]">
                          {acc.enrollment_number}
                        </span>
                      </td>
                      <td className="py-3 px-4 min-w-[120px]">
                        <input
                          type="number"
                          className="w-full px-3 py-1.5 border border-[color:var(--tp-edge)] bg-[color:var(--tp-inset)] text-[color:var(--tp-text)] rounded-xl focus:ring-2 focus:ring-blue-500/40 focus:outline-none disabled:opacity-75"
                          value={editValues[acc.account_id]?.total_fees ?? acc.total_fees}
                          disabled={!isEditing}
                          onChange={(e) =>
                            setEditValues((prev) => ({
                              ...prev,
                              [acc.account_id]: {
                                ...prev[acc.account_id],
                                total_fees: e.target.value,
                              },
                            }))
                          }
                        />
                      </td>
                      <td className="py-3 px-4 min-w-[120px]">
                        <input
                          type="number"
                          className="w-full px-3 py-1.5 border border-[color:var(--tp-edge)] bg-[color:var(--tp-inset)] text-[color:var(--tp-text)] rounded-xl focus:ring-2 focus:ring-blue-500/40 focus:outline-none disabled:opacity-75"
                          value={editValues[acc.account_id]?.fees_paid ?? acc.fees_paid}
                          disabled={!isEditing}
                          onChange={(e) =>
                            setEditValues((prev) => ({
                              ...prev,
                              [acc.account_id]: {
                                ...prev[acc.account_id],
                                fees_paid: e.target.value,
                              },
                            }))
                          }
                        />
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                            acc.fees_due > 0
                              ? "border-red-500/30 bg-red-500/15 text-red-500"
                              : "border-emerald-500/30 bg-emerald-500/15 text-emerald-500"
                          }`}
                        >
                          ₹{acc.fees_due}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-xs text-[color:var(--tp-muted)]">
                        {acc.updated_at ? new Date(acc.updated_at).toLocaleDateString() : "—"}
                      </td>
                      <td className="py-3 px-4">
                        {!isEditing ? (
                          <button
                            onClick={() => {
                              if (readOnly) return;
                              setEditingId(acc.account_id);
                              setEditValues((prev) => ({
                                ...prev,
                                [acc.account_id]: {
                                  total_fees: acc.total_fees,
                                  fees_paid: acc.fees_paid,
                                },
                              }));
                            }}
                            disabled={readOnly}
                            title={readOnly ? "Disabled in Guest Mode" : undefined}
                            className={`tp-chip tp-hover px-3 py-1.5 rounded-xl text-xs font-semibold text-[color:var(--tp-text)] transition ${
                              readOnly ? "opacity-40 cursor-not-allowed" : ""
                            }`}
                          >
                            Edit
                          </button>
                        ) : (
                          <button
                            onClick={() => handleSave(acc.account_id)}
                            disabled={readOnly}
                            className={`bg-[#338ced] hover:bg-[#4a9bf2] text-white px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                              readOnly ? "opacity-50 cursor-not-allowed" : ""
                            }`}
                          >
                            Save
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Payments Section */}
      <div className="tp-glass tp-card rounded-3xl overflow-hidden">
        <div className="px-4 sm:px-6 py-4 border-b border-[color:var(--tp-edge)] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-[color:var(--tp-text)]">
              Payment Transactions
            </h2>
            <p className="text-xs sm:text-sm text-[color:var(--tp-muted)] mt-0.5">
              Monitor and verify student payments
            </p>
          </div>
          <span className="tp-chip self-start sm:self-auto rounded-full px-3 py-1 text-xs font-semibold text-[color:var(--tp-text)]">
            {payments.length} total payments
          </span>
        </div>

        <div className="p-3 sm:p-6">
          <div className="mb-4">
            <input
              type="text"
              placeholder="Search payments by enrollment number..."
              className="w-full px-4 py-2.5 border border-[color:var(--tp-edge)] bg-[color:var(--tp-inset)] text-[color:var(--tp-text)] rounded-2xl text-sm focus:ring-2 focus:ring-blue-500/40 focus:outline-none"
              value={paymentSearch}
              onChange={(e) => setPaymentSearch(e.target.value)}
            />
          </div>

          <div className="overflow-x-auto rounded-2xl border border-[color:var(--tp-edge)]">
            <table className="w-full text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-[color:var(--tp-edge)] tp-inset">
                  <th className="text-left py-3 px-4 font-semibold text-[color:var(--tp-text)]">
                    Payment ID
                  </th>
                  <th className="text-left py-3 px-4 font-semibold text-[color:var(--tp-text)]">
                    Transaction ID
                  </th>
                  <th className="text-left py-3 px-4 font-semibold text-[color:var(--tp-text)]">
                    Enrollment
                  </th>
                  <th className="text-left py-3 px-4 font-semibold text-[color:var(--tp-text)]">
                    Amount
                  </th>
                  <th className="text-left py-3 px-4 font-semibold text-[color:var(--tp-text)]">
                    Status
                  </th>
                  <th className="text-left py-3 px-4 font-semibold text-[color:var(--tp-text)]">
                    Created At
                  </th>
                  <th className="text-left py-3 px-4 font-semibold text-[color:var(--tp-text)]">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[color:var(--tp-edge)]">
                {filteredPayments.map((pay) => (
                  <tr key={pay.payment_id} className="tp-hover transition">
                    <td className="py-3 px-4">
                      <span className="font-mono text-xs text-[color:var(--tp-muted)]">
                        {pay.payment_id}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-mono text-xs text-[color:var(--tp-muted)]">
                        {pay.transaction_id || "—"}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-semibold text-[color:var(--tp-text)]">
                        {pay.enrollment_number}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-bold text-[color:var(--tp-text)]">
                        ₹{pay.amount}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                          pay.status === "approved"
                            ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-500"
                            : pay.status === "pending"
                            ? "border-amber-500/30 bg-amber-500/15 text-amber-500"
                            : "border-red-500/30 bg-red-500/15 text-red-500"
                        }`}
                      >
                        {pay.status.charAt(0).toUpperCase() + pay.status.slice(1)}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-xs text-[color:var(--tp-muted)]">
                      {new Date(pay.created_at).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-4">
                      {pay.status === "pending" && (
                        <button
                          onClick={() => handleVerifyPayment(pay)}
                          disabled={readOnly || loading}
                          title={readOnly ? "Disabled in Guest Mode" : undefined}
                          className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                            readOnly || loading
                              ? "tp-chip text-[color:var(--tp-muted)] opacity-50 cursor-not-allowed"
                              : "bg-[#338ced] text-white hover:bg-[#4a9bf2]"
                          }`}
                        >
                          {readOnly ? "Locked (Guest)" : loading ? "Verifying..." : "Verify"}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AccountsAndPaymentsPanel;
