"use client";

import { useState } from "react";

export default function EmailForm({ userId, current }: { userId: string; current: string | null }) {
  const [email, setEmail] = useState(current ?? "");
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, email }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "エラーが発生しました");
        return;
      }
      setDone(true);
    } catch {
      setError("通信に失敗しました");
    } finally {
      setLoading(false);
    }
  }

  if (done) {
    return <p className="notice">登録しました。週次サマリーの配信開始時にお知らせします。</p>;
  }

  return (
    <form onSubmit={submit} className="ncode-form">
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="メールアドレス（任意）"
        aria-label="メールアドレス"
        required
      />
      <button type="submit" disabled={loading}>
        {loading ? "送信中..." : "週次レポートを受け取る"}
      </button>
      {error && <p className="error">{error}</p>}
    </form>
  );
}
