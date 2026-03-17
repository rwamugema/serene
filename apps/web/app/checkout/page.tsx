"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { useCart } from "@/lib/cart-context";
import { createGuestFuneralCase } from "@/lib/api";

type Step = "contact" | "funeral" | "review" | "confirmed";

interface ContactForm {
  guestName: string;
  guestEmail: string;
  guestPhone: string;
}

interface FuneralForm {
  deceasedName: string;
  dateOfPassing: string;
  funeralDate: string;
  funeralTime: string;
  location: string;
  notes: string;
}

type ContactErrors = Partial<ContactForm>;
type FuneralErrors = Partial<Pick<FuneralForm, "deceasedName" | "dateOfPassing" | "funeralDate" | "location">>;

const defaultContact: ContactForm = {
  guestName: "",
  guestEmail: "",
  guestPhone: "",
};

const defaultFuneral: FuneralForm = {
  deceasedName: "",
  dateOfPassing: "",
  funeralDate: "",
  funeralTime: "",
  location: "",
  notes: "",
};

const STEPS: Step[] = ["contact", "funeral", "review"];
const STEP_LABELS: Record<Step, string> = {
  contact: "Your Details",
  funeral: "About the Funeral",
  review: "Review & Submit",
  confirmed: "Confirmed",
};

export default function CheckoutPage() {
  const { items, total, clearCart } = useCart();
  const router = useRouter();

  const [step, setStep] = useState<Step>("contact");
  const [contact, setContact] = useState<ContactForm>(defaultContact);
  const [funeral, setFuneral] = useState<FuneralForm>(defaultFuneral);
  const [contactErrors, setContactErrors] = useState<ContactErrors>({});
  const [funeralErrors, setFuneralErrors] = useState<FuneralErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [trackingToken, setTrackingToken] = useState("");
  const [caseId, setCaseId] = useState("");

  const tax = total * 0.18;
  const grandTotal = total + tax;

  const updateContact = (f: keyof ContactForm, v: string) => {
    setContact((p) => ({ ...p, [f]: v }));
    setContactErrors((p) => ({ ...p, [f]: undefined }));
  };

  const updateFuneral = (f: keyof FuneralForm, v: string) => {
    setFuneral((p) => ({ ...p, [f]: v }));
    setFuneralErrors((p) => ({ ...p, [f]: undefined }));
  };

  const validateContact = (): boolean => {
    const errs: ContactErrors = {};
    if (!contact.guestName.trim()) errs.guestName = "Required";
    if (!contact.guestEmail.trim() || !/\S+@\S+\.\S+/.test(contact.guestEmail))
      errs.guestEmail = "Valid email required";
    setContactErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const validateFuneral = (): boolean => {
    const errs: FuneralErrors = {};
    if (!funeral.deceasedName.trim()) errs.deceasedName = "Required";
    if (!funeral.dateOfPassing) errs.dateOfPassing = "Required";
    if (!funeral.funeralDate) errs.funeralDate = "Required";
    if (funeral.dateOfPassing && funeral.funeralDate && funeral.funeralDate < funeral.dateOfPassing)
      errs.funeralDate = "Must be on or after date of passing";
    if (!funeral.location.trim()) errs.location = "Required";
    setFuneralErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateContact()) setStep("funeral");
  };

  const handleFuneralSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateFuneral()) setStep("review");
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    setSubmitError("");
    try {
      const result = await createGuestFuneralCase({
        guestName: contact.guestName,
        guestEmail: contact.guestEmail,
        guestPhone: contact.guestPhone || undefined,
        deceasedName: funeral.deceasedName,
        dateOfPassing: funeral.dateOfPassing,
        funeralDate: funeral.funeralDate,
        funeralTime: funeral.funeralTime || undefined,
        location: funeral.location,
        notes: funeral.notes || undefined,
        items: items.map((item) => ({
          productId: item.id,
          selectedVariant: item.selectedVariant,
          measurements: item.measurements,
          customRequest: item.customRequest,
        })),
      });
      setTrackingToken(result.trackingToken);
      setCaseId(result.id);
      clearCart();
      setStep("confirmed");
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  // ── Empty cart ─────────────────────────────────────────────────────────────
  if (items.length === 0 && step !== "confirmed") {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 flex flex-col items-center justify-center py-24 text-center px-4">
          <p className="font-serif text-deep-gray/50 text-lg mb-4">Your cart is empty</p>
          <Link href="/products" className="btn-gold inline-flex">Browse Products</Link>
        </main>
        <Footer />
      </div>
    );
  }

  // ── Confirmed ──────────────────────────────────────────────────────────────
  if (step === "confirmed") {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 flex flex-col items-center justify-center py-24 px-4 text-center">
          <div className="card-dark max-w-lg w-full p-10 rounded-2xl">
            <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
              <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="m4.5 12.75 6 6 9-13.5" />
              </svg>
            </div>
            <h1 className="font-serif text-2xl text-deep-gray mb-2">Case Created</h1>
            <p className="text-deep-gray/60 text-sm leading-relaxed mb-1">
              Your funeral case has been created. Vendors have been notified and will
              begin preparing your items with care.
            </p>
            <p className="text-deep-gray/40 text-xs mb-2">
              A tracking link has been sent to{" "}
              <span className="text-deep-gray/70">{contact.guestEmail}</span>
            </p>
            <p className="text-deep-gray/30 text-xs mb-8 font-mono break-all">
              Ref: {caseId}
            </p>
            <div className="space-y-3">
              <Link
                href={`/track/${trackingToken}`}
                className="btn-gold w-full flex items-center justify-center gap-2"
              >
                Track Your Case
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.25 8.25 21 12m0 0-3.75 3.75M21 12H3" />
                </svg>
              </Link>
              <Link href="/" className="btn-outline-gold w-full flex items-center justify-center">
                Return Home
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  // ── Step indicator ─────────────────────────────────────────────────────────
  const currentIndex = STEPS.indexOf(step);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10">
        <div className="mb-8">
          <h1 className="font-serif text-3xl md:text-4xl text-deep-gray mb-6">Checkout</h1>
          <div className="flex items-center gap-3">
            {STEPS.map((s, i) => (
              <div key={s} className="flex items-center gap-3">
                <div className={`flex items-center gap-2 text-sm font-medium ${
                  step === s ? "text-deep-gray" : i < currentIndex ? "text-green-600" : "text-deep-gray/30"
                }`}>
                  <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold border ${
                    step === s
                      ? "border-deep-gray bg-deep-gray/10 text-deep-gray"
                      : i < currentIndex
                      ? "border-green-500 bg-green-50 text-green-600"
                      : "border-gray-300 text-deep-gray/30"
                  }`}>
                    {i < currentIndex ? "✓" : i + 1}
                  </span>
                  <span className="hidden sm:inline">{STEP_LABELS[s]}</span>
                </div>
                {i < STEPS.length - 1 && <div className="w-8 h-px bg-gray-200" />}
              </div>
            ))}
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">

            {/* ── Step 1: Your Details ─────────────────────────────────── */}
            {step === "contact" && (
              <form onSubmit={handleContactSubmit} noValidate>
                <div className="card-dark p-6 rounded-lg mb-6">
                  <h2 className="font-serif text-deep-gray text-xl mb-5">Your Details</h2>
                  <div className="space-y-4">
                    <Field
                      label="Full Name"
                      required
                      value={contact.guestName}
                      onChange={(v) => updateContact("guestName", v)}
                      error={contactErrors.guestName}
                      placeholder="Your full name"
                    />
                    <Field
                      label="Email Address"
                      required
                      type="email"
                      value={contact.guestEmail}
                      onChange={(v) => updateContact("guestEmail", v)}
                      error={contactErrors.guestEmail}
                      placeholder="you@example.com"
                    />
                    <p className="text-deep-gray/40 text-xs -mt-2">
                      We will send your tracking link to this address.
                    </p>
                    <Field
                      label="Phone Number (optional)"
                      type="tel"
                      value={contact.guestPhone}
                      onChange={(v) => updateContact("guestPhone", v)}
                      placeholder="+250 7XX XXX XXX"
                    />
                  </div>
                </div>
                <button type="submit" className="btn-gold w-full flex items-center justify-center gap-2">
                  Continue
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.25 8.25 21 12m0 0-3.75 3.75M21 12H3" />
                  </svg>
                </button>
              </form>
            )}

            {/* ── Step 2: About the Funeral ────────────────────────────── */}
            {step === "funeral" && (
              <form onSubmit={handleFuneralSubmit} noValidate>
                <div className="card-dark p-6 rounded-lg mb-6">
                  <h2 className="font-serif text-deep-gray text-xl mb-5">About the Funeral</h2>
                  <div className="space-y-4">
                    <Field
                      label="Name of Deceased"
                      required
                      value={funeral.deceasedName}
                      onChange={(v) => updateFuneral("deceasedName", v)}
                      error={funeralErrors.deceasedName}
                      placeholder="Full name"
                    />
                    <div className="grid sm:grid-cols-2 gap-4">
                      <Field
                        label="Date of Passing"
                        required
                        type="date"
                        value={funeral.dateOfPassing}
                        onChange={(v) => updateFuneral("dateOfPassing", v)}
                        error={funeralErrors.dateOfPassing}
                      />
                      <Field
                        label="Funeral Date"
                        required
                        type="date"
                        value={funeral.funeralDate}
                        onChange={(v) => updateFuneral("funeralDate", v)}
                        error={funeralErrors.funeralDate}
                      />
                    </div>
                    <Field
                      label="Funeral Time (optional)"
                      type="time"
                      value={funeral.funeralTime}
                      onChange={(v) => updateFuneral("funeralTime", v)}
                    />
                    <Field
                      label="Venue / Location"
                      required
                      value={funeral.location}
                      onChange={(v) => updateFuneral("location", v)}
                      error={funeralErrors.location}
                      placeholder="e.g. Kigali, Remera Parish Church"
                    />
                    <div>
                      <label className="block text-deep-gray/60 text-xs mb-1.5 uppercase tracking-wide">
                        Special Instructions (optional)
                      </label>
                      <textarea
                        value={funeral.notes}
                        onChange={(e) => updateFuneral("notes", e.target.value)}
                        rows={3}
                        placeholder="Any notes for vendors or coordinators..."
                        className="w-full bg-white border border-gray-200 rounded px-3 py-2 text-deep-gray text-sm placeholder-deep-gray/20 focus:outline-none focus:border-deep-gray transition-colors resize-none"
                      />
                    </div>
                  </div>
                </div>
                <div className="flex gap-3">
                  <button type="button" onClick={() => setStep("contact")} className="btn-outline-gold flex items-center gap-2">
                    ← Back
                  </button>
                  <button type="submit" className="btn-gold flex-1 flex items-center justify-center gap-2">
                    Review Order
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.25 8.25 21 12m0 0-3.75 3.75M21 12H3" />
                    </svg>
                  </button>
                </div>
              </form>
            )}

            {/* ── Step 3: Review & Submit ──────────────────────────────── */}
            {step === "review" && (
              <div>
                {/* Contact summary */}
                <div className="card-dark p-6 rounded-lg mb-4">
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="font-serif text-deep-gray text-lg">Your Details</h2>
                    <button type="button" onClick={() => setStep("contact")} className="text-deep-gray/40 hover:text-deep-gray text-xs transition-colors">Edit</button>
                  </div>
                  <dl className="grid sm:grid-cols-2 gap-2 text-sm">
                    <div>
                      <dt className="text-deep-gray/40 text-xs uppercase tracking-wide mb-0.5">Name</dt>
                      <dd className="text-deep-gray">{contact.guestName}</dd>
                    </div>
                    <div>
                      <dt className="text-deep-gray/40 text-xs uppercase tracking-wide mb-0.5">Email</dt>
                      <dd className="text-deep-gray">{contact.guestEmail}</dd>
                    </div>
                    {contact.guestPhone && (
                      <div>
                        <dt className="text-deep-gray/40 text-xs uppercase tracking-wide mb-0.5">Phone</dt>
                        <dd className="text-deep-gray">{contact.guestPhone}</dd>
                      </div>
                    )}
                  </dl>
                </div>

                {/* Funeral summary */}
                <div className="card-dark p-6 rounded-lg mb-4">
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="font-serif text-deep-gray text-lg">Funeral Details</h2>
                    <button type="button" onClick={() => setStep("funeral")} className="text-deep-gray/40 hover:text-deep-gray text-xs transition-colors">Edit</button>
                  </div>
                  <dl className="grid sm:grid-cols-2 gap-2 text-sm">
                    <div>
                      <dt className="text-deep-gray/40 text-xs uppercase tracking-wide mb-0.5">Deceased</dt>
                      <dd className="text-deep-gray font-medium">{funeral.deceasedName}</dd>
                    </div>
                    <div>
                      <dt className="text-deep-gray/40 text-xs uppercase tracking-wide mb-0.5">Location</dt>
                      <dd className="text-deep-gray">{funeral.location}</dd>
                    </div>
                    <div>
                      <dt className="text-deep-gray/40 text-xs uppercase tracking-wide mb-0.5">Date of Passing</dt>
                      <dd className="text-deep-gray">{funeral.dateOfPassing}</dd>
                    </div>
                    <div>
                      <dt className="text-deep-gray/40 text-xs uppercase tracking-wide mb-0.5">Funeral Date</dt>
                      <dd className="text-deep-gray">{funeral.funeralDate}{funeral.funeralTime ? ` at ${funeral.funeralTime}` : ""}</dd>
                    </div>
                    {funeral.notes && (
                      <div className="sm:col-span-2">
                        <dt className="text-deep-gray/40 text-xs uppercase tracking-wide mb-0.5">Notes</dt>
                        <dd className="text-deep-gray/70">{funeral.notes}</dd>
                      </div>
                    )}
                  </dl>
                </div>

                {/* Items */}
                <div className="card-dark p-6 rounded-lg mb-6">
                  <h2 className="font-serif text-deep-gray text-lg mb-4">Items ({items.length})</h2>
                  <ul className="space-y-4">
                    {items.map((item) => (
                      <li key={item.cartKey} className="border-b border-gray-100 last:border-0 pb-3 last:pb-0">
                        <div className="flex justify-between items-start">
                          <div className="flex-1 min-w-0 mr-4">
                            <p className="font-serif text-deep-gray text-sm line-clamp-1">{item.name}</p>
                            <p className="text-deep-gray/40 text-xs">{item.category}</p>
                            {item.selectedVariant && (
                              <p className="text-deep-gray/60 text-xs mt-0.5">Variant: <span className="font-medium">{item.selectedVariant}</span></p>
                            )}
                            {item.measurements && Object.keys(item.measurements).length > 0 && (
                              <p className="text-deep-gray/50 text-xs mt-0.5">{Object.entries(item.measurements).map(([k, v]) => `${k}: ${v}`).join(" · ")}</p>
                            )}
                          </div>
                          <div className="text-right flex-shrink-0">
                            <p className="text-deep-gray text-sm font-semibold">
                              {item.price > 0 ? `${(item.price * item.quantity).toLocaleString()} FRW` : "On request"}
                            </p>
                            <p className="text-deep-gray/40 text-xs">qty {item.quantity}</p>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>

                {submitError && (
                  <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-red-700 text-sm">{submitError}</p>
                  </div>
                )}

                <div className="flex gap-3">
                  <button type="button" onClick={() => setStep("funeral")} className="btn-outline-gold flex items-center gap-2">
                    ← Back
                  </button>
                  <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={submitting}
                    className="btn-gold flex-1 flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {submitting ? (
                      <>
                        <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                        </svg>
                        Creating case...
                      </>
                    ) : "Create Case & Submit"}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="card-dark p-6 rounded-lg sticky top-24">
              <h2 className="font-serif text-deep-gray text-lg mb-4">Summary</h2>
              <ul className="space-y-3 mb-5 max-h-56 overflow-y-auto pr-1">
                {items.map((item) => (
                  <li key={item.cartKey} className="flex justify-between text-sm">
                    <span className="text-deep-gray/60 truncate mr-2">
                      {item.name}
                      {item.selectedVariant && <span className="text-deep-gray/40 ml-1 text-xs">({item.selectedVariant})</span>}
                      <span className="text-deep-gray/30 ml-1">×{item.quantity}</span>
                    </span>
                    <span className="text-deep-gray flex-shrink-0">
                      {item.price > 0 ? `${(item.price * item.quantity).toLocaleString()} FRW` : "—"}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="border-t border-gray-200 pt-4 space-y-2 text-sm">
                <div className="flex justify-between text-deep-gray/50">
                  <span>Subtotal</span>
                  <span>{total.toLocaleString()} FRW</span>
                </div>
                <div className="flex justify-between text-deep-gray/50">
                  <span>Tax (18%)</span>
                  <span>{tax.toFixed(2)} FRW</span>
                </div>
                <div className="flex justify-between font-semibold pt-2 border-t border-gray-200">
                  <span className="font-serif text-deep-gray">Total</span>
                  <span className="font-serif text-deep-gray text-base">{grandTotal.toFixed(2)} FRW</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

function Field({
  label,
  type = "text",
  value,
  onChange,
  error,
  placeholder,
  required,
}: {
  label: string;
  type?: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  placeholder?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label className="block text-deep-gray/60 text-xs mb-1.5 uppercase tracking-wide">
        {label}{required && <span className="text-gentle-red ml-0.5">*</span>}
      </label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`w-full bg-white border rounded px-3 py-2.5 text-deep-gray text-sm placeholder-deep-gray/20 focus:outline-none transition-colors ${
          error ? "border-gentle-red focus:border-gentle-red" : "border-gray-200 focus:border-deep-gray"
        }`}
      />
      {error && <p className="text-gentle-red text-xs mt-1">{error}</p>}
    </div>
  );
}
