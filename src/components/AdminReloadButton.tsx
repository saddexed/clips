"use client";

import { RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { revalidateVideosCache } from "@/app/admin/settings/actions";
import { btn } from "@/components/ui";
import { cn } from "@/lib/utils";

export default function AdminReloadButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  return <button className={cn(btn("ghost", "icon-sm"), "enabled:hover:bg-transparent enabled:hover:text-ink")} title="Refresh data" aria-label="Refresh data" disabled={loading} onClick={async () => { setLoading(true); try { await revalidateVideosCache(); router.refresh(); window.dispatchEvent(new Event("admin-data-refresh")); } finally { setLoading(false); } }}><RefreshCw size={16} className={loading ? "animate-spin" : ""} /></button>;
}
