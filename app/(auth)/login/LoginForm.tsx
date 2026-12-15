"use client";

import { useRef, useState } from "react";
import { api, ApiError } from "@/lib/api-client";
import { Logo } from "@/components/ui/Logo";

const DEMO_ACCOUNTS = [
  { name: "Alice", email: "alice@ajaia.test", hint: "Owns and shares documents" },
  { name: "Bob", email: "bob@ajaia.test", hint: "Has documents shared with him" },
  { name: "Carol", email: "carol@ajaia.test", hint: "No shares: sees access blocked" },
];
const DEMO_PASSWORD = "demo1234";

export function LoginForm({ next }: { next: string }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const submitRef = useRef<HTMLButtonElement>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !password) {
      setError("Enter your email and password");
      return;
    }
    setBusy(true);
    try {
      await api("/api/auth/login", { method: "POST", json: { email, password }, redirectOn401: false });
      window.location.href = next;
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong");
      setBusy(false);
    }
  }

  function fillDemo(demoEmail: string) {
    setEmail(demoEmail);
    setPassword(DEMO_PASSWORD);
    setError(null);
    submitRef.current?.focus();
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex flex-col items-center gap-2">
          <Logo className="h-12 w-12" />
          <h1 className="text-2xl font-semibold text-gray-900">Sign in to Ajaia Docs</h1>
        </div>

        <form onSubmit={onSubmit} noValidate className="space-y-4 rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
          <div>
            <label htmlFor="email" className="mb-1 block text-sm font-medium text-gray-700">Email</label>
            <input
              id="email"
              type="email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
            />
          </div>
          <div>
            <label htmlFor="password" className="mb-1 block text-sm font-medium text-gray-700">Password</label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
            />
          </div>
          {error && (
            <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}
          <button
            ref={submitRef}
            type="submit"
            disabled={busy}
            className="w-full rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:opacity-60"
          >
            {busy ? "Signing in…" : "Sign in"}
          </button>
        </form>

        <section aria-labelledby="demo-heading" className="mt-4 rounded-lg border border-blue-100 bg-blue-50 p-4">
          <h2 id="demo-heading" className="text-sm font-semibold text-blue-900">Demo accounts</h2>
          <p className="mb-3 text-xs text-blue-800">
            Click one to fill in the form. Password for all: <code className="font-mono">{DEMO_PASSWORD}</code>
          </p>
          <div className="space-y-2">
            {DEMO_ACCOUNTS.map((a) => (
              <button
                key={a.email}
                type="button"
                onClick={() => fillDemo(a.email)}
                className="flex w-full items-center justify-between rounded-md border border-blue-200 bg-white px-3 py-2 text-left text-sm hover:border-blue-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              >
                <span>
                  <span className="font-medium text-gray-900">{a.name}</span>
                  <span className="block text-xs text-gray-500">{a.email}</span>
                </span>
                <span className="text-right text-xs text-gray-500">{a.hint}</span>
              </button>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
