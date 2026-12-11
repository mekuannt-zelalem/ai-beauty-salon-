import { Suspense } from "react";
import Link from "next/link";
import TryOnStudio from "@/components/TryOnStudio";
import BeautyWorkspace from "@/components/BeautyWorkspace";
import { PageLoader } from "@/components/ui";

export const metadata = { title: "Virtual Try-On · Beauty AR" };

export default function TryOnPage() {
  return <BeautyWorkspace active="Try Makeup"><div className="tryon-page"><Link href="/dashboard" className="workspace-back">← Back to Dashboard</Link><Suspense fallback={<PageLoader />}><TryOnStudio /></Suspense></div></BeautyWorkspace>;
}
