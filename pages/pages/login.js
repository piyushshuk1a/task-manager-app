"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function Login() {
  const router = useRouter();
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(form),
    });
    setLoading(false);
    if (res.ok) {
      router.push("/dashboard");
    } else {
      const j = await res.json().catch(()=>({}));
      alert(j.message || "Login failed");
    }
  }

  return (
    <div className="p-6 max-w-md mx-auto">
      <h1 className="text-2xl mb-4">Login</h1>
      <form onSubmit={submit} className="space-y-4">
        <input required type="email" placeholder="email" value={form.email}
          onChange={e => setForm({...form, email: e.target.value})}
          className="w-full p-2 border rounded" />
        <input required type="password" placeholder="password" value={form.password}
          onChange={e => setForm({...form, password: e.target.value})}
          className="w-full p-2 border rounded" />
        <button disabled={loading} className="px-4 py-2 bg-green-600 text-white rounded">
          {loading ? "..." : "Login"}
        </button>
      </form>
    </div>
  );
}
