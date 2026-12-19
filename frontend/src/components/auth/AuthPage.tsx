"use client";

import { FormEvent, useState } from "react";
import { authenticate, type AccountRole, type RegisterPayload } from "./api";

type AuthMode = "login" | "register";
const initialForm = { name: "", email: "", phone: "", password: "", restaurantName: "", address: "" };
const fields = {
  name: { label: "Full name", type: "text", placeholder: "Your name", autoComplete: "name" },
  email: { label: "Email address", type: "email", placeholder: "you@example.com", autoComplete: "email" },
  phone: { label: "Phone number", type: "tel", placeholder: "98XXXXXXXX", autoComplete: "tel" },
  password: { label: "Password", type: "password", placeholder: "At least 8 characters", autoComplete: "current-password" },
  restaurantName: { label: "Restaurant name", type: "text", placeholder: "Your restaurant", autoComplete: "organization" },
  address: { label: "Restaurant address", type: "text", placeholder: "Street, area, city", autoComplete: "street-address" },
} as const;

export default function AuthPage() {
  const [mode, setMode] = useState<AuthMode>("login");
  const [role, setRole] = useState<AccountRole>("user");
  const [form, setForm] = useState(initialForm);
  const [notice, setNotice] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isRegistering = mode === "register";
  const visibleFields = isRegistering ? (role === "partner" ? ["name", "email", "phone", "restaurantName", "address", "password"] as const : ["name", "email", "phone", "password"] as const) : ["email", "password"] as const;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setNotice(null); setIsSubmitting(true);
    try {
      const message = await authenticate(mode, role, { ...form } as RegisterPayload);
      setNotice({ type: "success", text: message });
    } catch (error) {
      setNotice({ type: "error", text: error instanceof Error ? error.message : "Unable to continue." });
    } finally { setIsSubmitting(false); }
  }

  return (
    <>
      <main className="min-h-screen bg-[#fffaf6] px-4 py-8 text-slate-900 sm:px-6 lg:p-10">
        <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-6xl overflow-hidden rounded-3xl bg-white shadow-[0_24px_70px_rgba(106,53,24,0.12)] lg:grid-cols-[1.05fr_0.95fr]">
          <section className="relative hidden overflow-hidden bg-[#9d2b16] p-12 text-white lg:flex lg:flex-col"><div className="absolute -right-20 -top-16 h-72 w-72 rounded-full bg-[#e47735] opacity-70" /><div className="absolute -bottom-20 -left-20 h-64 w-64 rounded-full border-[36px] border-[#f2b066] opacity-60" /><div className="relative"><p className="text-2xl font-black tracking-tight">foodmandu</p><p className="mt-1 text-sm text-orange-100">Good food, delivered simply.</p></div><div className="relative my-auto max-w-md"><span className="inline-flex rounded-full bg-white/15 px-3 py-1 text-sm font-medium">Fresh, local, reliable</span><h1 className="mt-6 text-5xl font-bold leading-tight">A better way to enjoy your favourite food.</h1><p className="mt-5 text-lg leading-8 text-orange-100">Order from restaurants you love or join Foodmandu and grow your food business with us.</p></div><p className="relative text-sm text-orange-100">Serving hungry people and growing restaurants across Nepal.</p></section>
          <section className="flex items-center justify-center p-6 sm:p-10 lg:p-12"><div className="w-full max-w-md"><div className="mb-8 lg:hidden"><p className="text-2xl font-black tracking-tight text-[#9d2b16]">foodmandu</p><p className="mt-1 text-sm text-slate-500">Good food, delivered simply.</p></div><p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#c85227]">Welcome to Foodmandu</p><h2 className="mt-2 text-3xl font-bold tracking-tight">{isRegistering ? "Create your account" : "Sign in to continue"}</h2><p className="mt-2 text-sm leading-6 text-slate-500">{isRegistering ? "It only takes a minute to get started." : "Enter your details to access your account."}</p>
            <div className="mt-7 grid grid-cols-2 rounded-xl bg-slate-100 p-1" role="tablist" aria-label="Account type">{(["user", "partner"] as const).map((item) => <button key={item} type="button" role="tab" aria-selected={role === item} onClick={() => { setRole(item); setNotice(null); }} className={`rounded-lg px-3 py-2.5 text-sm font-semibold transition ${role === item ? "bg-white text-[#a6381d] shadow-sm" : "text-slate-500 hover:text-slate-800"}`}>{item === "user" ? "Customer" : "Food partner"}</button>)}</div>
            <div className="mt-5 flex gap-5 border-b border-slate-200">{(["login", "register"] as const).map((item) => <button key={item} type="button" onClick={() => { setMode(item); setNotice(null); }} className={`border-b-2 pb-3 text-sm font-semibold transition ${mode === item ? "border-[#c85227] text-[#a6381d]" : "border-transparent text-slate-500 hover:text-slate-800"}`}>{item === "login" ? "Sign in" : "Create account"}</button>)}</div>
            <form className="mt-6 space-y-4" onSubmit={handleSubmit}>{visibleFields.map((name) => { const field = fields[name]; return <label key={name} className="block text-sm font-medium text-slate-700"><span>{field.label}</span><input required minLength={name === "password" ? 8 : undefined} type={field.type} autoComplete={name === "password" && isRegistering ? "new-password" : field.autoComplete} placeholder={field.placeholder} value={form[name]} onChange={(event) => setForm({ ...form, [name]: event.target.value })} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#c85227] focus:ring-3 focus:ring-orange-100" /></label>; })}{role === "partner" && isRegistering && <p className="rounded-xl bg-amber-50 px-3.5 py-3 text-xs leading-5 text-amber-800">Your partner application will be reviewed before your restaurant can start receiving orders.</p>}{notice && <p className={`rounded-xl px-3.5 py-3 text-sm ${notice.type === "success" ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-700"}`} role="status">{notice.text}</p>}<button disabled={isSubmitting} className="w-full rounded-xl bg-[#b84322] px-4 py-3.5 text-sm font-bold text-white transition hover:bg-[#96351b] focus:outline-none focus:ring-3 focus:ring-orange-200 disabled:cursor-not-allowed disabled:opacity-70">{isSubmitting ? "Please wait…" : isRegistering ? role === "partner" ? "Submit partner application" : "Create account" : "Sign in"}</button></form>
            <p className="mt-6 text-center text-sm text-slate-500">{isRegistering ? "Already have an account?" : "New to Foodmandu?"} <button type="button" onClick={() => { setMode(isRegistering ? "login" : "register"); setNotice(null); }} className="font-semibold text-[#b84322] hover:underline">{isRegistering ? "Sign in" : "Create an account"}</button></p>
          </div></section>
        </div>
      </main>
    </>
  )
}
