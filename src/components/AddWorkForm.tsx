"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AddWorkForm({ userId }: { userId: string }) {
  const router = useRouter();
  const [ncode, setNcode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/works", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, ncode }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "エラーが発生しました");
        return;
      }
      setNcode("");
      router.refresh();
    } catch {
      setError("通信に失敗しました");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="ncode-form">
      <input
        type="text"
        value={ncode}
        onChange={(e) => setNcode(e.target.value)}
        placeholder="Nコードを追加（例: N1234AB）"
        aria-label="Nコード"
        required
      />
      <button type="submit" disabled={loading}>
        {loading ? "確認中..." : "作品を追加"}
      </button>
      {error && <p className="error">{error}</p>}
    </form>
  );
}
