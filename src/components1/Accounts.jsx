import React, { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";
import { Copy, Check, Download, CreditCard, History, ArrowLeft, Wallet, CheckCircle, Clock } from "lucide-react";
import PaymentEntryForm from "./PaymentEntryForm";

const escapeHtml = (value) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const StaticUPIBlock = () => {
  const upiID = "yugbothra200-1@okicici";
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(upiID);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="tp-glass tp-card rounded-3xl p-5 sm:p-6 flex flex-col justify-between">
      <div>
        <h3 className="text-lg sm:text-xl font-bold text-[color:var(--tp-text)] mb-1">
          Pay via UPI
        </h3>
        <p className="text-xs sm:text-sm text-[color:var(--tp-muted)] mb-4">
          Scan the QR code with any UPI app and add your enrollment number in remarks.
        </p>
        <div className="tp-inset rounded-2xl p-4 flex justify-center border border-[color:var(--tp-edge)] mb-4">
          <img
            src="/images/qrcode.jpg"
            alt="UPI QR Code"
            className="w-40 h-40 sm:w-48 sm:h-48 rounded-xl object-contain bg-white p-1"
          />
        </div>
      </div>

      <div className="tp-chip flex justify-between items-center gap-2 rounded-2xl px-3.5 py-2.5 text-sm font-semibold text-[color:var(--tp-text)]">
        <span className="break-all font-mono text-xs sm:text-sm">{upiID}</span>
        <button
          type="button"
          onClick={handleCopy}
          title="Copy UPI ID"
          className="tp-glass tp-hover inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-[color:var(--tp-text)] shrink-0 transition"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? "Copied" : "Copy"}</span>
        </button>
      </div>
    </div>
  );
};

const Accounts = ({ enrollmentNumber }) => {
  const [account, setAccount] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paymentHistory, setPaymentHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);

  const fetchAccount = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("accounts")
        .select("*")
        .eq("enrollment_number", enrollmentNumber.trim())
        .single();
      if (error) throw error;
      setAccount(data);
    } catch (error) {
      console.error("Account Fetch Error:", error.message);
      setAccount(null);
    } finally {
      setLoading(false);
    }
  };

  const fetchPaymentHistory = async () => {
    try {
      const { data, error } = await supabase
        .from("payments")
        .select("*")
        .eq("enrollment_number", enrollmentNumber.trim())
        .order("created_at", { ascending: false });
      if (error) throw error;
      setPaymentHistory(data);
    } catch (error) {
      console.error("Payment History Error:", error.message);
    }
  };

  const generatePDFReceipt = (payment) => {
    const formattedDate = new Date(payment.created_at).toLocaleString();
    const htmlContent = `
      <html>
        <head>
          <title>Payment Receipt</title>
          <style>
            body {
              font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
              padding: 40px;
              background-color: #f8f9fa;
              color: #212529;
            }
            .header {
              text-align: center;
              border-bottom: 3px solid #e11d48;
              margin-bottom: 32px;
              padding-bottom: 16px;
            }
            .header h1 {
              margin: 0;
              color: #e11d48;
              font-size: 28px;
            }
            .sub-header {
              font-size: 15px;
              color: #666;
              margin-top: 4px;
            }
            .receipt {
              max-width: 650px;
              margin: 0 auto;
              background: #fff;
              padding: 32px;
              border: 1px solid #ccc;
              border-radius: 10px;
              box-shadow: 0 2px 8px rgba(0,0,0,0.06);
            }
            .row {
              margin-bottom: 14px;
              font-size: 16px;
            }
            .label {
              display: inline-block;
              width: 180px;
              font-weight: 600;
              color: #555;
            }
            .amount-box {
              margin-top: 24px;
              padding: 18px;
              background-color: #e6f4ea;
              border: 2px dashed #28a745;
              border-radius: 8px;
              text-align: center;
              font-size: 20px;
              font-weight: bold;
              color: #2e7d32;
            }
            .footer {
              text-align: center;
              font-size: 13px;
              color: #999;
              margin-top: 40px;
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>SVVV - Payment Receipt</h1>
            <div class="sub-header">Shri Vaishnav Vidyapeeth Vishwavidyalaya</div>
          </div>
          <div class="receipt">
            <div class="row"><span class="label">Receipt No:</span> ${escapeHtml(payment.payment_id)}</div>
            <div class="row"><span class="label">Enrollment No:</span> ${escapeHtml(payment.enrollment_number)}</div>
            <div class="row"><span class="label">Transaction ID:</span> ${escapeHtml(payment.transaction_id || "N/A")}</div>
            <div class="row"><span class="label">Payment Date:</span> ${escapeHtml(formattedDate)}</div>
            <div class="row"><span class="label">Payment Status:</span> ${escapeHtml(payment.status)}</div>
            <div class="amount-box">Amount Paid: ₹${escapeHtml(payment.amount)}</div>
          </div>
          <div class="footer">This is a digitally generated receipt. No signature required.</div>
        </body>
      </html>
    `;

    const printWindow = window.open("", "_blank");
    if (!printWindow) return;
    printWindow.opener = null;
    printWindow.document.write(htmlContent);
    printWindow.document.close();
    printWindow.onload = () => {
      printWindow.print();
      setTimeout(() => printWindow.close(), 500);
    };
  };

  useEffect(() => {
    if (enrollmentNumber) {
      fetchAccount();
      fetchPaymentHistory();
    }
  }, [enrollmentNumber]);

  if (loading) {
    return (
      <div className="tp-glass tp-card rounded-3xl p-8 text-center">
        <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-2 border-[color:var(--tp-edge)] border-t-[#338ced]" />
        <p className="text-sm font-medium text-[color:var(--tp-muted)]">Loading account data…</p>
      </div>
    );
  }
  if (!account) {
    return (
      <div className="tp-glass tp-card rounded-3xl p-8 text-center">
        <p className="text-sm font-semibold text-red-500">No account found for this enrollment number.</p>
      </div>
    );
  }

  const statTiles = [
    { label: "Total Fees", value: `₹${Number(account.total_fees || 0).toLocaleString()}`, icon: Wallet },
    { label: "Paid", value: `₹${Number(account.fees_paid || 0).toLocaleString()}`, icon: CheckCircle },
    { label: "Due", value: `₹${Number(account.fees_due || 0).toLocaleString()}`, icon: CreditCard },
    {
      label: "Last Payment",
      value: account.last_payment_at ? new Date(account.last_payment_at).toLocaleDateString() : "No payments",
      icon: Clock,
    },
  ];

  return (
    <div className="space-y-4">
      {/* Header Card */}
      <div className="tp-glass tp-card rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[color:var(--tp-muted)]">
            NeuroCampus · Student Accounts
          </p>
          <h2 className="mt-1 text-xl sm:text-2xl font-bold tracking-tight text-[color:var(--tp-text)]">
            Fee Account Summary
          </h2>
          <p className="mt-0.5 text-xs sm:text-sm text-[color:var(--tp-muted)]">
            Track semester fees, pay via UPI, and download receipts
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowHistory(!showHistory)}
          className="tp-chip tp-hover self-start sm:self-auto inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs sm:text-sm font-semibold text-[color:var(--tp-text)] transition active:scale-95"
        >
          {showHistory ? <ArrowLeft className="w-4 h-4" /> : <History className="w-4 h-4" />}
          <span>{showHistory ? "Back to Payment" : `Payment History (${paymentHistory.length})`}</span>
        </button>
      </div>

      {/* Stat Tiles */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {statTiles.map((tile) => (
          <div key={tile.label} className="tp-glass tp-card rounded-3xl p-4 sm:p-5 flex flex-col justify-between min-h-[100px]">
            <div className="flex items-center justify-between text-[color:var(--tp-muted)]">
              <span className="text-xs font-semibold">{tile.label}</span>
              <tile.icon className="w-4 h-4" />
            </div>
            <p className="mt-3 text-xl sm:text-2xl font-bold tracking-tight text-[color:var(--tp-text)] break-words">
              {tile.value}
            </p>
          </div>
        ))}
      </div>

      {!showHistory ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <StaticUPIBlock />
          <div className="tp-glass tp-card rounded-3xl p-5 sm:p-6">
            <h3 className="text-lg sm:text-xl font-bold text-[color:var(--tp-text)] mb-1">
              Submit New Payment
            </h3>
            <p className="text-xs sm:text-sm text-[color:var(--tp-muted)] mb-4">
              Record your UPI or bank transaction reference for verification
            </p>
            <PaymentEntryForm
              enrollmentNumber={enrollmentNumber}
              onPaymentAdded={() => {
                fetchAccount();
                fetchPaymentHistory();
              }}
            />
          </div>
        </div>
      ) : (
        <div className="tp-glass tp-card rounded-3xl p-5 sm:p-6">
          <h3 className="text-lg sm:text-xl font-bold text-[color:var(--tp-text)] mb-4">
            Payment History
          </h3>
          {paymentHistory.length === 0 ? (
            <p className="text-sm text-[color:var(--tp-muted)] py-6 text-center">No previous payments found.</p>
          ) : (
            <div className="space-y-3">
              {paymentHistory.map((payment) => (
                <div
                  key={payment.id || payment.payment_id}
                  className="tp-chip flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl p-4"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-base font-bold text-[color:var(--tp-text)]">
                        ₹{Number(payment.amount || 0).toLocaleString()}
                      </p>
                      <span
                        className={`px-2.5 py-0.5 text-xs font-semibold rounded-full border ${
                          payment.status === "approved"
                            ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-500"
                            : "border-amber-500/30 bg-amber-500/15 text-amber-500"
                        }`}
                      >
                        {payment.status}
                      </span>
                    </div>
                    <p className="text-xs text-[color:var(--tp-muted)] mt-1">
                      {new Date(payment.created_at).toLocaleString()} · Txn: {payment.transaction_id || "N/A"}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => generatePDFReceipt(payment)}
                    className="tp-glass tp-hover self-start sm:self-auto inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-[color:var(--tp-text)] transition"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Receipt</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Accounts;
