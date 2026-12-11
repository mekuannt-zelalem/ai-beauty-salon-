"use client";

/* eslint-disable @next/next/no-img-element */
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { clsx } from "clsx";
import {
  Camera, CameraOff, Download, Eye, EyeOff, ImageUp, RotateCcw, Save, ScanFace, ShieldCheck, Sparkles, Trash2, X, Share2, Heart, ShoppingCart, Maximize2,
} from "lucide-react";
import { api, errorMessage, uploadImage } from "@/lib/api";
import { getFaceLandmarker, webglAvailable } from "@/lib/ai/faceLandmarker";
import { loadClassifier, type FaceShapeClassifier } from "@/lib/ai/classifier";
import { FaceAnalyzer, ANALYSIS } from "@/lib/ai/analyzer";
import { toPixels, type Point } from "@/lib/ai/features";
import { drawHairColor, drawMakeup } from "@/lib/ar/makeup";
import type { AccessoryRenderer } from "@/lib/ar/accessories";
import { LOOK_PRESETS, matchPreset, pickLook } from "@/lib/ar/lookPresets";
import { storage } from "@/lib/storage";
import { addToCart } from "@/lib/cart";
import {
  CATEGORIES, CATEGORY_LABELS, SKIN_TONE_LABELS, SKIN_TONE_SWATCH, SKIN_TYPE_LABELS, UNDERTONE_LABELS,
  type AppliedItem, type AppliedLook, type Category,
  type Collection, type FaceAnalysisResult, type Look, type Product,
} from "@/lib/types";
import { useAuth } from "./AuthProvider";
import { Alert, Modal, Spinner, Swatch, titleCase } from "./ui";

type Status = "idle" | "loading" | "running" | "denied" | "error";
type Source = "camera" | "photo";

const ANALYSIS_WIDTH = 320;

const HAIR_COLORS = [
  { name: "Natural black", hex: "#1A1414" },
  { name: "Dark brown", hex: "#3B2A20" },
  { name: "Chestnut", hex: "#6B4226" },
  { name: "Auburn", hex: "#8B3A1E" },
  { name: "Copper", hex: "#B5622F" },
  { name: "Golden blonde", hex: "#D9A441" },
  { name: "Platinum", hex: "#E8DCC8" },
  { name: "Silver grey", hex: "#9AA0A6" },
  { name: "Burgundy", hex: "#6E1423" },
  { name: "Blue black", hex: "#1F2A44" },
];

const DEMO_PRODUCTS: Product[] = [
  { id: -1, name: "Soft Rose Lipstick", category: "lipstick", brand: "BeautyAR", shade_name: "Rose Glow", shade_hex: "#e85e67", style: "natural", image_url: "/landing-assets/beauty-smile.png", price: 24, description: "A soft rose finish", is_active: true },
  { id: -2, name: "Ruby Red Lipstick", category: "lipstick", brand: "BeautyAR", shade_name: "Ruby", shade_hex: "#c62742", style: "bold", image_url: "/landing-assets/beauty-portrait.png", price: 24, description: "A confident red", is_active: true },
  { id: -3, name: "Nude Peach Lipstick", category: "lipstick", brand: "BeautyAR", shade_name: "Peach Nude", shade_hex: "#d98d7b", style: "soft", image_url: "/landing-assets/landing-hero.png", price: 24, description: "A warm nude", is_active: true },
  { id: -4, name: "Warm Blush", category: "blush", brand: "BeautyAR", shade_name: "Peach", shade_hex: "#f18a80", style: "natural", image_url: "/landing-assets/beauty-smile.png", price: 22, description: "A natural flush", is_active: true },
  { id: -5, name: "Berry Blush", category: "blush", brand: "BeautyAR", shade_name: "Berry", shade_hex: "#c95b71", style: "glam", image_url: "/landing-assets/beauty-portrait.png", price: 22, description: "A rosy berry", is_active: true },
  { id: -6, name: "Bronze Eyeshadow", category: "eyeshadow", brand: "BeautyAR", shade_name: "Bronze", shade_hex: "#a9694c", style: "soft", image_url: "/landing-assets/landing-explore.png", price: 28, description: "Warm bronze shimmer", is_active: true },
  { id: -7, name: "Champagne Glow", category: "highlighter", brand: "BeautyAR", shade_name: "Champagne", shade_hex: "#e9b56d", style: "natural", image_url: "/landing-assets/beauty-products.png", price: 28, description: "A soft luminous glow", is_active: true },
  { id: -8, name: "Natural Lash Mascara", category: "mascara", brand: "BeautyAR", shade_name: "Black", shade_hex: "#2b1b18", style: "natural", image_url: "/landing-assets/beauty-products.png", price: 18, description: "Lengthening definition", is_active: true },
  { id: -9, name: "Dewy Foundation", category: "foundation", brand: "BeautyAR", shade_name: "Warm Sand", shade_hex: "#b87955", style: "dewy", image_url: "/landing-assets/beauty-portrait.png", price: 32, description: "A dewy complexion", is_active: true },
  { id: -10, name: "Pink Gloss", category: "lipgloss", brand: "BeautyAR", shade_name: "Pink Shine", shade_hex: "#ef8d9a", style: "shimmer", image_url: "/landing-assets/beauty-smile.png", price: 20, description: "High shine gloss", is_active: true },
];

function itemFromProduct(p: Product, intensity = 0.7): AppliedItem {
  return {
    productId: p.id, category: p.category, shadeHex: p.shade_hex, intensity, style: p.style, name: p.name, shadeName: p.shade_name,
  };
}

export default function TryOnStudio() {
  const { user } = useAuth();
  const router = useRouter();
  const params = useSearchParams();

  const stageRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const photoCanvasRef = useRef<HTMLCanvasElement>(null);
  const makeupCanvasRef = useRef<HTMLCanvasElement>(null);
  const threeCanvasRef = useRef<HTMLCanvasElement>(null);
  const sampleCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const accessoryRef = useRef<AccessoryRenderer | null>(null);
  const landmarkerRef = useRef<Awaited<ReturnType<typeof getFaceLandmarker>> | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number>(0);
  const lastPtsRef = useRef<{ pts: Point[]; matrix?: ArrayLike<number> } | null>(null);
  const appliedRef = useRef<AppliedLook>({});
  const qualityRef = useRef<"high" | "low">("high");
  const analyzerRef = useRef<FaceAnalyzer | null>(null);
  const sizeRef = useRef({ w: 640, h: 480 });
  const sourceRef = useRef<Source>("camera");

  const [products, setProducts] = useState<Product[]>([]);
  const [catalogPreview, setCatalogPreview] = useState(false);
  const [showAllColors, setShowAllColors] = useState(false);
  const [selectedPreset, setSelectedPreset] = useState("natural");
  const [category, setCategory] = useState<Category>("lipstick");
  const [applied, setApplied] = useState<AppliedLook>({});
  const [status, setStatus] = useState<Status>("idle");
  const [source, setSource] = useState<Source>("camera");
  const [message, setMessage] = useState<string | null>(null);
  const [faceFound, setFaceFound] = useState(false);
  const [fps, setFps] = useState(0);
  const [quality, setQuality] = useState<"high" | "low">("high");
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [analysisHint, setAnalysisHint] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<FaceAnalysisResult | null>(null);
  const [snapshot, setSnapshot] = useState<string | null>(null);
  const [compare, setCompare] = useState<{ before: string; after: string } | null>(null);
  const [saveOpen, setSaveOpen] = useState(false);
  const [aspect, setAspect] = useState(4 / 3);
  const [magicText, setMagicText] = useState("");
  const [magicMsg, setMagicMsg] = useState<string | null>(null);
  const [hair, setHair] = useState<{ hex: string; name: string; intensity: number } | null>(null);
  const hairRef = useRef(hair);
  const [peekBare, setPeekBare] = useState(false);
  const peekBareRef = useRef(false);
  const classifierRef = useRef<FaceShapeClassifier | null>(null);

  useEffect(() => { appliedRef.current = applied; }, [applied]);
  useEffect(() => { sourceRef.current = source; }, [source]);
  useEffect(() => { hairRef.current = hair; }, [hair]);
  useEffect(() => { peekBareRef.current = peekBare; }, [peekBare]);

  // ---------- catalog & initial look ----------
  useEffect(() => {
    api<{ products: Product[] }>("/products").then((r) => { setCatalogPreview(!r.products.length); setProducts(r.products.length ? r.products : DEMO_PRODUCTS); }).catch((e) => { setCatalogPreview(true); setProducts(DEMO_PRODUCTS); setMessage(`Using the preview catalog while the product service is unavailable (${errorMessage(e)}).`); });
    setAnalysis(storage.getAnalysis());
  }, []);

  useEffect(() => {
    const catParam = params.get("category") as Category | null;
    if (catParam && CATEGORIES.includes(catParam)) {
      setCategory(catParam);
    }
  }, [params]);

  useEffect(() => {
    if (!products.length) return;
    const byId = new Map(products.map((p) => [p.id, p]));
    const pending = storage.getPendingLook();
    if (pending) {
      setApplied(pending);
      storage.clearPendingLook();
      return;
    }
    const ids = params.get("products");
    if (ids) {
      const look: AppliedLook = {};
      ids.split(",").map(Number).forEach((id) => {
        const p = byId.get(id);
        if (p) look[p.category] = itemFromProduct(p);
      });
      setApplied(look);
      const first = Object.keys(look)[0] as Category | undefined;
      if (first) setCategory(first);
    }
    const lookId = params.get("look");
    const shared = params.get("shared");
    if (lookId || shared) {
      api<{ look: Look }>(shared ? `/looks/shared/${shared}` : `/looks/${lookId}`)
        .then(({ look }) => {
          const next: AppliedLook = {};
          look.items.forEach((it) => {
            next[it.category] = {
              productId: it.productId, category: it.category, shadeHex: it.shadeHex, intensity: Number(it.intensity),
              style: it.style, name: it.name, shadeName: it.shadeName,
            };
          });
          setApplied(next);
        })
        .catch((e) => setMessage(errorMessage(e)));
    }
  }, [products, params]);

  // ---------- rendering ----------
  const renderOverlays = useCallback((pts: Point[] | null, matrix?: ArrayLike<number>) => {
    const canvas = makeupCanvasRef.current;
    const ctx = canvas?.getContext("2d");
    const hideOverlays = peekBareRef.current;
    if (ctx && canvas) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (pts && !hideOverlays) {
        drawMakeup(ctx, pts, appliedRef.current, { quality: qualityRef.current });
        if (hairRef.current) drawHairColor(ctx, pts, hairRef.current.hex, hairRef.current.intensity);
      }
    }
    const acc = accessoryRef.current;
    if (acc) {
      acc.setItems(hideOverlays ? undefined : appliedRef.current.glasses, hideOverlays ? undefined : appliedRef.current.earrings);
      acc.render(hideOverlays ? null : pts, matrix);
    }
  }, []);

  const resize = useCallback((w: number, h: number) => {
    sizeRef.current = { w, h };
    setAspect(w / h);
    [makeupCanvasRef.current, photoCanvasRef.current].forEach((c) => {
      if (c) { c.width = w; c.height = h; }
    });
    accessoryRef.current?.setSize(w, h, qualityRef.current === "high" ? Math.min(window.devicePixelRatio, 2) : 1);
  }, []);

  const ensureAccessories = useCallback(async () => {
    if (accessoryRef.current || !threeCanvasRef.current) return;
    if (!webglAvailable()) {
      setMessage("WebGL is not available, so glasses and earrings cannot be shown. Makeup try-on and recommendations still work.");
      return;
    }
    const { AccessoryRenderer: AR } = await import("@/lib/ar/accessories");
    accessoryRef.current = new AR(threeCanvasRef.current);
  }, []);

  const processAnalysis = useCallback((pts: Point[], matrix: ArrayLike<number> | undefined, base: CanvasImageSource) => {
    const analyzer = analyzerRef.current;
    if (!analyzer) return;
    const { w, h } = sizeRef.current;
    const scale = ANALYSIS_WIDTH / w;
    if (!sampleCanvasRef.current) sampleCanvasRef.current = document.createElement("canvas");
    const sc = sampleCanvasRef.current;
    sc.width = ANALYSIS_WIDTH;
    sc.height = Math.round(h * scale);
    const sctx = sc.getContext("2d", { willReadFrequently: true });
    if (!sctx) return;
    sctx.drawImage(base, 0, 0, sc.width, sc.height);
    analyzer.addFrame(pts.map((p) => ({ x: p.x * scale, y: p.y * scale, z: (p.z ?? 0) * scale })), matrix, sctx);
    setAnalysisProgress(analyzer.progress);
    setAnalysisHint(analyzer.lastReject === "pose" ? "Look straight at the camera" : analyzer.lastReject === "lighting" ? "Find better lighting" : null);
  }, []);

  const finishAnalysis = useCallback((minValid?: number) => {
    const analyzer = analyzerRef.current;
    if (!analyzer) return;
    analyzerRef.current = null;
    setAnalyzing(false);
    const res = analyzer.result(minValid);
    if ("error" in res) {
      setMessage(res.error);
      return;
    }
    setAnalysis(res);
    storage.setAnalysis(res);
  }, []);

  const loop = useCallback(() => {
    const video = videoRef.current;
    const lm = landmarkerRef.current;
    let last = performance.now();
    let frames = 0;
    let lowSince = 0;
    let lastFaceState = false;
    const tick = () => {
      rafRef.current = requestAnimationFrame(tick);
      if (!video || !lm || video.readyState < 2) return;
      const now = performance.now();
      const res = lm.detectForVideo(video, now);
      const raw = res.faceLandmarks?.[0];
      const { w, h } = sizeRef.current;
      const pts = raw ? toPixels(raw, w, h) : null;
      const matrix = res.facialTransformationMatrixes?.[0]?.data;
      lastPtsRef.current = pts ? { pts, matrix } : null;
      renderOverlays(pts, matrix);
      if (!!pts !== lastFaceState) { lastFaceState = !!pts; setFaceFound(!!pts); }
      if (pts && analyzerRef.current) {
        processAnalysis(pts, matrix, video);
        if (analyzerRef.current.done) finishAnalysis();
      } else if (analyzerRef.current?.done) {
        finishAnalysis();
      }
      frames += 1;
      if (now - last >= 1000) {
        const f = (frames * 1000) / (now - last);
        setFps(Math.round(f));
        // Adaptive quality: drop blur and pixel ratio if below the 20 FPS target for 2 s (NFR-01).
        if (f < 20 && qualityRef.current === "high") {
          lowSince = lowSince || now;
          if (now - lowSince > 2000) {
            qualityRef.current = "low";
            setQuality("low");
            accessoryRef.current?.setSize(w, h, 1);
          }
        } else lowSince = 0;
        frames = 0;
        last = now;
      }
    };
    tick();
  }, [renderOverlays, processAnalysis, finishAnalysis]);

  const stopCamera = useCallback(() => {
    cancelAnimationFrame(rafRef.current);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }, []);

  useEffect(() => () => {
    stopCamera();
    accessoryRef.current?.dispose();
  }, [stopCamera]);

  const loadModels = useCallback(async () => {
    const [lm] = await Promise.all([
      getFaceLandmarker(),
      loadClassifier().then((c) => { classifierRef.current = c; }).catch(() => undefined),
    ]);
    landmarkerRef.current = lm;
    await ensureAccessories();
    return lm;
  }, [ensureAccessories]);

  const startCamera = useCallback(async () => {
    setMessage(null);
    setStatus("loading");
    setSource("camera");
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw Object.assign(new Error("no-camera"), { name: "NotFoundError" });
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
      streamRef.current = stream;
      const lm = await loadModels();
      await lm.setOptions({ runningMode: "VIDEO" });
      const video = videoRef.current!;
      video.srcObject = stream;
      await video.play();
      resize(video.videoWidth || 640, video.videoHeight || 480);
      setStatus("running");
      loop();
    } catch (e) {
      stopCamera();
      const name = (e as Error).name;
      if (name === "NotAllowedError" || name === "NotFoundError" || name === "OverconstrainedError") {
        setStatus("denied");
        setMessage(name === "NotAllowedError"
          ? "Camera permission was denied. You can upload a photo instead – it is processed only on your device."
          : "No camera was found. You can upload a photo instead – it is processed only on your device.");
      } else {
        setStatus("error");
        setMessage(`The AR engine could not start (${errorMessage(e)}). You can still choose your face shape and skin tone manually to get recommendations.`);
      }
    }
  }, [loadModels, loop, resize, stopCamera]);

  const requestStart = () => {
    if (storage.privacyAccepted()) startCamera();
    else setShowPrivacy(true);
  };

  const onPhoto = async (file: File) => {
    stopCamera();
    setMessage(null);
    setStatus("loading");
    setSource("photo");
    try {
      const lm = await loadModels();
      const img = new Image();
      img.src = URL.createObjectURL(file);
      await img.decode();
      const maxW = 1280;
      const scale = Math.min(1, maxW / img.naturalWidth);
      const w = Math.round(img.naturalWidth * scale);
      const h = Math.round(img.naturalHeight * scale);
      resize(w, h);
      const pc = photoCanvasRef.current!;
      pc.getContext("2d")!.drawImage(img, 0, 0, w, h);
      URL.revokeObjectURL(img.src);
      await lm.setOptions({ runningMode: "IMAGE" });
      const res = lm.detect(pc);
      const raw = res.faceLandmarks?.[0];
      const pts = raw ? toPixels(raw, w, h) : null;
      lastPtsRef.current = pts ? { pts, matrix: res.facialTransformationMatrixes?.[0]?.data } : null;
      setFaceFound(!!pts);
      setStatus("running");
      if (!pts) setMessage("No face was found in this photo. Try a clear, front-facing photo with good lighting.");
      renderOverlays(pts, lastPtsRef.current?.matrix);
    } catch (e) {
      setStatus("error");
      setMessage(`The photo could not be processed (${errorMessage(e)}).`);
    }
  };

  const activateReferencePreview = useCallback(async () => {
    if (status !== "idle") return;
    try {
      const response = await fetch("/landing-assets/beauty-portrait.png");
      const blob = await response.blob();
      await onPhoto(new File([blob], "beauty-reference.png", { type: blob.type || "image/png" }));
    } catch {
      setMessage("The reference preview could not be loaded. Upload a photo or start your camera instead.");
    }
  }, [onPhoto, status]);

  // Re-render static photo when the applied look, hair, or bare-face compare changes.
  useEffect(() => {
    if (source === "photo" && status === "running") {
      renderOverlays(lastPtsRef.current?.pts ?? null, lastPtsRef.current?.matrix);
    }
  }, [applied, hair, peekBare, source, status, renderOverlays]);

  // ---------- actions ----------
  const startAnalysis = async () => {
    setMessage(null);
    if (!classifierRef.current) {
      try { classifierRef.current = await loadClassifier(); } catch {
        setMessage("The face-shape model could not be loaded. Choose your face shape manually on the analysis page.");
        return;
      }
    }
    if (!lastPtsRef.current) {
      setMessage("No face detected. Make sure your whole face is visible and well lit.");
      return;
    }
    analyzerRef.current = new FaceAnalyzer(classifierRef.current);
    setAnalysisProgress(0);
    setAnalysisHint(null);
    setAnalyzing(true);
    if (sourceRef.current === "photo") {
      processAnalysis(lastPtsRef.current.pts, lastPtsRef.current.matrix, photoCanvasRef.current!);
      finishAnalysis(1);
    }
  };

  const select = (p: Product) => {
    setApplied((prev) => {
      const cur = prev[p.category];
      if (cur?.productId === p.id) {
        const next = { ...prev };
        delete next[p.category];
        return next;
      }
      return { ...prev, [p.category]: itemFromProduct(p, cur?.intensity ?? (p.category === "glasses" || p.category === "earrings" ? 1 : 0.7)) };
    });
    void activateReferencePreview();
  };

  const setIntensity = (v: number) => setApplied((prev) => (prev[category] ? { ...prev, [category]: { ...prev[category]!, intensity: v } } : prev));

  const applyPreset = (presetId: string) => {
    const preset = LOOK_PRESETS.find((p) => p.id === presetId);
    if (!preset || !products.length) return;
    const look = pickLook(preset, products, { skinType: analysis?.skinType, undertone: analysis?.undertone });
    if (!Object.keys(look).length) { setMagicMsg("No matching products in the catalog yet."); return; }
    setApplied(look);
    setSelectedPreset(presetId);
    setCategory(Object.keys(look)[0] as Category);
    void activateReferencePreview();
    setMagicMsg(null);
  };

  const applyMagicText = () => {
    const preset = matchPreset(magicText);
    if (!preset) { setMagicMsg("Try words like “date night”, “bold glam”, “office”, “beach glow” or “bridal”."); return; }
    applyPreset(preset.id);
    setMagicMsg(`Applied “${preset.name}” – tweak any shade below.`);
  };

  const shareLook = async () => {
    const shareData = { title: "My BeautyAR look", text: "Try my BeautyAR look", url: window.location.href };
    try {
      if (navigator.share) await navigator.share(shareData);
      else { await navigator.clipboard?.writeText(window.location.href); setMessage("Look link copied to your clipboard."); }
    } catch (e) {
      if ((e as Error).name !== "AbortError") setMessage("Sharing is not available in this browser. You can download the captured look instead.");
    }
  };

  const addAppliedToCart = () => {
    const realItems = appliedItems.filter((item) => item.productId > 0);
    realItems.forEach((item) => addToCart(item.productId));
    setMessage(realItems.length ? `${realItems.length} product${realItems.length === 1 ? "" : "s"} added to your cart.` : "Capture and save this look after the product catalog is connected.");
  };

  const composite = (withMakeup: boolean) => {
    const { w, h } = sizeRef.current;
    const out = document.createElement("canvas");
    out.width = w;
    out.height = h;
    const ctx = out.getContext("2d")!;
    if (source === "camera") { ctx.translate(w, 0); ctx.scale(-1, 1); }
    const base = source === "camera" ? videoRef.current : photoCanvasRef.current;
    if (base) ctx.drawImage(base, 0, 0, w, h);
    if (withMakeup && makeupCanvasRef.current) ctx.drawImage(makeupCanvasRef.current, 0, 0, w, h);
    if (withMakeup && threeCanvasRef.current && accessoryRef.current) ctx.drawImage(threeCanvasRef.current, 0, 0, w, h);
    return out.toDataURL("image/jpeg", 0.9);
  };

  const capture = () => {
    const after = composite(true);
    setSnapshot(after);
    setCompare({ before: composite(false), after });
  };

  const appliedItems = Object.values(applied).filter(Boolean) as AppliedItem[];
  const catProducts = products.filter((p) => p.category === category);
  const current = applied[category];
  const popularLooks = [
    { name: "Natural Glow", preset: "natural", image: "/landing-assets/beauty-portrait.png" },
    { name: "Soft Glam", preset: "date-night", image: "/landing-assets/beauty-smile.png" },
    { name: "Classic Beauty", preset: "office", image: "/landing-assets/landing-hero.png" },
    { name: "Bold Glam", preset: "bold", image: "/landing-assets/beauty-portrait.png" },
    { name: "Pink Dream", preset: "bridal", image: "/landing-assets/beauty-smile.png" },
    { name: "Evening Elegance", preset: "date-night", image: "/landing-assets/landing-explore.png" },
  ];

  return (
    <div className="tryon-workspace-grid">
      <div className="tryon-intro">
        <Sparkles className="h-9 w-9 text-amber-500" />
        <h2>Virtual Makeup Try-On</h2>
        <p>See how you look with different makeup styles in real-time using AI.</p>
        <div className="tryon-feature-cards"><span><Camera />Real-Time<br />AR Try-On</span><span><Sparkles />HD Quality<br />Preview</span><span><Share2 />Save & Share<br />Your Look</span></div>
      </div>
      {/* Stage */}
      <div className="tryon-stage-column">
        <div
          ref={stageRef}
          className="relative mx-auto w-full overflow-hidden rounded-2xl bg-mesh-dark shadow-lg"
          style={{ aspectRatio: String(aspect), width: `min(100%, calc(72vh * ${aspect}))` }}
        >
          <div className="absolute inset-0" style={{ transform: source === "camera" ? "scaleX(-1)" : undefined }}>
            {status !== "running" && <img src="/landing-assets/beauty-portrait.png" alt="Beauty preview" className="tryon-reference-preview" />}
            <video ref={videoRef} playsInline muted className={clsx("absolute inset-0 h-full w-full object-cover", source !== "camera" && "hidden")} />
            <canvas ref={photoCanvasRef} className={clsx("absolute inset-0 h-full w-full object-cover", source !== "photo" && "hidden")} />
            <canvas ref={makeupCanvasRef} className="pointer-events-none absolute inset-0 h-full w-full object-cover" />
            <canvas ref={threeCanvasRef} className="pointer-events-none absolute inset-0 h-full w-full object-cover" />
          </div>

          {status !== "running" && (
            <div className="tryon-idle-overlay absolute inset-0 flex flex-col items-center justify-center gap-5 p-6 text-center text-white">
              {status === "loading" ? (
                <><Spinner className="h-9 w-9 text-gold-300" /><p className="text-sm text-gold-100">Loading the AR engine… (models run on your device)</p></>
              ) : (
                <>
                  <div className="flex h-20 w-20 items-center justify-center rounded-full border border-gold-300/30 bg-white/10 shadow-glow backdrop-blur-md">
                    <ScanFace className="h-10 w-10 text-gold-200" />
                  </div>
                  <div className="space-y-2">
                    <h2 className="font-display text-2xl font-semibold text-gold-50">Your Digital Beauty Mirror</h2>
                    <p className="max-w-sm text-sm text-stone-200/90">See foundation, lipstick, gloss, blush, eyeshadow, mascara, highlighter, brows, glasses and earrings on your own face in real time.</p>
                  </div>
                  <div className="flex flex-wrap justify-center gap-3">
                    <button type="button" className="btn-primary" onClick={requestStart}><Camera className="h-4 w-4" /> Start camera</button>
                    <label className="btn-secondary cursor-pointer">
                      <ImageUp className="h-4 w-4" /> Upload photo
                      <input type="file" accept="image/*" className="sr-only" onChange={(e) => e.target.files?.[0] && onPhoto(e.target.files[0])} />
                    </label>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs text-gold-100/90 backdrop-blur-sm">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" /> Private by design · 100% on-device
                  </span>
                </>
              )}
            </div>
          )}

          {status === "idle" && (
            <>
              <div className="tryon-idle-top"><span><i /> Live</span><button type="button" aria-label="Fullscreen preview" onClick={() => stageRef.current?.requestFullscreen?.()}><Maximize2 /></button></div>
              <div className="tryon-face-corners" aria-hidden="true" />
              <div className="tryon-idle-actions"><button type="button" aria-label="Start live camera" onClick={requestStart}><Camera /></button><label aria-label="Upload a photo"><ImageUp /><input type="file" accept="image/*" className="sr-only" onChange={(e) => e.target.files?.[0] && onPhoto(e.target.files[0])} /></label></div>
            </>
          )}

          {status === "running" && (
            <>
              <div className="absolute left-3 top-3 flex flex-wrap gap-2 text-xs">
                <span className="chip bg-black/55 text-white backdrop-blur-md">{source === "camera" ? `${fps} FPS` : "Photo"}</span>
                {quality === "low" && <span className="chip bg-amber-500/90 text-white backdrop-blur-md">Reduced quality</span>}
                <span className="chip bg-emerald-600/85 text-white backdrop-blur-md"><ShieldCheck className="mr-1 h-3 w-3" /> On-device</span>
                {peekBare && <span className="chip bg-stone-900/80 text-gold-200 backdrop-blur-md">Original (bare face)</span>}
              </div>
              {!faceFound && source === "camera" && (
                <div className="absolute inset-x-0 bottom-20 mx-auto w-fit rounded-full bg-black/65 px-4 py-2 text-sm text-white backdrop-blur-md animate-pulse">
                  No face detected – face the camera in good, even light
                </div>
              )}
              {analyzing && (
                <div className="absolute inset-x-6 bottom-20 rounded-xl bg-black/70 p-3.5 text-white backdrop-blur-md">
                  <p className="mb-2 text-sm">{analysisHint || "Analyzing… hold still and look at the camera"}</p>
                  <div className="h-2 overflow-hidden rounded-full bg-white/20">
                    <div className="h-full bg-gradient-to-r from-gold-400 to-rose-400 transition-all duration-300" style={{ width: `${Math.round(analysisProgress * 100)}%` }} />
                  </div>
                </div>
              )}
              <div className="absolute inset-x-0 bottom-3 flex justify-center px-3">
                <div className="flex flex-wrap items-center justify-center gap-2 rounded-full border border-white/15 bg-black/45 px-3 py-2 shadow-xl backdrop-blur-md">
                  <button type="button" className="btn-secondary bg-white/95 py-2 px-4 text-xs" onClick={capture}><Camera className="h-4 w-4" /> Capture</button>
                  <button type="button" className="btn-primary py-2 px-4 text-xs" onClick={startAnalysis} disabled={analyzing}><ScanFace className="h-4 w-4" /> Analyze my face</button>
                  {(appliedItems.length > 0 || hair) && (
                    <button
                      type="button"
                      className={clsx("btn py-2 px-3.5 text-xs", peekBare ? "bg-gold-400 text-rose-950 font-semibold" : "bg-white/20 text-white hover:bg-white/30")}
                      onClick={() => setPeekBare((v) => !v)}
                      aria-pressed={peekBare}
                      title="Toggle between bare face and AR look"
                    >
                      {peekBare ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                      <span className="hidden sm:inline">{peekBare ? "Show look" : "Compare"}</span>
                    </button>
                  )}
                  {source === "camera" ? (
                    <button type="button" className="btn bg-white/20 p-2 text-white hover:bg-white/30" onClick={() => { stopCamera(); setStatus("idle"); }} aria-label="Stop camera"><CameraOff className="h-4 w-4" /></button>
                  ) : (
                    <button type="button" className="btn bg-white/20 p-2 text-white hover:bg-white/30" onClick={() => setStatus("idle")} aria-label="Choose another source"><RotateCcw className="h-4 w-4" /></button>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
        <div className="mt-3 space-y-2">
          {message && <Alert kind={status === "error" || status === "denied" ? "warning" : "info"}>{message}</Alert>}
          {(status === "error" || status === "denied") && (
            <div className="flex flex-wrap gap-2">
              <label className="btn-secondary cursor-pointer">
                <ImageUp className="h-4 w-4" /> Upload a photo
                <input type="file" accept="image/*" className="sr-only" onChange={(e) => e.target.files?.[0] && onPhoto(e.target.files[0])} />
              </label>
              <Link href="/analysis?manual=1" className="btn-secondary">Choose face shape & skin tone manually</Link>
            </div>
          )}
        </div>

        <section className="popular-styles" aria-label="Popular makeup styles">
          <div className="popular-styles-heading"><h3><Sparkles /> Popular Makeup Styles</h3><button type="button" onClick={() => router.push("/looks")}>View All <span>→</span></button></div>
          <div className="popular-style-grid">
            {popularLooks.map((look) => (
              <button type="button" key={look.name} className={clsx("popular-style-card", selectedPreset === look.preset && "selected")} onClick={() => applyPreset(look.preset)}>
                <span className="popular-style-check">✓</span><img src={look.image} alt="" />
                <span>{look.name}</span>
              </button>
            ))}
          </div>
        </section>

        {analysis && (
          <AnalysisCard
            analysis={analysis}
            onConfirm={(shape) => {
              const next = { ...analysis, faceShape: shape, needsConfirmation: false, isManual: true };
              setAnalysis(next);
              storage.setAnalysis(next);
            }}
          />
        )}
      </div>

      {/* Controls */}
      <aside className="card flex flex-col gap-4 p-4">
        <div className="reference-controls">
          <div className="reference-top-tabs">
            {[
              ["Makeup", "lipstick"], ["Lipstick", "lipstick"], ["Eyes", "eyeshadow"], ["Blush", "blush"], ["Looks", "lipstick"],
            ].map(([label, target], index) => <button key={label} type="button" className={index === 0 || (index === 1 && category === "lipstick") || (index === 2 && category === "eyeshadow") || (index === 3 && category === "blush") ? "active" : ""} onClick={() => label === "Looks" ? router.push("/looks") : setCategory(target as Category)}><span>{index === 0 ? "◈" : index === 1 ? "⌁" : index === 2 ? "◉" : index === 3 ? "◌" : "✦"}</span>{label}</button>)}
          </div>
          <div className="reference-control-body">
            <div className="reference-tool-list">
              {[["Lipstick", "lipstick"], ["Eyeshadow", "eyeshadow"], ["Eyeliner", "eyebrow"], ["Mascara", "mascara"], ["Blush", "blush"], ["Foundation", "foundation"], ["Contour", "foundation"], ["Highlighter", "highlighter"]].map(([label, target], index) => <button key={label} type="button" className={category === target || (index === 0 && category === "lipgloss") ? "active" : ""} onClick={() => setCategory(target as Category)}><span>{["◓", "◉", "⌁", "▥", "◌", "▣", "◷", "✧"][index]}</span>{label}</button>)}
            </div>
            <div className="reference-products">
              <div className="reference-product-grid">
                {catProducts.slice(0, 3).map((p) => <button type="button" key={p.id} className={clsx("reference-product", `reference-product-${p.category}`, current?.productId === p.id && "selected")} onClick={() => select(p)}>{p.image_url ? <img src={p.image_url} alt="" /> : <span className="reference-product-art" style={{ background: `linear-gradient(135deg, ${p.shade_hex}, #f8d4bd)` }}><span>Beauty</span></span>}<small>{p.shade_name || p.name}</small></button>)}
                {catProducts.length === 0 && <p className="reference-empty">Loading shades…</p>}
              </div>
              <div className="reference-swatches">{catProducts.slice(0, showAllColors ? catProducts.length : 14).map((p) => <button type="button" key={p.id} aria-label={p.shade_name || p.name} className={clsx(current?.productId === p.id && "selected")} style={{ background: p.shade_hex }} onClick={() => select(p)} />)}</div>
              <button type="button" className="more-colors" onClick={() => setShowAllColors((value) => !value)}>{showAllColors ? "Fewer Colors⌃" : "More Colors⌄"}</button>
              {current && !["glasses", "earrings"].includes(category) && <label className="reference-intensity">Makeup Intensity <span>{Math.round(current.intensity * 100)}%</span><input type="range" min={0.1} max={1} step={0.05} value={current.intensity} onChange={(e) => setIntensity(Number(e.target.value))} /></label>}
              <p className="reference-label">Style Preset</p>
              <div className="reference-presets">{[["Natural", "natural", "/landing-assets/beauty-smile.png"], ["Glam", "date-night", "/landing-assets/beauty-portrait.png"], ["Soft", "office", "/landing-assets/landing-hero.png"], ["Bold", "bold", "/landing-assets/landing-explore.png"]].map(([label, preset, image]) => <button type="button" key={label} onClick={() => applyPreset(preset)}><img src={image} alt="" /><span>{label}</span></button>)}</div>
            </div>
          </div>
          <button type="button" className="reference-save" disabled={!appliedItems.length} onClick={() => { if (!user) { storage.setPendingLook(applied); router.push(`/login?next=${encodeURIComponent("/try-on")}`); } else setSaveOpen(true); }}><Sparkles /> Save My Look</button>
          <button type="button" className="reference-share" onClick={shareLook}><Share2 /> Share Look</button>
          <button type="button" className="reference-love" onClick={addAppliedToCart}><Heart /> <span><strong>Love this look?</strong><small>Add the products to your cart!</small></span><ShoppingCart /></button>
        </div>
        <div className="tryon-legacy-magic border-b border-stone-100 pb-4">
          <p className="mb-1 flex items-center gap-1.5 text-sm font-medium"><Sparkles className="h-4 w-4 text-rose-600" /> Magic looks</p>
          <p className="mb-2 text-xs text-stone-500">Describe the occasion or pick a mood – we assemble a full look for you.</p>
          <div className="flex gap-2">
            <input
              className="input flex-1 py-1.5 text-sm"
              placeholder="e.g. date night, office, beach…"
              value={magicText}
              onChange={(e) => setMagicText(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && applyMagicText()}
              aria-label="Describe the look you want"
            />
            <button type="button" className="btn-secondary px-3 py-1.5 text-xs transition-transform hover:scale-105" onClick={applyMagicText}>Go</button>
          </div>
          {magicMsg && <p className="mt-1.5 text-xs text-stone-500 transition-opacity">{magicMsg}</p>}
          <div className="mt-2 flex flex-wrap gap-1.5">
            {LOOK_PRESETS.map((p) => (
              <button key={p.id} type="button" onClick={() => applyPreset(p.id)} title={p.description} className="chip bg-rose-50 text-rose-700 transition-all hover:bg-rose-100 hover:scale-105 hover:shadow-sm">
                {p.name}
              </button>
            ))}
          </div>
        </div>

        <div className="tryon-legacy-categories">
          <p className="mb-2 text-sm font-medium">Categories</p>
          <div className="flex gap-1 overflow-x-auto pb-2" role="tablist" aria-label="Product categories">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                role="tab"
                aria-selected={category === c}
                onClick={() => setCategory(c)}
                className={clsx(
                  "relative shrink-0 rounded-full px-3 py-1.5 text-sm transition-all",
                  category === c
                    ? "bg-rose-600 text-white shadow-md scale-105"
                    : "bg-stone-100 text-stone-700 hover:bg-stone-200 hover:scale-105"
                )}
              >
                {CATEGORY_LABELS[c]}
                {applied[c] && <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500 animate-pulse" />}
              </button>
            ))}
          </div>
        </div>

        <div className="tryon-legacy-shades">
          <p className="mb-2 text-sm font-medium">Shades & styles</p>
          {catProducts.length === 0 ? (
            <p className="text-sm text-stone-500">Loading catalog…</p>
          ) : (
            <div className="grid max-h-64 grid-cols-1 gap-1.5 overflow-y-auto pr-1">
              {catProducts.map((p) => (
                <button
                  type="button"
                  key={p.id}
                  onClick={() => select(p)}
                  className={clsx(
                    "flex items-center gap-3 rounded-xl border px-2.5 py-2 text-left text-sm transition-all",
                    current?.productId === p.id
                      ? "border-rose-500 bg-rose-50 shadow-sm scale-[1.02]"
                      : "border-stone-200 hover:bg-stone-50 hover:scale-[1.01] hover:shadow-sm"
                  )}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {p.image_url ? <img src={p.image_url} alt="" className="h-10 w-10 shrink-0 rounded-lg object-cover transition-transform hover:scale-110" /> : <Swatch hex={p.shade_hex} size={24} />}
                  <span className="flex-1">
                    <span className="block font-medium">{p.shade_name || p.name}</span>
                    <span className="block text-xs text-stone-500">{p.name}{p.style ? ` · ${titleCase(p.style)}` : ""}{p.brand ? ` · ${p.brand}` : ""}</span>
                  </span>
                  {current?.productId === p.id && <span className="text-rose-600 text-xs font-semibold">✓</span>}
                </button>
              ))}
            </div>
          )}
        </div>

        {current && !["glasses", "earrings"].includes(category) && (
          <div className="rounded-lg bg-stone-50 p-3">
            <label htmlFor="intensity" className="mb-1 flex justify-between text-sm font-medium">
              <span>Intensity</span><span className="text-stone-500">{Math.round(current.intensity * 100)}%</span>
            </label>
            <input id="intensity" type="range" min={0.1} max={1} step={0.05} value={current.intensity} onChange={(e) => setIntensity(Number(e.target.value))} className="w-full accent-rose-600 cursor-pointer" />
            <div className="mt-1 flex justify-between text-xs text-stone-400">
              <span>Subtle</span>
              <span>Bold</span>
            </div>
          </div>
        )}

        <div className="tryon-legacy-hair rounded-lg bg-gradient-to-br from-gold-50/70 to-rose-50/70 p-3 border border-rose-100/80">
          <div className="mb-2 flex items-center justify-between">
            <p className="text-sm font-medium">Hair colour <span className="text-xs font-normal text-stone-400">(approximate)</span></p>
            {hair && (
              <button type="button" className="text-xs text-rose-700 hover:underline" onClick={() => setHair(null)}>Reset</button>
            )}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {HAIR_COLORS.map((c) => (
              <button
                key={c.hex}
                type="button"
                title={c.name}
                aria-label={`Hair colour ${c.name}`}
                aria-pressed={hair?.hex === c.hex}
                onClick={() => setHair((prev) => (prev?.hex === c.hex ? null : { hex: c.hex, name: c.name, intensity: prev?.intensity ?? 0.7 }))}
                className={clsx(
                  "h-7 w-7 rounded-full border-2 transition-all",
                  hair?.hex === c.hex ? "scale-110 border-rose-700 ring-2 ring-rose-300 shadow-md" : "border-white shadow-sm ring-1 ring-stone-200 hover:scale-105"
                )}
                style={{ background: c.hex }}
              />
            ))}
          </div>
          {hair && (
            <div className="mt-2.5">
              <label htmlFor="hair-intensity" className="mb-1 flex justify-between text-xs font-medium">
                <span>{hair.name}</span><span className="text-stone-500">{Math.round(hair.intensity * 100)}%</span>
              </label>
              <input
                id="hair-intensity" type="range" min={0.1} max={1} step={0.05}
                value={hair.intensity}
                onChange={(e) => setHair({ ...hair, intensity: Number(e.target.value) })}
                className="w-full accent-rose-700 cursor-pointer"
              />
            </div>
          )}
        </div>

        <div className="tryon-legacy-current border-t border-stone-100 pt-3">
          <div className="mb-2 flex items-center justify-between">
            <p className="text-sm font-medium">
              Current look
              {appliedItems.length > 0 && <span className="ml-1.5 chip bg-rose-100 text-rose-800 px-2 py-0 text-[11px]">{appliedItems.length}</span>}
            </p>
            {appliedItems.length > 0 && (
              <button type="button" className="text-xs text-stone-500 hover:text-red-600 transition-colors" onClick={() => setApplied({})}><Trash2 className="mr-1 inline h-3 w-3" />Clear all</button>
            )}
          </div>
          {appliedItems.length === 0 ? (
            <p className="text-sm text-stone-500">Pick a shade to start building your look.</p>
          ) : (
            <ul className="space-y-1.5 text-sm">
              {appliedItems.map((i) => (
                <li key={i.category} className="flex items-center justify-between gap-2 rounded-lg bg-stone-50/80 px-2.5 py-1.5">
                  <button
                    type="button"
                    className="flex min-w-0 flex-1 items-center gap-2 text-left hover:text-rose-800"
                    onClick={() => setCategory(i.category)}
                  >
                    <Swatch hex={i.shadeHex} size={16} />
                    <span className="truncate">
                      <span className="text-stone-500">{CATEGORY_LABELS[i.category]}:</span>{" "}
                      <span className="font-medium text-stone-800">{i.shadeName || i.name}</span>
                    </span>
                  </button>
                  <button
                    type="button"
                    aria-label={`Remove ${CATEGORY_LABELS[i.category]}`}
                    onClick={() => setApplied((prev) => { const next = { ...prev }; delete next[i.category]; return next; })}
                    className="rounded-full p-1 text-stone-400 hover:bg-stone-200/70 hover:text-red-600"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
          <button
            type="button"
            className="btn-primary mt-3 w-full"
            disabled={!appliedItems.length}
            onClick={() => {
              if (!user) {
                storage.setPendingLook(applied);
                router.push(`/login?next=${encodeURIComponent("/try-on")}`);
                return;
              }
              setSaveOpen(true);
            }}
          >
            <Save className="h-4 w-4" /> Save look
          </button>
        </div>
      </aside>

      <PrivacyNotice
        open={showPrivacy}
        onClose={() => setShowPrivacy(false)}
        onAccept={() => { storage.acceptPrivacy(); setShowPrivacy(false); startCamera(); }}
      />

      <Modal open={!!snapshot} onClose={() => { setSnapshot(null); setCompare(null); }} title="Snapshot" wide>
        {compare ? (
          <CompareSlider before={compare.before} after={compare.after} />
        ) : snapshot && <img src={snapshot} alt="Captured look" className="w-full rounded-xl" />}
        <p className="mt-2 text-xs text-stone-500">This image stays on your device unless you download it or attach it when saving a look.</p>
        <div className="mt-3 flex gap-2">
          <a className="btn-primary" href={snapshot || "#"} download="beauty-ar-look.jpg"><Download className="h-4 w-4" /> Download</a>
          <button type="button" className="btn-secondary" disabled={!appliedItems.length} onClick={() => { if (!user) { storage.setPendingLook(applied); router.push("/login?next=/try-on"); } else setSaveOpen(true); }}>
            <Save className="h-4 w-4" /> Save look
          </button>
        </div>
      </Modal>

      <SaveLookModal
        open={saveOpen}
        onClose={() => setSaveOpen(false)}
        items={appliedItems}
        analysis={analysis}
        snapshot={snapshot}
        previewOnly={catalogPreview}
      />
    </div>
  );
}

function CompareSlider({ before, after }: { before: string; after: string }) {
  const [pos, setPos] = useState(50);
  return (
    <div className="relative select-none overflow-hidden rounded-xl shadow-lg">
      <img src={after} alt="With makeup" className="block w-full" draggable={false} />
      <div className="absolute inset-0 overflow-hidden" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
        <img src={before} alt="Original" className="block w-full" draggable={false} />
      </div>
      <div className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow-lg" style={{ left: `${pos}%`, transform: "translateX(-50%)" }} />
      <div className="pointer-events-none absolute top-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-stone-700 shadow-xl ring-4 ring-white/50" style={{ left: `${pos}%` }}>
        <RotateCcw className="h-5 w-5" />
      </div>
      <input
        type="range" min={0} max={100} value={pos} onChange={(e) => setPos(Number(e.target.value))}
        className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
        aria-label="Compare before and after"
      />
      <span className="pointer-events-none absolute left-3 top-3 chip bg-black/60 text-white backdrop-blur-sm">Before</span>
      <span className="pointer-events-none absolute right-3 top-3 chip bg-black/60 text-white backdrop-blur-sm">After</span>
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2">
        <p className="text-xs text-white/80 bg-black/40 px-2 py-1 rounded-full backdrop-blur-sm">Drag to compare</p>
      </div>
    </div>
  );
}

function PrivacyNotice({ open, onClose, onAccept }: { open: boolean; onClose: () => void; onAccept: () => void }) {
  return (
    <Modal open={open} onClose={onClose} title="Before we start your camera">
      <div className="space-y-2 text-sm text-stone-700">
        <p className="flex gap-2"><ShieldCheck className="h-5 w-5 shrink-0 text-emerald-600" /> Your camera video is processed <strong>only on this device</strong>. Face tracking and analysis run in your browser.</p>
        <p>No camera image is uploaded. If you log in and save a look, only the selected products, shades and intensity (and your face-shape/skin-tone labels, if you choose) are stored.</p>
        <p>A snapshot image is only uploaded if you explicitly attach it when saving. <Link href="/privacy" className="underline">Read the privacy notice</Link>.</p>
      </div>
      <div className="mt-4 flex justify-end gap-2">
        <button type="button" className="btn-secondary" onClick={onClose}>Not now</button>
        <button type="button" className="btn-primary" onClick={onAccept}>I understand, start camera</button>
      </div>
    </Modal>
  );
}

function AnalysisCard({ analysis, onConfirm }: { analysis: FaceAnalysisResult; onConfirm: (s: FaceAnalysisResult["faceShape"]) => void }) {
  return (
    <div className="card mt-4 p-4 border-2 border-rose-200 bg-gradient-to-br from-rose-50 to-amber-50">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 animate-pulse">
            <ScanFace className="h-6 w-6 text-rose-600" />
          </div>
          <div>
            <p className="text-sm text-stone-500">Your analysis</p>
            <p className="text-lg font-semibold capitalize">
              {analysis.faceShape} face
              {analysis.confidence != null && <span className="ml-2 text-sm font-normal text-stone-500">{Math.round(analysis.confidence * 100)}% confidence</span>}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Link href="/analysis" className="btn-primary transition-transform hover:scale-105"><Sparkles className="h-4 w-4" /> See recommendations</Link>
          <Link href="/analysis?manual=1" className="btn-secondary transition-transform hover:scale-105">Correct</Link>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <span className="chip bg-white/80 text-stone-700 border border-stone-200">
          <span className="inline-block h-4 w-4 rounded-full border mr-1" style={{ background: SKIN_TONE_SWATCH[analysis.skinTone] }} />
          {SKIN_TONE_LABELS[analysis.skinTone]} skin tone
        </span>
        {analysis.skinType && <span className="chip bg-rose-50 text-rose-700 border border-rose-200">{SKIN_TYPE_LABELS[analysis.skinType]} skin</span>}
        {analysis.undertone && <span className="chip bg-amber-50 text-amber-700 border border-amber-200">{UNDERTONE_LABELS[analysis.undertone]} undertone</span>}
      </div>
      {analysis.needsConfirmation && analysis.top2 && (
        <div className="mt-3 rounded-lg bg-amber-50 border border-amber-200 p-3 text-sm">
          <p className="mb-2 font-medium">We are not fully sure. Which describes your face better?</p>
          <div className="flex gap-2">
            {analysis.top2.map((t) => (
              <button key={t.shape} type="button" className="btn-secondary capitalize transition-transform hover:scale-105" onClick={() => onConfirm(t.shape)}>
                {t.shape} ({Math.round(t.prob * 100)}%)
              </button>
            ))}
          </div>
        </div>
      )}
      <p className="mt-2 text-xs text-stone-500">Results depend on lighting, camera and pose. You can correct them on the analysis page. Analysis needs about {ANALYSIS.N} clear frames.</p>
    </div>
  );
}

function SaveLookModal({ open, onClose, items, analysis, snapshot, previewOnly }: {
  open: boolean; onClose: () => void; items: AppliedItem[]; analysis: FaceAnalysisResult | null; snapshot: string | null; previewOnly: boolean;
}) {
  const [name, setName] = useState("");
  const [collections, setCollections] = useState<Collection[]>([]);
  const [collectionId, setCollectionId] = useState<string>("");
  const [newCollection, setNewCollection] = useState("");
  const [attachSnapshot, setAttachSnapshot] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState<Look | null>(null);

  useEffect(() => {
    if (!open) return;
    setSaved(null);
    setError(null);
    setName("");
    setCollectionId("");
    setNewCollection("");
    setAttachSnapshot(false);
    api<{ collections: Collection[] }>("/collections").then((r) => setCollections(r.collections)).catch(() => undefined);
  }, [open]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      if (previewOnly) {
        setSaved({ id: Date.now(), name: name || "My look", face_shape: analysis?.faceShape ?? null, skin_tone: analysis?.skinTone ?? null, snapshot_url: null, share_token: null, created_at: new Date().toISOString(), collection_ids: [], items: items.map((item) => ({ productId: item.productId, shadeHex: item.shadeHex, intensity: item.intensity, name: item.name, category: item.category, style: item.style, brand: "BeautyAR preview", shadeName: item.shadeName ?? null, isActive: true })) });
        return;
      }
      let snapshotUrl: string | undefined;
      if (attachSnapshot && snapshot) {
        const blob = await (await fetch(snapshot)).blob();
        snapshotUrl = await uploadImage(blob, "snapshots");
      }
      const { look } = await api<{ look: Look }>("/looks", {
        method: "POST",
        body: {
          name: name || "My look",
          faceShape: analysis?.faceShape ?? null,
          skinTone: analysis?.skinTone ?? null,
          snapshotUrl,
          items: items.map((i) => ({ productId: i.productId, shadeHex: i.shadeHex, intensity: Number(i.intensity.toFixed(2)) })),
          collectionId: collectionId && collectionId !== "new" ? Number(collectionId) : undefined,
          newCollectionName: collectionId === "new" && newCollection ? newCollection : undefined,
        },
      });
      setSaved(look);
    } catch (err) {
      setError(`${errorMessage(err)} Your look is still on screen – you can try again.`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Save look">
      {saved ? (
        <div className="space-y-3">
          <Alert kind="success">“{saved.name}” was saved to your looks.</Alert>
          <div className="flex gap-2">
            <Link href="/looks" className="btn-primary transition-transform hover:scale-105">Go to my looks</Link>
            <button type="button" className="btn-secondary transition-transform hover:scale-105" onClick={onClose}>Keep trying on</button>
          </div>
        </div>
      ) : (
        <form onSubmit={save} className="space-y-3">
          <div>
            <label htmlFor="look-name" className="label">Look name</label>
            <input id="look-name" className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Wedding guest" maxLength={120} required />
          </div>
          <div>
            <label htmlFor="look-col" className="label">Collection (optional)</label>
            <select id="look-col" className="input" value={collectionId} onChange={(e) => setCollectionId(e.target.value)}>
              <option value="">No collection</option>
              {collections.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              <option value="new">+ New collection…</option>
            </select>
            {collectionId === "new" && (
              <input className="input mt-2" placeholder="Collection name" value={newCollection} onChange={(e) => setNewCollection(e.target.value)} required />
            )}
          </div>
          {snapshot && (
            <label className="flex items-start gap-2 text-sm rounded-lg bg-stone-50 p-2">
              <input type="checkbox" className="mt-1 accent-rose-600" checked={attachSnapshot} onChange={(e) => setAttachSnapshot(e.target.checked)} />
              <span>Attach my snapshot image to this look. <span className="text-stone-500">This uploads the photo to the server.</span></span>
            </label>
          )}
          {analysis && (
            <div className="rounded-lg bg-gradient-to-br from-rose-50 to-amber-50 p-3 text-xs text-stone-600 border border-rose-200">
              <p className="font-medium mb-1">Analysis context</p>
              <p>Face shape: <span className="capitalize font-semibold">{analysis.faceShape}</span> · Skin tone: {SKIN_TONE_LABELS[analysis.skinTone]}</p>
              <p className="text-stone-400 mt-1">Labels only – no images or camera data are stored.</p>
            </div>
          )}
          <p className="text-xs text-stone-500">Saved: {items.length} product(s) with shade and intensity{analysis ? ", plus your face-shape and skin-tone labels" : ""}. {previewOnly ? "Preview mode saves this look on this screen until the product service is connected." : "No camera images unless attached above."}</p>
          <Alert>{error}</Alert>
          <button type="submit" className="btn-primary w-full transition-transform hover:scale-[1.02]" disabled={saving}>{saving ? <Spinner className="h-4 w-4" /> : <Save className="h-4 w-4" />} Save</button>
        </form>
      )}
    </Modal>
  );
}
