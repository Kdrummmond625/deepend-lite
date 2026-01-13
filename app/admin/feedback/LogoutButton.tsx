"use client";

export default function LogoutButton() {
  return (
    <button
      onClick={async () => {
        await fetch("/api/admin/logout", { method: "POST" });
        window.location.href = "/admin/unlock";
      }}
      style={{ padding: "10px 14px", cursor: "pointer" }}
    >
      Logout
    </button>
  );
}
