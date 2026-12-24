
import { useState } from "react";
import { supabase } from "../lib/supabase";
import "./SignInModal.css";

export default function SignInModal({ onClose, onCreateAccount }) {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSignIn = async (e) => {

        // sessionStorage.setItem("academySignInRequested", "true");

        e.preventDefault();
        setError("");

        if (!supabase) {
            setError("Authentication is not configured.");
            return;
        }

        setLoading(true);

        try {
            const { error } = await supabase.auth.signInWithPassword({
                email: email.trim(),
                password,
            });

            if (error) {
                setError(error.message);
                return;
            }

            window.location.assign("https://classroom.google.com/");
        } catch {
            setError("Unable to sign in. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const handleGoogleSignIn = async () => {
        setError("");

        if (!supabase) {
            setError("Authentication is not configured.");
            return;
        }

        setLoading(true);

        sessionStorage.setItem("academySignInRequested", "true");

        const { error } = await supabase.auth.signInWithOAuth({
            provider: "google",
            options: {
                redirectTo: window.location.origin,
                queryParams: {
                    prompt: "select_account",
                },
            },
        });

        if (error) {
            sessionStorage.removeItem("academySignInRequested");
            setError(error.message);
            setLoading(false);
        }
    };

    return (
        <div className="signin-overlay" onClick={onClose}>
            <div
                className="signin-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="signin-title"
                onClick={(e) => e.stopPropagation()}
            >
                <button
                    type="button"
                    className="signin-close"
                    onClick={onClose}
                    aria-label="Close"
                >
                    &times;
                </button>

                <div className="signin-heading">
                    <h2 id="signin-title">Welcome Back</h2>
                    <p>Sign in to your DOA Academy account.</p>
                </div>

                <button
                    type="button"
                    className="signin-google"
                    onClick={handleGoogleSignIn}
                    disabled={loading}
                >
                    <span className="google-g">G</span>
                    {loading ? "Connecting..." : "Continue with Google"}
                </button>

                <div className="signin-divider">
                    <span>OR SIGN IN WITH EMAIL</span>
                </div>

                <form onSubmit={handleSignIn}>
                    <label htmlFor="signin-email">Email address</label>
                    <input
                        id="signin-email"
                        type="email"
                        autoComplete="email"
                        placeholder="you@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />

                    <label htmlFor="signin-password">Password</label>
                    <input
                        id="signin-password"
                        type="password"
                        autoComplete="current-password"
                        placeholder="Enter your password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />

                    {error && (
                        <p className="signin-error" role="alert">
                            {error}
                        </p>
                    )}

                    <button
                        type="submit"
                        className="signin-submit"
                        disabled={loading}
                    >
                        {loading ? "Signing in..." : "Sign In"}
                    </button>
                </form>

                <div className="signin-create">
                    <span>Don't have an academy account?</span>
                    <button
                        type="button"
                        onClick={onCreateAccount}
                        disabled={loading}
                    >
                        Create account
                    </button>
                </div>
            </div>
        </div>
    );
}