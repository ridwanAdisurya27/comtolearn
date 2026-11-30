"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import {
  ArrowLeft,
  Award,
  BookOpen,
  Bot,
  Check,
  CheckCircle2,
  Compass,
  Cpu,
  GitCommitHorizontal,
  GripVertical,
  ImagePlus,
  Lock,
  Pencil,
  PlayCircle,
  Plus,
  Radio,
  Save,
  ShieldAlert,
  Trash2,
  Unlink,
  X,
} from "lucide-react";

export interface CanvasNode {
  id: string;
  moduleId: number;
  title: string;
  status: "completed" | "active" | "locked";
  iconName: "Bot" | "Compass" | "Cpu" | "BookOpen" | "Radio" | "Award";
  customImage?: string;
  x: number;
  y: number;
}

export interface WireConnection {
  id: string;
  fromNodeId: string;
  toNodeId: string;
}

export interface DecorativeItem {
  id: string;
  type: "sticker" | "custom-image";
  iconName?: "Cpu" | "Bot" | "Compass" | "Award";
  label?: string;
  imageUrl?: string;
  x: number;
  y: number;
}

const INITIAL_NODES: CanvasNode[] = [
  {
    id: "node-1",
    moduleId: 1,
    title: "Dasar Linux & ROS2 Humble",
    status: "completed",
    iconName: "BookOpen",
    x: 100,
    y: 60,
  },
  {
    id: "node-2",
    moduleId: 2,
    title: "Komunikasi Node & Topic",
    status: "completed",
    iconName: "Radio",
    x: 360,
    y: 180,
  },
  {
    id: "node-3",
    moduleId: 3,
    title: "Sensor Fusion LiDAR & IMU",
    status: "active",
    iconName: "Cpu",
    x: 160,
    y: 350,
  },
  {
    id: "node-4",
    moduleId: 4,
    title: "Pemetaan SLAM & Nav2",
    status: "locked",
    iconName: "Compass",
    x: 420,
    y: 500,
  },
  {
    id: "node-5",
    moduleId: 5,
    title: "Uji Coba Rover Lapangan",
    status: "locked",
    iconName: "Bot",
    x: 220,
    y: 660,
  },
];

const INITIAL_WIRES: WireConnection[] = [
  { id: "wire-1", fromNodeId: "node-1", toNodeId: "node-2" },
  { id: "wire-2", fromNodeId: "node-2", toNodeId: "node-3" },
  { id: "wire-3", fromNodeId: "node-3", toNodeId: "node-4" },
  { id: "wire-4", fromNodeId: "node-4", toNodeId: "node-5" },
];

const INITIAL_DECORATIONS: DecorativeItem[] = [
  {
    id: "deco-1",
    type: "sticker",
    iconName: "Bot",
    label: "Rover Model V2",
    x: 520,
    y: 80,
  },
  {
    id: "deco-2",
    type: "sticker",
    iconName: "Cpu",
    label: "Sensor Hub",
    x: 50,
    y: 360,
  },
  {
    id: "deco-3",
    type: "sticker",
    iconName: "Compass",
    label: "Nav2 Target",
    x: 60,
    y: 580,
  },
  {
    id: "deco-4",
    type: "sticker",
    iconName: "Award",
    label: "Trofi Kelulusan",
    x: 460,
    y: 680,
  },
];

const STICKER_PRESETS: Array<{
  iconName: "Cpu" | "Bot" | "Compass" | "Award";
  label: string;
}> = [
  { iconName: "Cpu", label: "Sensor Hub" },
  { iconName: "Bot", label: "Autonomous Rover" },
  { iconName: "Compass", label: "Nav2 Planner" },
  { iconName: "Award", label: "Sertifikat Finis" },
];

let idSequence = 1000;
function getNextId(prefix: string) {
  idSequence += 1;
  return `${prefix}-${idSequence}`;
}

export default function PathVisualEditorPage() {
  // Role Access Guard
  const [currentRole, setCurrentRole] = useState<"Admin Komunitas" | "Anggota Biasa">(
    "Admin Komunitas"
  );

  // Path Metadata
  const [pathTitle, setPathTitle] = useState("Autonomous Rover & Sensor Fusion");

  // Canvas Entities
  const [nodes, setNodes] = useState<CanvasNode[]>(INITIAL_NODES);
  const [wires, setWires] = useState<WireConnection[]>(INITIAL_WIRES);
  const [decorations, setDecorations] = useState<DecorativeItem[]>(INITIAL_DECORATIONS);

  // Wiring Mode State
  const [isWiringMode, setIsWiringMode] = useState(false);
  const [wiringSourceId, setWiringSourceId] = useState<string | null>(null);

  // Dragging State on Canvas (Free Repositioning)
  const canvasRef = useRef<HTMLDivElement>(null);
  const [draggingEntity, setDraggingEntity] = useState<{
    type: "node" | "decoration";
    id: string;
    offsetX: number;
    offsetY: number;
  } | null>(null);

  // Node Edit Modal/Popover
  const [editingNode, setEditingNode] = useState<CanvasNode | null>(null);

  // Toolbox Uploaded Thumbnails
  const [uploadedThumbnails, setUploadedThumbnails] = useState<string[]>([]);

  // Confirmation Toast
  const [showToast, setShowToast] = useState(false);

  // Drag pointer handlers for existing entities on the canvas
  const handlePointerDownEntity = (
    e: React.PointerEvent,
    type: "node" | "decoration",
    id: string,
    currentX: number,
    currentY: number
  ) => {
    // In wiring mode, node click triggers connection, not drag
    if (isWiringMode && type === "node") return;

    const canvasRect = canvasRef.current?.getBoundingClientRect();
    if (!canvasRect) return;

    e.preventDefault();
    (e.target as HTMLElement).setPointerCapture(e.pointerId);

    setDraggingEntity({
      type,
      id,
      offsetX: e.clientX - canvasRect.left - currentX,
      offsetY: e.clientY - canvasRect.top - currentY,
    });
  };

  const handlePointerMoveCanvas = (e: React.PointerEvent) => {
    if (!draggingEntity || !canvasRef.current) return;

    const canvasRect = canvasRef.current.getBoundingClientRect();
    const newX = Math.max(10, Math.min(canvasRect.width - 180, e.clientX - canvasRect.left - draggingEntity.offsetX));
    const newY = Math.max(10, Math.min(canvasRect.height - 160, e.clientY - canvasRect.top - draggingEntity.offsetY));

    if (draggingEntity.type === "node") {
      setNodes((prev) =>
        prev.map((n) => (n.id === draggingEntity.id ? { ...n, x: newX, y: newY } : n))
      );
    } else {
      setDecorations((prev) =>
        prev.map((d) => (d.id === draggingEntity.id ? { ...d, x: newX, y: newY } : d))
      );
    }
  };

  const handlePointerUpCanvas = () => {
    setDraggingEntity(null);
  };

  // Node click handling in wiring mode vs normal
  const handleNodeClick = (nodeId: string) => {
    if (!isWiringMode) return;

    if (!wiringSourceId) {
      setWiringSourceId(nodeId);
    } else if (wiringSourceId === nodeId) {
      setWiringSourceId(null);
    } else {
      // Connect source to target
      const exists = wires.some(
        (w) =>
          (w.fromNodeId === wiringSourceId && w.toNodeId === nodeId) ||
          (w.fromNodeId === nodeId && w.toNodeId === wiringSourceId)
      );

      if (!exists) {
        const newWire: WireConnection = {
          id: getNextId("wire"),
          fromNodeId: wiringSourceId,
          toNodeId: nodeId,
        };
        setWires((prev) => [...prev, newWire]);
      }
      setWiringSourceId(null);
    }
  };

  const handleDeleteWire = (wireId: string) => {
    setWires((prev) => prev.filter((w) => w.id !== wireId));
  };

  const handleClearAllWires = () => {
    if (confirm("Hapus semua jalur koneksi antar modul di kanvas?")) {
      setWires([]);
    }
  };

  // Toolbox Drag & Drop into Canvas
  const handleDragStartToolbox = (e: React.DragEvent, itemType: string, payload: string) => {
    e.dataTransfer.setData("application/comtolearn-type", itemType);
    e.dataTransfer.setData("application/comtolearn-payload", payload);
  };

  const handleDropOnCanvas = (e: React.DragEvent) => {
    e.preventDefault();
    const canvasRect = canvasRef.current?.getBoundingClientRect();
    if (!canvasRect) return;

    const rawX = e.clientX - canvasRect.left - 80;
    const rawY = e.clientY - canvasRect.top - 60;
    const x = Math.max(10, Math.min(canvasRect.width - 180, rawX));
    const y = Math.max(10, rawY);

    const itemType = e.dataTransfer.getData("application/comtolearn-type");
    const payload = e.dataTransfer.getData("application/comtolearn-payload");

    if (itemType === "new-node") {
      spawnNewNode(x, y);
    } else if (itemType === "sticker") {
      const sticker = STICKER_PRESETS.find((s) => s.iconName === payload);
      if (sticker) {
        setDecorations((prev) => [
          ...prev,
          {
            id: getNextId("deco"),
            type: "sticker",
            iconName: sticker.iconName,
            label: sticker.label,
            x,
            y,
          },
        ]);
      }
    } else if (itemType === "custom-image") {
      setDecorations((prev) => [
        ...prev,
        {
          id: getNextId("deco"),
          type: "custom-image",
          imageUrl: payload,
          label: "Gambar Ilustrasi",
          x,
          y,
        },
      ]);
    }
  };

  const spawnNewNode = (x = 300, y = 200) => {
    const nextModNum =
      nodes.length > 0 ? Math.max(...nodes.map((n) => n.moduleId)) + 1 : 1;
    const newNode: CanvasNode = {
      id: getNextId("node"),
      moduleId: nextModNum,
      title: `Modul ${nextModNum}: Materi Baru`,
      status: "locked",
      iconName: "BookOpen",
      x,
      y,
    };
    setNodes((prev) => [...prev, newNode]);
  };

  const handleUploadImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setUploadedThumbnails((prev) => [url, ...prev]);
    }
  };

  const handleDeleteNode = (nodeId: string) => {
    setNodes((prev) => prev.filter((n) => n.id !== nodeId));
    setWires((prev) => prev.filter((w) => w.fromNodeId !== nodeId && w.toNodeId !== nodeId));
    if (editingNode?.id === nodeId) {
      setEditingNode(null);
    }
  };

  const handleDeleteDecoration = (decoId: string) => {
    setDecorations((prev) => prev.filter((d) => d.id !== decoId));
  };

  const handleSave = () => {
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  // Helper to render icon by name
  const renderIcon = (
    name: "Bot" | "Compass" | "Cpu" | "BookOpen" | "Radio" | "Award",
    className = "w-6 h-6"
  ) => {
    switch (name) {
      case "Bot":
        return <Bot className={className} />;
      case "Compass":
        return <Compass className={className} />;
      case "Cpu":
        return <Cpu className={className} />;
      case "Radio":
        return <Radio className={className} />;
      case "Award":
        return <Award className={className} />;
      default:
        return <BookOpen className={className} />;
    }
  };

  return (
    <div className="flex h-full w-full min-w-0 overflow-hidden bg-[#F7F8FA] select-none text-[#101828]">
      {/* ACCESS DENIED STATE FOR REGULAR MEMBERS */}
      {currentRole !== "Admin Komunitas" ? (
        <div className="flex-1 flex flex-col h-full bg-[#F7F8FA]">
          {/* Minimal header with demo switcher */}
          <header className="h-14 border-b border-[#DDE2EC] px-6 flex items-center justify-between bg-white shrink-0">
            <Link
              href="/dashboard/path"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5B6478] hover:text-[#101828]"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Kembali ke Syllabus</span>
            </Link>
            <div className="flex items-center gap-2 bg-[#F0F2F7] border border-[#DDE2EC] rounded-full p-1 text-xs">
              <span className="text-[11px] text-[#5B6478] pl-2">Mode Uji Peran:</span>
              <button
                type="button"
                onClick={() => setCurrentRole("Admin Komunitas")}
                className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-white text-[#5B6478] hover:text-[#101828] cursor-pointer"
              >
                Anggota Biasa ⇄
              </button>
            </div>
          </header>

          <div className="flex-1 flex items-center justify-center p-6">
            <div className="bg-white border border-[#DDE2EC] rounded-2xl p-8 max-w-md w-full text-center space-y-4 shadow-sm">
              <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
                <ShieldAlert className="w-7 h-7" />
              </div>
              <h2 className="text-lg font-bold text-[#101828]">
                Akses Terbatas: Hanya Admin Komunitas
              </h2>
              <p className="text-xs sm:text-sm text-[#5B6478] leading-relaxed">
                Hanya Admin Komunitas yang dapat mengedit dan mengatur alur visual Learning Path.
              </p>
              <div className="pt-2 flex items-center justify-center gap-3">
                <Link
                  href="/dashboard/path"
                  className="px-4 py-2 bg-white border border-[#DDE2EC] hover:bg-gray-50 text-[#101828] text-xs font-medium rounded-lg inline-flex items-center gap-1.5 transition cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Kembali ke Syllabus</span>
                </Link>
                <button
                  type="button"
                  onClick={() => setCurrentRole("Admin Komunitas")}
                  className="px-4 py-2 bg-[#2355E0] hover:bg-[#1D47BC] text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 transition cursor-pointer shadow-xs"
                >
                  <span>Beralih ke Admin Komunitas (Demo)</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* FULL VISUAL CANVAS BUILDER */
        <div className="flex-1 flex flex-col h-full min-w-0 overflow-hidden">
          {/* 1. COMPACT TOP TOOLBAR */}
          <header className="h-14 border-b border-[#DDE2EC] px-4 sm:px-6 flex items-center justify-between shrink-0 bg-white shadow-xs z-30">
            {/* Left: Back & Editable Path Title */}
            <div className="flex items-center space-x-3 min-w-0">
              <Link
                href="/dashboard/path"
                className="text-[#5B6478] hover:text-[#101828] p-1.5 rounded-lg hover:bg-gray-100 transition shrink-0"
                title="Kembali ke Syllabus"
              >
                <ArrowLeft className="w-4 h-4" />
              </Link>
              <span className="w-px h-4 bg-[#DDE2EC] shrink-0" />
              <div className="flex items-center gap-2 min-w-0">
                <input
                  type="text"
                  value={pathTitle}
                  onChange={(e) => setPathTitle(e.target.value)}
                  className="text-xs sm:text-sm font-bold text-[#101828] bg-transparent border-b border-transparent hover:border-[#DDE2EC] focus:border-[#2355E0] focus:outline-none px-1 py-0.5 max-w-[200px] sm:max-w-xs truncate"
                  title="Klik untuk mengedit judul path"
                />
              </div>
            </div>

            {/* Right: Wiring Mode, Clear Wires, Role Switcher, Save */}
            <div className="flex items-center space-x-2 sm:space-x-2.5 shrink-0">
              {/* Toggle Mode Wiring */}
              <button
                type="button"
                onClick={() => {
                  setIsWiringMode(!isWiringMode);
                  setWiringSourceId(null);
                }}
                className={`h-8 px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition cursor-pointer border ${
                  isWiringMode
                    ? "bg-[#2355E0] text-white border-[#2355E0] shadow-xs"
                    : "bg-white text-[#5B6478] hover:text-[#101828] border-[#DDE2EC] hover:bg-gray-50"
                }`}
                title="Hubungkan antar modul dengan mengklik dua node berurutan"
              >
                <GitCommitHorizontal className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Mode Wiring</span>
              </button>

              {/* Hapus Semua Jalur */}
              <button
                type="button"
                onClick={handleClearAllWires}
                className="h-8 px-2.5 rounded-lg bg-white text-[#5B6478] hover:text-rose-600 border border-[#DDE2EC] hover:bg-rose-50 text-xs font-medium inline-flex items-center gap-1 transition cursor-pointer"
                title="Hapus semua garis koneksi antar modul"
              >
                <Unlink className="w-3.5 h-3.5" />
                <span className="hidden lg:inline">Hapus Semua Jalur</span>
              </button>

              {/* Role Guard Switcher */}
              <div className="hidden sm:flex items-center gap-1.5 bg-[#F0F2F7] border border-[#DDE2EC] rounded-full p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setCurrentRole("Anggota Biasa")}
                  title="Uji tampilan sebagai Anggota Biasa"
                  className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#2355E0] text-white shadow-xs cursor-pointer"
                >
                  Admin Komunitas ⇄
                </button>
              </div>

              {/* Simpan Perubahan */}
              <button
                type="button"
                onClick={handleSave}
                className="h-8 px-3.5 rounded-lg bg-[#2355E0] hover:bg-[#1D47BC] active:bg-[#1A3DA6] text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-xs transition cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Simpan Perubahan</span>
              </button>
            </div>
          </header>

          {/* Toast Notification */}
          {showToast && (
            <div className="bg-emerald-600 text-white px-4 py-2 text-xs font-medium flex items-center justify-center gap-2 shadow-sm animate-in slide-in-from-top duration-150 z-20 shrink-0">
              <Check className="w-3.5 h-3.5" />
              <span>Perubahan diagram dan jalur Learning Path berhasil disimpan!</span>
            </div>
          )}

          {/* Wiring Mode Helper Banner */}
          {isWiringMode && (
            <div className="bg-[#E6ECFD] border-b border-[#2355E0]/20 px-4 py-2 text-xs text-[#2355E0] font-medium flex items-center justify-between z-20 shrink-0">
              <div className="flex items-center gap-2">
                <GitCommitHorizontal className="w-4 h-4 animate-pulse" />
                <span>
                  {wiringSourceId
                    ? "Langkah 2: Klik Node kedua untuk membuat jalur koneksi."
                    : "Langkah 1: Klik Node pertama untuk memulai koneksi jalur, atau klik garis kabel untuk menghapusnya."}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsWiringMode(false);
                  setWiringSourceId(null);
                }}
                className="font-bold underline hover:no-underline text-xs cursor-pointer"
              >
                Selesai
              </button>
            </div>
          )}

          {/* MAIN BODY: Center Canvas + Right Toolbox */}
          <div className="flex-1 flex overflow-hidden relative">
            {/* 2. CENTER SEGMENT: Interactive Canvas */}
            <div
              ref={canvasRef}
              onPointerMove={handlePointerMoveCanvas}
              onPointerUp={handlePointerUpCanvas}
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDropOnCanvas}
              style={{
                backgroundImage:
                  "radial-gradient(#CBD5E1 1.5px, transparent 1.5px)",
                backgroundSize: "24px 24px",
              }}
              className="flex-1 h-full overflow-auto relative p-8 select-none bg-[#F7F8FA]"
            >
              {/* Inner scalable canvas plane */}
              <div className="relative min-w-[760px] min-h-[880px] w-full h-full">
                {/* SVG CONNECTOR WIRES (Dashed curved lines) */}
                <svg
                  aria-hidden="true"
                  className="absolute inset-0 pointer-events-none w-full h-full z-0 overflow-visible"
                >
                  {wires.map((wire) => {
                    const fromNode = nodes.find((n) => n.id === wire.fromNodeId);
                    const toNode = nodes.find((n) => n.id === wire.toNodeId);
                    if (!fromNode || !toNode) return null;

                    // Node center anchor calculation (node width 176px, height ~150px)
                    const x1 = fromNode.x + 88;
                    const y1 = fromNode.y + 75;
                    const x2 = toNode.x + 88;
                    const y2 = toNode.y + 75;

                    const dy = y2 - y1;
                    const cy1 = y1 + dy * 0.45;
                    const cy2 = y2 - dy * 0.45;
                    const pathD = `M ${x1} ${y1} C ${x1} ${cy1}, ${x2} ${cy2}, ${x2} ${y2}`;

                    return (
                      <g key={wire.id} className="group pointer-events-auto">
                        {/* Wide hit-area for easier wire deletion */}
                        <path
                          d={pathD}
                          fill="none"
                          stroke="transparent"
                          strokeWidth="20"
                          className="cursor-pointer"
                          onClick={() => handleDeleteWire(wire.id)}
                        >
                          <title>Klik untuk menghapus jalur koneksi ini</title>
                        </path>
                        {/* Visual dashed wire */}
                        <path
                          d={pathD}
                          fill="none"
                          stroke="#CBD5E1"
                          strokeWidth="6"
                          strokeDasharray="8 8"
                          strokeLinecap="round"
                          className="group-hover:stroke-rose-500 transition-colors pointer-events-none"
                        />
                      </g>
                    );
                  })}
                </svg>

                {/* DECORATIVE STICKERS & IMAGES */}
                {decorations.map((deco) => (
                  <div
                    key={deco.id}
                    onPointerDown={(e) =>
                      handlePointerDownEntity(e, "decoration", deco.id, deco.x, deco.y)
                    }
                    style={{
                      transform: `translate3d(${deco.x}px, ${deco.y}px, 0)`,
                    }}
                    className="absolute top-0 left-0 z-10 cursor-grab active:cursor-grabbing group transition-shadow rounded-2xl"
                  >
                    {deco.type === "sticker" ? (
                      <div className="bg-white/90 backdrop-blur-xs border border-[#DDE2EC] rounded-2xl p-2.5 shadow-xs flex items-center gap-2 hover:border-[#2355E0] hover:shadow-md transition-all">
                        <div className="w-8 h-8 rounded-xl bg-[#E6ECFD] text-[#2355E0] flex items-center justify-center shrink-0">
                          {renderIcon(deco.iconName || "Bot", "w-4 h-4")}
                        </div>
                        <span className="text-[11px] font-semibold text-[#101828] pr-1">
                          {deco.label}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteDecoration(deco.id);
                          }}
                          className="opacity-0 group-hover:opacity-100 p-1 text-[#5B6478] hover:text-rose-600 rounded transition cursor-pointer"
                          title="Hapus dekorasi"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ) : (
                      <div className="bg-white border border-[#DDE2EC] rounded-2xl p-2 shadow-xs group-hover:border-[#2355E0] transition relative">
                        {deco.imageUrl && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={deco.imageUrl}
                            alt="Ilustrasi Dekorasi"
                            className="w-24 h-20 object-cover rounded-xl pointer-events-none"
                          />
                        )}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteDecoration(deco.id);
                          }}
                          className="absolute -top-2 -right-2 w-5 h-5 bg-white border border-[#DDE2EC] text-[#5B6478] hover:text-rose-600 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 shadow-xs cursor-pointer"
                          title="Hapus gambar"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                  </div>
                ))}

                {/* PATH NODES (CARDS) */}
                {nodes.map((node) => {
                  const isWiringSource = wiringSourceId === node.id;

                  return (
                    <div
                      key={node.id}
                      onClick={() => handleNodeClick(node.id)}
                      onDoubleClick={() => setEditingNode(node)}
                      onPointerDown={(e) =>
                        handlePointerDownEntity(e, "node", node.id, node.x, node.y)
                      }
                      style={{
                        transform: `translate3d(${node.x}px, ${node.y}px, 0)`,
                      }}
                      className={`absolute top-0 left-0 w-44 bg-white border-2 rounded-2xl p-3 shadow-xs hover:shadow-md transition-all z-10 cursor-grab active:cursor-grabbing group ${
                        isWiringSource
                          ? "border-[#2355E0] ring-4 ring-[#2355E0]/20 scale-105"
                          : isWiringMode
                          ? "border-[#2355E0]/60 hover:scale-102"
                          : "border-[#DDE2EC] hover:border-[#2355E0]/50"
                      }`}
                    >
                      {/* Top Badge: Modul Number + Status */}
                      <div className="flex items-center justify-between text-[11px] font-semibold mb-2">
                        <span className="px-2 py-0.5 rounded-full bg-gray-100 text-[#101828]">
                          Modul {node.moduleId}
                        </span>
                        <div className="flex items-center gap-1">
                          {node.status === "completed" ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          ) : node.status === "active" ? (
                            <PlayCircle className="w-4 h-4 text-[#2355E0]" />
                          ) : (
                            <Lock className="w-4 h-4 text-[#5B6478]" />
                          )}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setEditingNode(node);
                            }}
                            className="p-0.5 text-[#5B6478] hover:text-[#2355E0] rounded transition cursor-pointer"
                            title="Edit Node"
                          >
                            <Pencil className="w-3 h-3" />
                          </button>
                        </div>
                      </div>

                      {/* Node Header Illustration Box */}
                      <div className="bg-[#E6ECFD] rounded-xl h-20 flex items-center justify-center text-[#2355E0] mb-2.5 overflow-hidden relative">
                        {node.customImage ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={node.customImage}
                            alt={node.title}
                            className="w-full h-full object-cover pointer-events-none"
                          />
                        ) : (
                          renderIcon(node.iconName, "w-8 h-8")
                        )}
                      </div>

                      {/* Node Title */}
                      <div className="text-xs font-bold text-[#101828] line-clamp-2 leading-snug">
                        {node.title}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 3. RIGHT SEGMENT: Minimal Drag-and-Drop Toolbox */}
            <aside
              aria-label="Toolbox Drag-and-Drop"
              className="w-72 bg-white border-l border-[#DDE2EC] p-4 flex flex-col h-full select-none overflow-y-auto shrink-0 space-y-6"
            >
              {/* Section a: Tambah Path (Modul) */}
              <div className="space-y-3">
                <div className="border-b border-[#DDE2EC] pb-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#101828]">
                    Tambah Path (Modul)
                  </h3>
                  <p className="text-[11px] text-[#5B6478] mt-0.5">
                    Tarik kartu ke kanvas atau klik tombol tambah.
                  </p>
                </div>

                {/* Draggable New Node Card */}
                <div
                  draggable
                  onDragStart={(e) => handleDragStartToolbox(e, "new-node", "module")}
                  className="border-2 border-dashed border-[#2355E0]/40 hover:border-[#2355E0] bg-[#E6ECFD]/30 hover:bg-[#E6ECFD]/60 rounded-2xl p-3.5 transition cursor-grab active:cursor-grabbing group shadow-xs"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <GripVertical className="w-4 h-4 text-[#5B6478] group-hover:text-[#2355E0]" />
                      <span className="text-xs font-bold text-[#101828]">Node Modul Baru</span>
                    </div>
                    <BookOpen className="w-4 h-4 text-[#2355E0]" />
                  </div>
                  <p className="text-[11px] text-[#5B6478] leading-tight">
                    Tarik &amp; lepas ke koordinat bebas di kanvas.
                  </p>

                  <button
                    type="button"
                    onClick={() => spawnNewNode()}
                    className="mt-3 w-full py-1.5 px-2 bg-[#2355E0] hover:bg-[#1D47BC] text-white text-xs font-semibold rounded-lg flex items-center justify-center gap-1 transition cursor-pointer shadow-xs"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>+ Tambah ke Kanvas</span>
                  </button>
                </div>
              </div>

              {/* Section b: Tambah Gambar & Dekorasi */}
              <div className="space-y-3">
                <div className="border-b border-[#DDE2EC] pb-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#101828]">
                    Tambah Gambar &amp; Dekorasi
                  </h3>
                  <p className="text-[11px] text-[#5B6478] mt-0.5">
                    Landmark visual pendukung alur belajar.
                  </p>
                </div>

                {/* Custom Image Upload Button */}
                <div>
                  <label className="border border-[#DDE2EC] hover:border-[#2355E0] bg-gray-50 hover:bg-white rounded-xl p-3 flex items-center justify-center gap-2 cursor-pointer transition text-xs font-semibold text-[#101828]">
                    <ImagePlus className="w-4 h-4 text-[#2355E0]" />
                    <span>Upload Gambar Ilustrasi</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleUploadImage}
                      className="hidden"
                    />
                  </label>
                </div>

                {/* Uploaded Thumbnails (Draggable) */}
                {uploadedThumbnails.length > 0 && (
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#5B6478] block">
                      Gambar Tersedia (Tarik ke Kanvas):
                    </span>
                    <div className="flex gap-2 overflow-x-auto pb-1">
                      {uploadedThumbnails.map((thumb, idx) => (
                        <div
                          key={idx}
                          draggable
                          onDragStart={(e) =>
                            handleDragStartToolbox(e, "custom-image", thumb)
                          }
                          className="w-14 h-14 rounded-xl border border-[#DDE2EC] overflow-hidden shrink-0 cursor-grab active:cursor-grabbing hover:ring-2 hover:ring-[#2355E0] transition"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={thumb}
                            alt="Thumbnail"
                            className="w-full h-full object-cover pointer-events-none"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 4 Built-in Draggable Decorative Stickers */}
                <div className="space-y-2 pt-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#5B6478] block">
                    Stiker Dekorasi (Tarik ke Kanvas):
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    {STICKER_PRESETS.map((sticker) => (
                      <div
                        key={sticker.iconName}
                        draggable
                        onDragStart={(e) =>
                          handleDragStartToolbox(e, "sticker", sticker.iconName)
                        }
                        onClick={() =>
                          setDecorations((prev) => [
                            ...prev,
                            {
                              id: getNextId("deco"),
                              type: "sticker",
                              iconName: sticker.iconName,
                              label: sticker.label,
                              x: 320,
                              y: 280,
                            },
                          ])
                        }
                        className="bg-[#F7F8FA] border border-[#DDE2EC] hover:border-[#2355E0] hover:bg-white rounded-xl p-2.5 flex flex-col items-center justify-center gap-1.5 text-center cursor-grab active:cursor-grabbing transition shadow-2xs group"
                        title="Tarik atau klik untuk menambahkan ke kanvas"
                      >
                        <div className="w-8 h-8 rounded-lg bg-[#E6ECFD] text-[#2355E0] flex items-center justify-center group-hover:scale-105 transition-transform">
                          {renderIcon(sticker.iconName, "w-4 h-4")}
                        </div>
                        <span className="text-[10px] font-semibold text-[#101828] truncate w-full">
                          {sticker.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </div>
      )}

      {/* QUICK INLINE NODE EDITOR MODAL / POPOVER */}
      {editingNode && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 bg-[#101828]/40 backdrop-blur-[1px] z-50 flex items-center justify-center p-4 animate-in fade-in duration-150"
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditingNode(null);
          }}
        >
          <div className="bg-white border border-[#DDE2EC] rounded-2xl shadow-xl p-5 w-full max-w-sm space-y-4 animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-2 border-b border-[#DDE2EC]">
              <div className="flex items-center gap-2">
                <Pencil className="w-4 h-4 text-[#2355E0]" />
                <h3 className="text-sm font-bold text-[#101828]">
                  Edit Node Modul {editingNode.moduleId}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingNode(null)}
                className="p-1 text-[#5B6478] hover:text-[#101828] rounded-md transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-[11px] font-semibold text-[#101828] mb-1">
                  Judul Modul
                </label>
                <input
                  type="text"
                  value={editingNode.title}
                  onChange={(e) => {
                    const title = e.target.value;
                    setEditingNode({ ...editingNode, title });
                    setNodes((prev) =>
                      prev.map((n) => (n.id === editingNode.id ? { ...n, title } : n))
                    );
                  }}
                  className="w-full p-2 border border-[#DDE2EC] rounded-lg focus:border-[#2355E0] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#101828] mb-1">
                  Status Modul
                </label>
                <select
                  value={editingNode.status}
                  onChange={(e) => {
                    const status = e.target.value as CanvasNode["status"];
                    setEditingNode({ ...editingNode, status });
                    setNodes((prev) =>
                      prev.map((n) => (n.id === editingNode.id ? { ...n, status } : n))
                    );
                  }}
                  className="w-full p-2 border border-[#DDE2EC] rounded-lg focus:border-[#2355E0] focus:outline-none bg-white cursor-pointer"
                >
                  <option value="completed">Selesai (Completed)</option>
                  <option value="active">Aktif (Active)</option>
                  <option value="locked">Terkunci (Locked)</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#101828] mb-1">
                  Pilih Ikon Ilustrasi
                </label>
                <div className="grid grid-cols-6 gap-1.5">
                  {(["BookOpen", "Radio", "Cpu", "Compass", "Bot", "Award"] as const).map(
                    (ic) => (
                      <button
                        key={ic}
                        type="button"
                        onClick={() => {
                          setEditingNode({ ...editingNode, iconName: ic, customImage: undefined });
                          setNodes((prev) =>
                            prev.map((n) =>
                              n.id === editingNode.id
                                ? { ...n, iconName: ic, customImage: undefined }
                                : n
                            )
                          );
                        }}
                        className={`p-2 rounded-lg border flex items-center justify-center transition cursor-pointer ${
                          editingNode.iconName === ic && !editingNode.customImage
                            ? "bg-[#2355E0] text-white border-[#2355E0]"
                            : "bg-[#F7F8FA] border-[#DDE2EC] text-[#5B6478] hover:border-[#2355E0]"
                        }`}
                      >
                        {renderIcon(ic, "w-4 h-4")}
                      </button>
                    )
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-[#DDE2EC]">
              <button
                type="button"
                onClick={() => handleDeleteNode(editingNode.id)}
                className="text-xs text-rose-600 hover:text-rose-700 font-semibold inline-flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Hapus Node</span>
              </button>
              <button
                type="button"
                onClick={() => setEditingNode(null)}
                className="px-4 py-1.5 bg-[#2355E0] hover:bg-[#1D47BC] text-white text-xs font-semibold rounded-lg transition cursor-pointer"
              >
                Selesai
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
