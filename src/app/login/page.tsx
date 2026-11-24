// src/app/login/page.tsx
"use client";

import { useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase"; // Make sure db is imported
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    try {
      // 1. Authenticate with Firebase
      const userCredential = await signInWithEmailAndPassword(
        auth,
        email,
        password,
      );
      const loggedInEmail = userCredential.user.email;

      // 2. Cross-reference the Firestore whitelist immediately
      const adminDocRef = doc(db, "admin", "whitelist");
      const adminDoc = await getDoc(adminDocRef);

      let isUserAdmin = false;

      if (adminDoc.exists()) {
        const adminEmails = adminDoc.data().emails || [];
        if (loggedInEmail && adminEmails.includes(loggedInEmail)) {
          isUserAdmin = true;
        }
      }

      // 3. Route them based on their admin status
      if (isUserAdmin) {
        router.push("/admin");
      } else {
        router.push("/");
      }
    } catch (err: any) {
      setError("Invalid email or password. Please try again.");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-950 p-4">
      <form
        onSubmit={handleLogin}
        className="w-full max-w-md rounded-xl border border-zinc-800 bg-zinc-900 p-8 shadow-2xl">
        <h1 className="mb-6 text-2xl font-bold text-white">Admin Login</h1>

        {error && <p className="mb-4 text-sm text-red-500">{error}</p>}

        <div className="mb-4">
          <label className="mb-2 block text-sm text-zinc-400">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-md border border-zinc-700 bg-zinc-800 p-3 text-white focus:border-white focus:outline-none"
            required
          />
        </div>

        <div className="mb-6">
          <label className="mb-2 block text-sm text-zinc-400">Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-md border border-zinc-700 bg-zinc-800 p-3 text-white focus:border-white focus:outline-none"
            required
          />
        </div>

        <button
          type="submit"
          className="w-full rounded-md bg-white p-3 font-semibold text-black transition-colors hover:bg-zinc-200">
          Sign In
        </button>
      </form>
    </div>
  );
}
