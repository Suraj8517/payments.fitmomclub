import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { getCountries, getCountryCallingCode, parsePhoneNumberFromString } from "libphonenumber-js";
import { defaultPlans } from "./Plans";

// URL that receives the form as a JSON POST (your backend, Formspree, etc.)
// While this is empty, the details are NOT saved anywhere.
const LEADS_ENDPOINT = "";
const DEFAULT_COUNTRY = "IN";
const GOALS = ["Lose weight", "Tone my body", "Stay fit during pregnancy", "Recover after birth", "General fitness", "Other"];

const regionName = new Intl.DisplayNames(["en"], { type: "region" });
const COUNTRIES = getCountries()
  .map((code) => ({ code, name: regionName.of(code) || code, dial: getCountryCallingCode(code) }))
  // India first, then alphabetical
  .sort((a, b) => (b.code === "IN") - (a.code === "IN") || a.name.localeCompare(b.name));

const input =
  "mt-1.5 h-12 w-full min-w-0 rounded-xl border border-neutral-300 bg-white px-3.5 text-base font-medium text-black transition focus:border-black focus:outline-none focus:ring-2 focus:ring-black/15";
const DURATIONS = ["6", "9", "12"];

const ErrorText = ({ children }) =>
  children ? <span role="alert" className="mt-1 block text-xs font-semibold text-red-700">{children}</span> : null;

const Field = ({ label, error, children }) => (
  <label className="block min-w-0 text-sm font-bold text-neutral-700">
    {label}
    {children}
    <ErrorText>{error}</ErrorText>
  </label>
);

// Strips control characters and angle brackets so no markup reaches your backend
const clean = (v) => v.replace(/[\u0000-\u0008\u000B-\u001F\u007F<>]/g, "");

const between = (v, min, max) => v !== "" && Number(v) >= min && Number(v) <= max;

function validate(f) {
  const e = {};
  if (!/^[\p{L}\p{M}][\p{L}\p{M} .'’-]{1,59}$/u.test(f.name.trim())) e.name = "Enter your name using letters only (2–60 characters).";
  if (f.email.length > 254 || !/^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/.test(f.email.trim())) e.email = "Enter a valid email address.";
  if (!COUNTRIES.some((c) => c.code === f.country)) e.country = "Select a country.";
  if (!parsePhoneNumberFromString(f.phone, f.country)?.isValid()) e.phone = "Enter a valid phone number for this country.";
  if (!between(f.age, 16, 90) || !Number.isInteger(Number(f.age))) e.age = "Age must be 16–90.";
  if (!between(f.height, 100, 230)) e.height = "Height must be 100–230 cm.";
  if (!between(f.weight, 30, 250)) e.weight = "Weight must be 30–250 kg.";
  if (!GOALS.includes(f.goal)) e.goal = "Choose your main goal.";
  if (f.notes.length > 500) e.notes = "Keep notes under 500 characters.";
  if (!f.consent) e.consent = "Tick the box to continue.";
  return e;
}

// Only ever redirect to https links
const isSafeLink = (url) => {
  try { return new URL(url).protocol === "https:"; } catch { return false; }
};

function CountrySelect({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [hi, setHi] = useState(0);
  const selected = COUNTRIES.find((c) => c.code === value);
  const term = q.trim().toLowerCase().replace(/^\+/, "");
  const list = COUNTRIES.filter(
    (c) => c.name.toLowerCase().includes(term) || c.dial.startsWith(term) || c.code.toLowerCase() === term
  );

  const toggle = () => { setOpen(!open); setQ(""); setHi(0); };
  const pick = (c) => { onChange(c.code); setOpen(false); };
  const onKey = (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setHi(Math.min(hi + 1, list.length - 1)); }
    if (e.key === "ArrowUp") { e.preventDefault(); setHi(Math.max(hi - 1, 0)); }
    if (e.key === "Enter") { e.preventDefault(); if (list[hi]) pick(list[hi]); }
    if (e.key === "Escape") setOpen(false);
  };

  return (
    <div
      className="relative min-w-0 text-sm font-bold text-neutral-700"
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}
    >
      Country code
      <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={toggle} aria-expanded={open} className={`${input} flex items-center justify-between gap-2 text-left`}>
        <span className="truncate">{selected.name} (+{selected.dial})</span>
        <span aria-hidden="true">▾</span>
      </button>
      {open && (
        <div
          onMouseDown={(e) => e.target.tagName !== "INPUT" && e.preventDefault()}
          className="absolute inset-x-0 top-full z-20 mt-1 rounded-xl border border-neutral-300 bg-white p-2 shadow-xl"
        >
          <input
            autoFocus
            value={q}
            onChange={(e) => { setQ(e.target.value); setHi(0); }}
            onKeyDown={onKey}
            maxLength={40}
            placeholder="Search country or code"
            aria-label="Search country or code"
            className={`${input} !mt-0`}
          />
          <ul role="listbox" className="mt-2 max-h-56 overflow-y-auto overscroll-contain">
            {list.map((c, i) => (
              <li
                key={c.code}
                role="option"
                aria-selected={c.code === value}
                ref={i === hi ? (el) => el?.scrollIntoView({ block: "nearest" }) : null}
                onClick={() => pick(c)}
                onMouseEnter={() => setHi(i)}
                className={`flex cursor-pointer justify-between gap-3 rounded-lg px-3 py-2.5 font-medium text-black ${i === hi ? "bg-neutral-100" : ""}`}
              >
                <span>{c.name}</span>
                <span className="text-neutral-500">+{c.dial}</span>
              </li>
            ))}
            {!list.length && <li className="px-3 py-2.5 font-medium text-neutral-500">No country found</li>}
          </ul>
        </div>
      )}
    </div>
  );
}

const Section = ({ title, children }) => (
  <section className="grid gap-4 rounded-3xl bg-white p-5 shadow-sm md:p-7">
    <h2 className="text-xl font-black tracking-tight">{title}</h2>
    {children}
  </section>
);

export default function Enroll({ plans = defaultPlans }) {
  const [params, setParams] = useSearchParams();
  const [editing, setEditing] = useState(false);
  const months = params.get("months");
  const plan = plans.find((p) => p.name === params.get("plan"));
  const payLink = plan?.payLinks?.[months];

  const [form, setForm] = useState({
    name: "", email: "", country: DEFAULT_COUNTRY, phone: "",
    age: "", height: "", weight: "", goal: "", notes: "", consent: false,
  });
  const [error, setError] = useState("");
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [trap, setTrap] = useState(""); // honeypot: only bots fill this
  const [sending, setSending] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    const reset = () => setSending(false); // coming back from the payment page
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);

  const errors = validate(form);
  const shown = (key) => (submitted || touched[key] ? errors[key] : undefined);
  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));
  const bind = (key, filter = clean) => ({
    name: key,
    value: form[key],
    onChange: (e) => set(key, filter(e.target.value)),
    onBlur: () => setTouched((t) => ({ ...t, [key]: true })),
    "aria-invalid": Boolean(shown(key)),
    className: `${input} aria-[invalid=true]:border-red-600`,
  });

  const submit = async (e) => {
    e.preventDefault();
    const formEl = e.currentTarget;
    setError("");
    setSubmitted(true);
    if (trap || sending || !isSafeLink(payLink)) return;
    if (Object.keys(errors).length) {
      setTimeout(() => formEl.querySelector('[aria-invalid="true"]')?.focus(), 0);
      return;
    }

    const phone = parsePhoneNumberFromString(form.phone, form.country);
    setSending(true);
    try {
      if (LEADS_ENDPOINT) {
        const res = await fetch(LEADS_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            ...form,
            name: form.name.trim(),
            email: form.email.trim().toLowerCase(),
            notes: form.notes.trim().replace(/^[=+\-@]+/, ""), // blocks spreadsheet formulas
            phone: phone.number,
            program: plan.name,
            months,
          }),
        });
        if (!res.ok) throw new Error(res.status);
      }
      window.location.assign(payLink);
    } catch {
      setSending(false);
      setError("We couldn’t send your details. Check your connection and try again.");
    }
  };

  if (!plan || !DURATIONS.includes(months)) {
    return (
      <main className="min-h-svh bg-white px-5 pt-28 font-sans text-black">
        <h1 className="text-3xl font-black">Choose a program first</h1>
        <Link to="/#programs" className="mt-4 inline-block font-extrabold underline">See programs</Link>
      </main>
    );
  }

  const changeDuration = (m) => {
    setParams({ plan: plan.name, months: m }, { replace: true });
    setEditing(false);
  };

  return (
    <main className="min-h-svh bg-neutral-100 px-4 pb-16 pt-24 font-sans text-black md:px-8 md:pt-32">
      <form onSubmit={submit} noValidate className="mx-auto grid max-w-[1040px] items-start gap-5 lg:grid-cols-[340px_1fr] lg:gap-8">
        <aside className="overflow-hidden rounded-3xl bg-black text-white lg:sticky lg:top-28">
          {plan.img && (
            <div style={{ background: plan.bg }} className="h-40 lg:h-56">
              <img src={plan.img} alt="" className="h-full w-full object-cover object-top" />
            </div>
          )}
          <div className="p-5 md:p-6">
            <p className="text-sm font-semibold text-white/60">Your program</p>
            <p className="mt-1 text-3xl font-black leading-none tracking-[-0.04em]">{plan.name}</p>

            <div className="mt-5 border-t border-white/20 pt-4">
              <div className="flex items-center justify-between">
                <label htmlFor="duration" className="text-sm font-semibold text-white/60">Duration</label>
                {!editing && (
                  <button type="button" onClick={() => setEditing(true)} className="text-sm font-bold underline underline-offset-4">
                    Change duration
                  </button>
                )}
              </div>
              {editing ? (
                <select
                  id="duration"
                  autoFocus
                  value={months}
                  onChange={(e) => changeDuration(e.target.value)}
                  onBlur={() => setEditing(false)}
                  className={input}
                >
                  {DURATIONS.map((m) => <option key={m} value={m}>{m} months</option>)}
                </select>
              ) : (
                <input id="duration" readOnly value={`${months} months`} className="mt-1.5 h-12 w-full rounded-xl bg-white/10 px-3.5 font-bold" />
              )}
            </div>
            <Link to="/#programs" className="mt-4 inline-block text-sm font-bold text-white/70 underline underline-offset-4">
              Choose another program
            </Link>
          </div>
        </aside>

        <div className="grid min-w-0 gap-5">
          <h1 className="text-4xl font-black leading-none tracking-[-0.05em] md:text-6xl">Your details</h1>

          <input tabIndex={-1} aria-hidden="true" autoComplete="off" name="company_website" value={trap} onChange={(e) => setTrap(e.target.value)} className="hidden" />

          <Section title="About you">
            <Field label="Full name" error={shown("name")}>
              <input {...bind("name")} autoComplete="name" maxLength={60} />
            </Field>
            <Field label="Email" error={shown("email")}>
              <input {...bind("email")} type="email" autoComplete="email" maxLength={254} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <CountrySelect value={form.country} onChange={(c) => set("country", c)} />
              <Field label="Phone number" error={shown("phone")}>
                <input {...bind("phone", (v) => v.replace(/[^\d\s()-]/g, ""))} type="tel" inputMode="tel" autoComplete="tel-national" maxLength={20} />
              </Field>
            </div>
          </Section>

          <Section title="Your body">
            <div className="grid grid-cols-3 gap-3">
              <Field label="Age" error={shown("age")}>
                <input {...bind("age")} type="number" inputMode="numeric" min="16" max="90" />
              </Field>
              <Field label="Height (cm)" error={shown("height")}>
                <input {...bind("height")} type="number" inputMode="decimal" min="100" max="230" step="0.1" />
              </Field>
              <Field label="Weight (kg)" error={shown("weight")}>
                <input {...bind("weight")} type="number" inputMode="decimal" min="30" max="250" step="0.1" />
              </Field>
            </div>
          </Section>

          <Section title="Your goal">
            <fieldset className="flex flex-wrap gap-2">
              <legend className="sr-only">Main goal</legend>
              {GOALS.map((g) => (
                <label key={g} className="cursor-pointer">
                  <input {...bind("goal")} type="radio" value={g} checked={form.goal === g} className="peer sr-only" />
                  <span className="block rounded-full border border-neutral-300 px-4 py-2.5 text-sm font-bold transition peer-checked:border-black peer-checked:bg-black peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-black peer-focus-visible:ring-offset-2">
                    {g}
                  </span>
                </label>
              ))}
            </fieldset>
            <ErrorText>{shown("goal")}</ErrorText>
            <Field label="Health notes (optional)" error={shown("notes")}>
              <textarea {...bind("notes")} maxLength={500} rows={3} placeholder="Pregnancy stage, injuries, conditions" className={`${input} h-auto py-3`} />
            </Field>
          </Section>

          <label className="flex items-start gap-3 text-sm font-medium">
            <input
              type="checkbox"
              aria-invalid={Boolean(shown("consent"))}
              checked={form.consent}
              onChange={(e) => setForm((f) => ({ ...f, consent: e.target.checked }))}
              className="mt-0.5 h-5 w-5 flex-none accent-black"
            />
            I agree that my details, including health information, may be used to plan my program.
          </label>

          <ErrorText>{shown("consent")}</ErrorText>

          {error && <p role="alert" className="text-sm font-bold text-red-700">{error}</p>}
          {!isSafeLink(payLink) && <p role="alert" className="text-sm font-bold text-red-700">Online payment isn’t available for this option yet. Please contact us.</p>}

          <button
            disabled={!isSafeLink(payLink) || sending}
            className="h-14 rounded-full bg-black text-base font-extrabold text-white transition hover:opacity-80 disabled:opacity-40"
          >
            {sending ? "Please wait…" : "Continue to payment"}
          </button>
        </div>
      </form>
    </main>
  );
}