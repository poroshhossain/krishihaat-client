"use client";

/** Last-resort boundary for root layout errors. No raw error details are shown. */
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, minHeight: "100vh", display: "grid", placeItems: "center", background: "#f7f8f2", color: "#17271e", fontFamily: "sans-serif" }}>
        <div style={{ textAlign: "center", padding: 24 }}>
          <h1 style={{ fontSize: 28, marginBottom: 8 }}>KrishiHaat needs a moment</h1>
          <p style={{ color: "#6b776e", marginBottom: 20 }}>Something went wrong. Please try again.</p>
          <button
            onClick={reset}
            style={{ background: "#176b45", color: "white", border: 0, borderRadius: 8, padding: "10px 18px", cursor: "pointer" }}
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
