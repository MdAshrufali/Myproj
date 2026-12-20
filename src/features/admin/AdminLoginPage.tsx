import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ShieldCheck, Mail, Lock, ArrowLeft } from "lucide-react";
import { BrandWordmark, Button, Card, Input, PageTransition } from "../../shared/ui";
import { useAppStore } from "../../store/useAppStore";

export function AdminLoginPage() {
  const navigate = useNavigate();
  const loginAdmin = useAppStore((s) => s.loginAdmin);
  const addToast = useAppStore((s) => s.addToast);

  const [email, setEmail] = useState("admin@apsrtc.gov.in");
  const [password, setPassword] = useState("smartapsrtc");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes("@") || password.length < 4) {
      setError("Enter valid admin email and password");
      return;
    }
    loginAdmin();
    addToast("Signed in to Smart APSRTC Operations Command", "success");
    navigate("/admin");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-app p-4">
      <PageTransition className="w-full max-w-md space-y-4">
        <button
          type="button"
          onClick={() => navigate("/welcome")}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[12px] border border-line bg-surface px-3 text-xs font-semibold text-ink hover:bg-primary-soft"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Passenger App
        </button>

        <Card padding="none" className="overflow-hidden">
          <div className="bg-header-navy px-6 py-7 text-center text-white">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-[18px] bg-white/15">
              <ShieldCheck className="h-7 w-7 text-accent-yellow" />
            </div>
            <BrandWordmark size="md" />
            <h1 className="mt-2 text-lg font-extrabold">Admin Command Login</h1>
            <p className="text-xs text-white/75">
              Fleet Intelligence, AI Copilot & Safety Control
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 p-6">
            <Input
              label="Official Email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError("");
              }}
              leftIcon={<Mail className="h-4 w-4" />}
              required
            />
            <Input
              label="Password"
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError("");
              }}
              leftIcon={<Lock className="h-4 w-4" />}
              error={error}
              required
            />
            <Button type="submit" size="lg" fullWidth>
              Sign in to Dashboard
            </Button>
            <p className="text-center text-[11px] text-muted">
              Demo credentials pre-filled for instant access
            </p>
          </form>
        </Card>
      </PageTransition>
    </div>
  );
}
