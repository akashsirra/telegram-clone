"use client";

import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../lib/supabase";

export default function LoginPage() {
  const router = useRouter();
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submissionInFlight = useRef(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submissionInFlight.current) return;
    submissionInFlight.current = true;
    setError("");
    setLoading(true);

    const submittedEmail = email.trim();
    try {
      if (isSignUp) {
        const { data, error } = await supabase.auth.signUp({ email: submittedEmail, password });
        if (error) {
          setError(error.message);
          return;
        }
        if (data.user) {
          await supabase.from("profiles").insert({
            id: data.user.id,
            username: username || submittedEmail.split("@")[0],
          });
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: submittedEmail, password });
        if (error) {
          setError(error.message);
          return;
        }
      }

      router.push("/");
    } catch {
      setError("Couldn’t complete the request. Check your connection and try again.");
    } finally {
      submissionInFlight.current = false;
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center px-4">
      <form className="w-full max-w-sm space-y-4" onSubmit={handleSubmit} aria-busy={loading}>
        <h1 className="text-2xl font-bold text-center">
          {isSignUp ? "Create account" : "Welcome back"}
        </h1>

        {isSignUp && (
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Username"
            aria-label="Username"
            autoComplete="username"
            disabled={loading}
            className="w-full bg-gray-800 rounded-lg px-4 py-3 text-sm outline-none"
          />
        )}

        <input
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
          type="email"
          aria-label="Email"
          autoComplete="email"
          disabled={loading}
          required
          className="w-full bg-gray-800 rounded-lg px-4 py-3 text-sm outline-none"
        />

        <input
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          type="password"
          aria-label="Password"
          autoComplete={isSignUp ? "new-password" : "current-password"}
          disabled={loading}
          required
          className="w-full bg-gray-800 rounded-lg px-4 py-3 text-sm outline-none"
        />

        {error && <p role="alert" className="text-red-400 text-sm">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 rounded-lg py-3 text-sm font-semibold"
        >
          {loading ? "Please wait..." : isSignUp ? "Sign Up" : "Log In"}
        </button>

        <button
          type="button"
          disabled={loading}
          onClick={() => {
            setError("");
            setIsSignUp(!isSignUp);
          }}
          className="w-full text-center text-blue-400 text-sm"
        >
          {isSignUp ? "Already have an account? Log in" : "New here? Create an account"}
        </button>
      </form>
    </div>
  );
}