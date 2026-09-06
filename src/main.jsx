import React, { useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";

import {
  Search, BookOpen, GraduationCap, FileText, MessageSquare,
  Info, Lock, ChevronLeft, CheckCircle2, Plus, Trash2, Pencil, X,
  ExternalLink, Download, Layers, Sparkles, Hourglass, Code2, Cpu,
  Atom, Calculator, Menu, ArrowRight, Check, CheckCheck, Folder,
  Compass, Eye, ShieldCheck, Zap, RefreshCw, Bookmark, SlidersHorizontal,
  Video, CheckSquare, Square, AlertCircle, FileCheck, Play
} from "lucide-react";

import { supabase } from "./supabaseClient";



// ==========================================
// IPSA HUB - Design System & Tokens
// ==========================================
const TEAL = "#0E7465";
const TEAL_HOVER = "#0A5C4F";
const TEAL_LIGHT = "#E8F5F2";
const TEAL_BORDER = "#B8DFD8";
const TEAL_GRADIENT = "linear-gradient(135deg, #0B6A5B 0%, #085447 100%)";
const SLATE_900 = "#111827";
const SLATE_700 = "#374151";
const SLATE_500 = "#6B7280";
const SLATE_400 = "#9CA3AF";
const BG_LIGHT = "#F8FAF9";
const BORDER_LIGHT = "#E5E9E8";

const ADMIN_EMAIL = "krishnapatel012907@gmail.com";




// Exactly four supported resource categories
const RESOURCE_CATEGORIES = ["PYQ", "Syllabus", "Notes", "Video Lectures"];

// Initial seed subjects (central source of truth)
const SEED_SUBJECTS = [
  { id: "math1", year: 1, semester: 1, name: "Mathematics-I", full: "Linear Algebra & Calculus", code: "MA-101", iconType: "math", color: "#3B82F6", bg: "#EFF6FF", border: "#DBEAFE", enabledCategories: ["PYQ", "Syllabus", "Notes", "Video Lectures"] },
  { id: "physics", year: 1, semester: 1, name: "Engineering Physics", full: "Physics for Engineers & Optics", code: "PH-101", iconType: "physics", color: "#EF4444", bg: "#FEF2F2", border: "#FEE2E2", enabledCategories: ["PYQ", "Syllabus", "Notes", "Video Lectures"] },
  { id: "bee-elec", year: 1, semester: 1, name: "Basic Electrical Engg.", full: "Basic Electrical & Electronics", code: "EE-101", iconType: "electrical", color: "#F59E0B", bg: "#FFFBEB", border: "#FEF3C7", enabledCategories: ["PYQ", "Syllabus", "Notes", "Video Lectures"] },
  { id: "pps", year: 1, semester: 1, name: "Programming for Problem Solving", full: "PPS (C Programming & Logic)", code: "CS-101", iconType: "code", color: "#8B5CF6", bg: "#F5F3FF", border: "#EDE9FE", enabledCategories: ["PYQ", "Syllabus", "Notes", "Video Lectures"] },
  { id: "bce", year: 1, semester: 1, name: "Basic Civil Engineering", full: "Civil & Environmental Engineering", code: "CE-101", iconType: "civil", color: "#F97316", bg: "#FFF7ED", border: "#FFEDD5", enabledCategories: ["PYQ", "Syllabus", "Notes", "Video Lectures"] },
  { id: "egved", year: 1, semester: 1, name: "Engineering Graphics (ED)", full: "Engineering Graphics & Design", code: "ME-101", iconType: "graphics", color: "#EC4899", bg: "#FDF2F8", border: "#FCE7F3", enabledCategories: ["PYQ", "Syllabus", "Notes", "Video Lectures"] },
  { id: "ac", year: 1, semester: 2, name: "Applied Chemistry", full: "Engineering Chemistry & Materials", code: "CH-102", iconType: "chemistry", color: "#10B981", bg: "#ECFDF5", border: "#D1FAE5", enabledCategories: ["PYQ", "Syllabus", "Notes", "Video Lectures"] },
  { id: "calculus", year: 1, semester: 2, name: "Calculus (Mathematics-II)", full: "Advanced Calculus & ODEs", code: "MA-102", iconType: "math", color: "#3B82F6", bg: "#EFF6FF", border: "#DBEAFE", enabledCategories: ["PYQ", "Syllabus", "Notes", "Video Lectures"] },
  { id: "em", year: 1, semester: 2, name: "Engineering Mechanics", full: "Statics, Dynamics & Mechanics", code: "ME-102", iconType: "mechanics", color: "#06B6D4", bg: "#ECFEFF", border: "#CFFAFE", enabledCategories: ["PYQ", "Syllabus", "Notes", "Video Lectures"] },
  { id: "english", year: 1, semester: 2, name: "English & Comm. Skills", full: "Professional Communication & Lab", code: "HS-102", iconType: "english", color: "#6366F1", bg: "#EEF2FF", border: "#E0E7FF", enabledCategories: ["PYQ", "Syllabus", "Notes", "Video Lectures"] },
  { id: "emf", year: 1, semester: 2, name: "Electromagnetic Fields", full: "Electromagnetic Field Theory", code: "EC-102", iconType: "physics", color: "#EF4444", bg: "#FEF2F2", border: "#FEE2E2", enabledCategories: ["PYQ", "Syllabus", "Notes", "Video Lectures"] },
  { id: "omp", year: 1, semester: 2, name: "Org. Management (OMP)", full: "Organizational Management Practices", code: "HM-102", iconType: "civil", color: "#14B8A6", bg: "#F0FDFA", border: "#CCFBF1", enabledCategories: ["PYQ", "Syllabus", "Notes", "Video Lectures"] },
];

// Clean initial resources (No fake/mock assumptions)
const SEED_RESOURCES = [];

function uid() {
  return "res_" + Math.random().toString(36).slice(2, 9) + "_" + Date.now().toString(36).slice(-4);
}

// Storage helpers with fallback to localStorage
async function loadKey(key, fallback) {
  try {
    if (typeof window !== "undefined" && window.storage) {
      const r = await window.storage.get(key, true);
      return r ? JSON.parse(r.value) : fallback;
    } else if (typeof localStorage !== "undefined") {
      const local = localStorage.getItem(key);
      return local ? JSON.parse(local) : fallback;
    }
  } catch (e) {
    console.warn("Storage load error:", e);
  }
  return fallback;
}

async function saveKey(key, value) {
  try {
    if (typeof window !== "undefined" && window.storage) {
      await window.storage.set(key, JSON.stringify(value), true);
      return true;
    } else if (typeof localStorage !== "undefined") {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    }
  } catch (e) {
    console.warn("Storage save error:", e);
  }
  return false;
}

// Subject Icon Component
function SubjectIcon({ type, size = 20, color }) {
  switch (type) {
    case "math":
      return <Calculator size={size} color={color} />;
    case "physics":
      return <Atom size={size} color={color} />;
    case "electrical":
      return <Cpu size={size} color={color} />;
    case "code":
      return <Code2 size={size} color={color} />;
    case "chemistry":
      return <Sparkles size={size} color={color} />;
    case "mechanics":
      return <Zap size={size} color={color} />;
    case "civil":
      return <Folder size={size} color={color} />;
    case "graphics":
      return <Layers size={size} color={color} />;
    case "english":
      return <BookOpen size={size} color={color} />;
    default:
      return <BookOpen size={size} color={color} />;
  }
}

// Keeps every subject's card color consistent with its icon type —
// used both for the original seed data and any subject added later via Admin,
// so newly-added subjects never look visually different from the original ones.
const ICON_COLOR_MAP = {
  math: { color: "#3B82F6", bg: "#EFF6FF", border: "#DBEAFE" },
  physics: { color: "#EF4444", bg: "#FEF2F2", border: "#FEE2E2" },
  electrical: { color: "#F59E0B", bg: "#FFFBEB", border: "#FEF3C7" },
  code: { color: "#8B5CF6", bg: "#F5F3FF", border: "#EDE9FE" },
  civil: { color: "#F97316", bg: "#FFF7ED", border: "#FFEDD5" },
  graphics: { color: "#EC4899", bg: "#FDF2F8", border: "#FCE7F3" },
  chemistry: { color: "#10B981", bg: "#ECFDF5", border: "#D1FAE5" },
  mechanics: { color: "#06B6D4", bg: "#ECFEFF", border: "#CFFAFE" },
  english: { color: "#6366F1", bg: "#EEF2FF", border: "#E0E7FF" },
};
function colorsForIconType(iconType) {
  return ICON_COLOR_MAP[iconType] || { color: TEAL, bg: TEAL_LIGHT, border: TEAL_BORDER };
}

// Category Icon Helper
function CategoryIcon({ category, size = 18, color }) {
  switch (category) {
    case "PYQ":
      return <FileText size={size} color={color || "#3B82F6"} />;
    case "Syllabus":
      return <BookOpen size={size} color={color || "#10B981"} />;
    case "Notes":
      return <FileCheck size={size} color={color || TEAL} />;
    case "Video Lectures":
    case "Video":
      return <Play size={size} color={color || "#EF4444"} />;
    default:
      return <FileText size={size} color={color || TEAL} />;
  }
}

// ==========================================
// Main Component
// ==========================================
export default function IpsaHub() {
  const [subjects, setSubjects] = useState([]);
  const [resources, setResources] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const [view, setView] = useState("home"); // home | semesters | subjects | resources | requests | about | admin | subjectDetail
  const [semFilter, setSemFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [activeSubjectId, setActiveSubjectId] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Admin state
  const [authed, setAuthed] = useState(false);
  const [pwInput, setPwInput] = useState("");
  const [adminTab, setAdminTab] = useState("subjects");
  const [managingSubjectId, setManagingSubjectId] = useState(null);
  const [toastMessage, setToastMessage] = useState("");

  // Request form state
  const [reqForm, setReqForm] = useState({ name: "", subject: "", type: "Notes", message: "" });
  const [reqSent, setReqSent] = useState(false);
  const isPopState = useRef(false);

  useEffect(() => {
    const handlePopState = (event) => {
      if (event.state?.view) {
        isPopState.current = true;
        setView(event.state.view);

        if (event.state.semFilter !== undefined) {
          setSemFilter(event.state.semFilter);
        }

        if (event.state.activeSubjectId !== undefined) {
          setActiveSubjectId(event.state.activeSubjectId);
        }
      } else {
        isPopState.current = true;
        setView("home");
      }
    };

    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, []);

  useEffect(() => {
    window.history.replaceState(
      {
        view: "home",
        semFilter: "all",
        activeSubjectId: null,
      },
      "",
      window.location.href
    );
  }, []);



  // Initial load and clean data migration
  useEffect(() => {
    (async () => {
      const { data: supabaseSubjects, error: subjectsError } = await supabase
        .from("subjects")
        .select("*")
        .order("id");

      if (subjectsError) {
        console.error("Supabase subjects load error:", subjectsError);
      }

      const { data: supabaseCategories, error: categoriesError } = await supabase
        .from("subject_categories")
        .select("*");

      if (categoriesError) {
        console.error("Supabase categories load error:", categoriesError);
      }

      let subs = supabaseSubjects || [];
      const { data: supabaseResources, error: resourcesError } = await supabase
        .from("resources")
        .select("*")
        .order("id");

      if (resourcesError) {
        console.error("Supabase resources load error:", resourcesError);
      }

      let res = (supabaseResources || []).map((r) => ({
        id: r.id,
        subjectId: r.subject_id,
        type:
          r.category === "pyq"
            ? "PYQ"
            : r.category === "syllabus"
              ? "Syllabus"
              : r.category === "notes"
                ? "Notes"
                : r.category === "video"
                  ? "Video Lectures"
                  : r.category,
        title: r.title,
        year: r.year_exam_session || "",
        link: r.url,
        source: r.source || "",
        description: r.description || "",
        verified: r.enabled !== false,
      }));

      const { data: supabaseRequests, error: requestsError } = await supabase
        .from("student_requests")
        .select("*")
        .order("created_at", { ascending: false });

      if (requestsError) {
        console.error("Supabase requests load error:", requestsError);
      }

      const reqs = (supabaseRequests || []).map((r) => ({
        id: r.id,
        name: r.name || "",
        subject: r.subject,
        type: r.type,
        message: r.message,
        date: r.created_at,
        resolved: r.resolved,
      }));

      // Restore frontend display properties for Supabase subjects
      const seedByCode = Object.fromEntries(
        SEED_SUBJECTS.map((s) => [s.code, s])
      );

      subs = (subs && subs.length > 0 ? subs : SEED_SUBJECTS).map((s) => {
        const original = seedByCode[s.code];

        return {
          ...s,
          year: s.year || original?.year || 1,
          full: s.description || original?.full || "",
          iconType: original?.iconType || "math",
          color: original?.color || "#3B82F6",
          bg: original?.bg || "#EFF6FF",
          border: original?.border || "#DBEAFE",
          enabledCategories:
            supabaseCategories
              ?.filter((c) => c.subject_id === s.id && c.enabled)
              .map((c) =>
                c.category === "pyq"
                  ? "PYQ"
                  : c.category === "syllabus"
                    ? "Syllabus"
                    : c.category === "notes"
                      ? "Notes"
                      : "Video Lectures"
              ) || [...RESOURCE_CATEGORIES],
        };
      });


      // Filter out old legacy mock seed resources (r1..r9 with fake titles) if present
      if (Array.isArray(res)) {
        res = res.filter((r) => {
          if (!r) return false;
          // Clean out default mock items
          const isLegacyMock = ["r1", "r2", "r3", "r4", "r5", "r6", "r7", "r8", "r9"].includes(r.id) &&
            (r.title.includes("Complete Handwritten Unit 1-5") || r.title.includes("Previous 5 Years Solved") || r.title.includes("Linear Algebra & Matrices Full"));
          return !isLegacyMock;
        }).map((r) => {
          // Normalize legacy "Video" type to "Video Lectures"
          const normalizedType = r.type === "Video" ? "Video Lectures" : r.type;
          return { ...r, type: normalizedType };
        });
      } else {
        res = [];
      }

      setSubjects(subs);
      setResources(res);
      setRequests(reqs);
      setLoading(false);
    })();
  }, []);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 3000);
  };

  const persistSubjects = async (next) => {
    try {
      const currentIds = subjects
        .filter((s) => typeof s.id === "number")
        .map((s) => s.id);

      const nextIds = next
        .filter((s) => typeof s.id === "number")
        .map((s) => s.id);

      const idsToDelete = currentIds.filter((id) => !nextIds.includes(id));

      if (idsToDelete.length > 0) {
        const { error } = await supabase
          .from("subjects")
          .delete()
          .in("id", idsToDelete);

        if (error) throw error;
      }

      for (const s of next) {
        const subjectData = {
          semester: s.semester,
          code: s.code,
          name: s.name,
          description: s.description || s.full || null,
        };
        let subjectId = s.id;

        if (typeof s.id === "number") {
          const { error } = await supabase
            .from("subjects")
            .update(subjectData)
            .eq("id", s.id);

          if (error) throw error;
        } else {
          const { data, error } = await supabase
            .from("subjects")
            .insert(subjectData)
            .select()
            .single();

          if (error) throw error;

          subjectId = data.id;
          s.id = data.id;
        }

        if (typeof s.id === "number") {
          const { error } = await supabase
            .from("subjects")
            .update(subjectData)
            .eq("id", s.id);

          if (error) throw error;
        } else {
          const { data, error } = await supabase
            .from("subjects")
            .insert(subjectData)
            .select()
            .single();

          if (error) throw error;

          s.id = data.id;
        }
      }

      setSubjects(next);
      showToast("Subjects saved to Supabase!");
    } catch (error) {
      console.error("Supabase subject save error:", error);
      showToast("Failed to save subject");
    }
  };

  const persistResources = async (next) => {
    try {
      // Remove resources that no longer exist in the current list
      const currentIds = resources
        .filter((r) => typeof r.id === "number")
        .map((r) => r.id);

      const nextIds = next
        .filter((r) => typeof r.id === "number")
        .map((r) => r.id);

      const idsToDelete = currentIds.filter((id) => !nextIds.includes(id));

      if (idsToDelete.length > 0) {
        const { error } = await supabase
          .from("resources")
          .delete()
          .in("id", idsToDelete);

        if (error) throw error;
      }

      // Save new/updated resources
      for (const r of next) {
        const category =
          r.type === "PYQ"
            ? "pyq"
            : r.type === "Syllabus"
              ? "syllabus"
              : r.type === "Notes"
                ? "notes"
                : r.type === "Video Lectures"
                  ? "video"
                  : r.type;

        const resourceData = {
          subject_id: r.subjectId,
          category,
          year_exam_session: r.year || null,
          title: r.title,
          url: r.link,
          source: r.source || null,
          description: r.description || null,
          enabled: r.verified !== false,
        };

        if (typeof r.id === "number") {
          const { error } = await supabase
            .from("resources")
            .update(resourceData)
            .eq("id", r.id);

          if (error) throw error;
        } else {
          const { data, error } = await supabase
            .from("resources")
            .insert(resourceData)
            .select()
            .single();

          if (error) throw error;

          r.id = data.id;
        }
      }

      setResources(next);
      showToast("Resource saved to Supabase!");
    } catch (error) {
      console.error("Supabase resource save error:", error);
      showToast("Failed to save resource");
    }
  };


  const persistRequests = async (next) => {
    setRequests(next);
  };

  // Find active subject from central subjects state by ID
  const activeSubject = useMemo(() => {
    if (!activeSubjectId) return null;
    return subjects.find((s) => s.id === activeSubjectId) || null;
  }, [subjects, activeSubjectId]);

  const filteredSubjects = useMemo(() => {
    const q = query.trim().toLowerCase();
    return subjects.filter((s) => {
      const matchesSem = semFilter === "all" || s.semester === Number(semFilter);
      const matchesQ = !q || s.name.toLowerCase().includes(q) || (s.full && s.full.toLowerCase().includes(q)) || (s.code && s.code.toLowerCase().includes(q));
      return matchesSem && matchesQ;
    });
  }, [subjects, semFilter, query]);

  const goSubjects = (sem) => {
    setSemFilter(sem !== undefined && sem !== null ? sem : "all");
    setView("subjects");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openSubject = (s) => {
    setActiveSubjectId(s.id);
    setView("subjectDetail");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const submitRequest = async (e) => {
    if (e && e.preventDefault) e.preventDefault();

    if (!reqForm.subject) {
      alert("Please select a subject.");
      return;
    }

    if (!reqForm.message.trim()) {
      alert("Please describe what you're looking for.");
      return;
    }

    const { error } = await supabase
      .from("student_requests")
      .insert({
        name: reqForm.name || null,
        subject: reqForm.subject,
        type: reqForm.type,
        message: reqForm.message.trim(),
        resolved: false,
      });

    if (error) {
      console.error("Supabase request submit error:", error);
      alert("Failed to submit request. Please try again.");
      return;
    }

    setReqForm({ name: "", subject: "", type: "Notes", message: "" });
    setReqSent(true);
  };

  return (
    <div className="ipsa-app-root">
      {/* Embedded Modern Styling */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Outfit:wght@500;600;700;800&display=swap');

        * {
          box-sizing: border-box;
          margin: 0;
          padding: 0;
        }

        body, .ipsa-app-root {
          font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
          background-color: ${BG_LIGHT};
          color: ${SLATE_900};
          min-height: 100vh;
          -webkit-font-smoothing: antialiased;
          overflow-x: hidden;
        }

        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes slideUp {
          from { opacity: 0; transform: translateY(14px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes floatSlow {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-6px); }
        }

        .animate-fade-in {
          animation: fadeIn 0.3s ease-out forwards;
        }

        .animate-slide-up {
          animation: slideUp 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }

        /* Scrollbar */
        ::-webkit-scrollbar {
          width: 8px;
          height: 8px;
        }
        ::-webkit-scrollbar-track {
          background: #F1F5F4;
        }
        ::-webkit-scrollbar-thumb {
          background: #C4DAD5;
          border-radius: 4px;
        }
        ::-webkit-scrollbar-thumb:hover {
          background: #9DBEB7;
        }

        .interactive-card {
          transition: all 0.22s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .interactive-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 12px 26px -4px rgba(14, 116, 101, 0.12), 0 4px 12px -2px rgba(0, 0, 0, 0.04);
          border-color: ${TEAL_BORDER} !important;
        }

        .semester-card-hover {
          transition: all 0.22s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .semester-card-hover:hover {
          transform: translateY(-3px);
          box-shadow: 0 10px 22px -2px rgba(0, 0, 0, 0.15);
        }

        .primary-btn-hover {
          transition: all 0.2s ease;
        }
        .primary-btn-hover:hover {
          background-color: ${TEAL_HOVER} !important;
          transform: translateY(-1px);
          box-shadow: 0 4px 14px rgba(14, 116, 101, 0.3);
        }

        .outline-btn-hover {
          transition: all 0.2s ease;
        }
        .outline-btn-hover:hover {
          background-color: rgba(14, 116, 101, 0.06) !important;
          border-color: ${TEAL} !important;
          color: ${TEAL} !important;
        }

        .nav-item {
          position: relative;
          cursor: pointer;
          font-weight: 500;
          font-size: 14px;
          color: ${SLATE_700};
          padding: 8px 12px;
          border-radius: 8px;
          transition: all 0.2s ease;
          text-decoration: none;
        }
        .nav-item:hover {
          color: ${TEAL};
          background-color: ${TEAL_LIGHT};
        }
        .nav-item.active {
          color: ${TEAL};
          font-weight: 600;
          background-color: ${TEAL_LIGHT};
        }

        @media (max-width: 960px) {
          .hero-content-wrapper {
            flex-direction: column !important;
            text-align: center;
            padding-top: 32px !important;
          }
          .hero-text-col {
            max-width: 100% !important;
            margin: 0 auto;
          }
          .hero-buttons {
            justify-content: center !important;
          }
          .hero-image-col {
            width: 100% !important;
            max-width: 500px !important;
            margin: 0 auto;
          }
          .hide-on-mobile {
            display: none !important;
          }
          .show-on-mobile {
            display: flex !important;
          }
          .semester-grid {
            grid-template-columns: 1fr !important;
          }
        }

        @media (min-width: 961px) {
          .show-on-mobile {
            display: none !important;
          }
        }
      `}</style>

      {/* Toast Notification */}
      {toastMessage && (
        <div style={{
          position: "fixed",
          bottom: 24,
          right: 24,
          zIndex: 9999,
          background: SLATE_900,
          color: "#fff",
          padding: "12px 20px",
          borderRadius: 12,
          boxShadow: "0 10px 25px rgba(0,0,0,0.2)",
          display: "flex",
          alignItems: "center",
          gap: 10,
          fontSize: 14,
          fontWeight: 500,
          animation: "slideUp 0.3s ease-out"
        }}>
          <CheckCircle2 size={18} color="#10B981" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Navigation Bar */}
      <nav style={{
        position: "sticky",
        top: 0,
        zIndex: 1000,
        background: "rgba(255, 255, 255, 0.96)",
        backdropFilter: "blur(12px)",
        borderBottom: `1px solid ${BORDER_LIGHT}`,
        padding: "12px 32px",
      }}>
        <div style={{
          maxWidth: 1200,
          margin: "0 auto",
          display: "flex",
          alignItems: "center",
          gap: 20,
          position: "relative"
        }}>
          {/* Logo */}
          <div
            onClick={() => { setView("home"); window.scrollTo({ top: 0, behavior: "smooth" }); }}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              cursor: "pointer",
              userSelect: "none"
            }}
          >
            <div style={{
              width: 38,
              height: 38,
              borderRadius: 10,
              background: TEAL_LIGHT,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              border: `1px solid ${TEAL_BORDER}`
            }}>
              <BookOpen size={22} color={TEAL} strokeWidth={2.4} />
            </div>
            <span style={{
              fontFamily: "'Outfit', sans-serif",
              fontWeight: 800,
              fontSize: 21,
              letterSpacing: "-0.02em",
              color: SLATE_900
            }}>
              IPSA HUB
            </span>
          </div>

          {/* Centered Search — longer, and now the primary way to find a subject */}
          <div className="hide-on-mobile" style={{
            position: "absolute",
            left: "50%",
            transform: "translateX(-50%)",
            width: "100%",
            maxWidth: 420,
            display: "flex",
            justifyContent: "center",
            paddingRight: 90
          }}>
            <div style={{ position: "relative", width: "100%" }}>
              <Search size={15} color={SLATE_400} style={{ position: "absolute", left: 16, top: 12 }} />
              <input
                type="text"
                placeholder="Search a subject or code…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") setView("subjects");
                }}
                style={{
                  fontFamily: "'Plus Jakarta Sans', sans-serif",
                  fontSize: 14,
                  padding: "10px 16px 10px 40px",
                  borderRadius: 999,
                  border: `1px solid #E2E8F0`,
                  background: "#F1F5F4",
                  color: SLATE_900,
                  width: "100%",
                  outline: "none",
                  transition: "all 0.2s ease",
                  boxSizing: "border-box"
                }}
                onFocus={(e) => {
                  e.target.style.background = "#fff";
                  e.target.style.borderColor = TEAL;
                  e.target.style.boxShadow = "0 0 0 3px rgba(14,116,101,0.12)";
                }}
                onBlur={(e) => {
                  if (!e.target.value) {
                    e.target.style.background = "#F1F5F4";
                    e.target.style.borderColor = "#E2E8F0";
                    e.target.style.boxShadow = "none";
                  }
                }}
              />
            </div>
          </div>

          {/* Right side: minimal nav + admin */}
          <div className="hide-on-mobile" style={{ display: "flex", alignItems: "center", gap: 18, marginLeft: "auto" }}>
            {[
              { id: "home", label: "Home" },
              { id: "requests", label: "Requests" },
              { id: "about", label: "About" },
            ].map((item) => (
              <span
                key={item.id}
                onClick={() => { setView(item.id); setSemFilter("all"); }}
                className={`nav-item ${view === item.id ? "active" : ""}`}
              >
                {item.label}
              </span>
            ))}

            <button
              onClick={() => setView("admin")}
              className="primary-btn-hover"
              style={{
                fontFamily: "'Plus Jakarta Sans', sans-serif",
                fontSize: 13.5,
                fontWeight: 600,
                padding: "9px 20px",
                borderRadius: 999,
                cursor: "pointer",
                border: "none",
                background: TEAL,
                color: "#FFFFFF",
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                whiteSpace: "nowrap"
              }}
            >
              <Lock size={13} strokeWidth={2.4} />
              <span>{authed ? "Admin Portal" : "Login"}</span>
            </button>
          </div>

          {/* Mobile Menu Toggle Button */}
          <div className="show-on-mobile" style={{ display: "none", alignItems: "center", gap: 10, marginLeft: "auto" }}>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              style={{
                background: "transparent",
                border: `1px solid ${BORDER_LIGHT}`,
                borderRadius: 8,
                padding: 8,
                cursor: "pointer",
                color: SLATE_900
              }}
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu Drawer */}
        {mobileMenuOpen && (
          <div className="show-on-mobile animate-slide-up" style={{
            display: "none",
            flexDirection: "column",
            gap: 8,
            padding: "16px 0 8px",
            borderTop: `1px solid ${BORDER_LIGHT}`,
            marginTop: 12
          }}>
            <div style={{ position: "relative", marginBottom: 8 }}>
              <Search size={16} color={SLATE_400} style={{ position: "absolute", left: 14, top: 12 }} />
              <input
                type="text"
                placeholder="Search a subject or code…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    setView("subjects");
                    setMobileMenuOpen(false);
                  }
                }}
                style={{
                  width: "100%",
                  padding: "10px 14px 10px 38px",
                  borderRadius: 10,
                  border: `1px solid ${BORDER_LIGHT}`,
                  fontSize: 14,
                  outline: "none",
                  boxSizing: "border-box"
                }}
              />
            </div>
            {[
              { id: "home", label: "Home" },
              { id: "requests", label: "Requests" },
              { id: "about", label: "About" },
            ].map((item) => (
              <div
                key={item.id}
                onClick={() => {
                  setView(item.id);
                  setSemFilter("all");
                  setMobileMenuOpen(false);
                }}
                style={{
                  padding: "10px 14px",
                  borderRadius: 8,
                  fontWeight: 600,
                  fontSize: 15,
                  cursor: "pointer",
                  background: view === item.id ? TEAL_LIGHT : "transparent",
                  color: view === item.id ? TEAL : SLATE_900
                }}
              >
                {item.label}
              </div>
            ))}
            <button
              onClick={() => { setView("admin"); setMobileMenuOpen(false); }}
              style={{
                marginTop: 8,
                padding: "12px",
                borderRadius: 10,
                background: TEAL,
                color: "#fff",
                border: "none",
                fontWeight: 600,
                fontSize: 14,
                cursor: "pointer"
              }}
            >
              {authed ? "Open Admin Portal" : "Login / Admin"}
            </button>
          </div>
        )}
      </nav>

      {/* Main View Router */}
      <main style={{ maxWidth: 1200, margin: "0 auto", padding: "0 24px 80px" }}>
        {loading ? (
          <div style={{ textAlign: "center", padding: "100px 0", color: SLATE_500 }}>
            <RefreshCw size={28} className="animate-float" style={{ margin: "0 auto 12px", color: TEAL }} />
            <p style={{ fontWeight: 500 }}>Loading IPSA HUB resources...</p>
          </div>
        ) : (
          <>
            {view === "home" && (
              <HomeView
                subjects={subjects}
                goSubjects={goSubjects}
                openSubject={openSubject}
                setView={setView}
              />
            )}

            {view === "semesters" && (
              <SemestersView
                subjects={subjects}
                goSubjects={goSubjects}
                openSubject={openSubject}
              />
            )}

            {view === "subjects" && (
              <SubjectsCatalogView
                subjects={filteredSubjects}
                semFilter={semFilter}
                setSemFilter={setSemFilter}
                query={query}
                setQuery={setQuery}
                openSubject={openSubject}
              />
            )}

            {view === "subjectDetail" && activeSubject && (
              <SubjectDetailView
                subject={activeSubject}
                resources={resources.filter((r) => r.subjectId === activeSubject.id)}
                onBack={() => setView("subjects")}
                onOpenRequest={() => {
                  setReqForm((prev) => ({ ...prev, subject: activeSubject.name }));
                  setView("requests");
                }}
              />
            )}

            {view === "resources" && (
              <GlobalResourcesView
                subjects={subjects}
                resources={resources}
                openSubject={openSubject}
              />
            )}

            {view === "requests" && (
              <RequestsPortalView
                subjects={subjects}
                reqForm={reqForm}
                setReqForm={setReqForm}
                submitRequest={submitRequest}
                reqSent={reqSent}
                setReqSent={setReqSent}
              />
            )}

            {view === "about" && <AboutDeskView setView={setView} />}

            {view === "admin" && (
              <AdminDashboardView
                authed={authed}
                pwInput={pwInput}
                setPwInput={setPwInput}
                setAuthed={setAuthed}
                subjects={subjects}
                resources={resources}
                requests={requests}
                persistSubjects={persistSubjects}
                persistResources={persistResources}
                persistRequests={persistRequests}
                adminTab={adminTab}
                setAdminTab={setAdminTab}
                managingSubjectId={managingSubjectId}
                setManagingSubjectId={setManagingSubjectId}
                showToast={showToast}
              />
            )}
          </>
        )}
      </main>

      {/* Footer */}
      <footer style={{
        background: "#FFFFFF",
        borderTop: `1px solid ${BORDER_LIGHT}`,
        padding: "40px 24px 32px",
      }}>
        <div style={{
          maxWidth: 1200,
          margin: "0 auto",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 20
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <BookOpen size={20} color={TEAL} />
            <span style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: 16 }}>
              IPSA HUB
            </span>
            <span style={{ color: "#475569", fontSize: 13, marginLeft: 8 }}>
              © {new Date().getFullYear()} IPSA HUB · Owned & developed by{" "}
              <a
                href="https://github.com/krishnaashere"
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  color: SLATE_700,
                  fontWeight: 700,
                  textDecoration: "none",
                }}
              >
                Krishna Patel ↗
              </a>
            </span>
          </div>

          <div style={{ display: "flex", gap: 20, fontSize: 13, color: SLATE_500, fontWeight: 500 }}>
            <span onClick={() => setView("home")} style={{ cursor: "pointer" }}>Home</span>
            <span onClick={() => setView("subjects")} style={{ cursor: "pointer" }}>Subjects</span>
            <span onClick={() => setView("resources")} style={{ cursor: "pointer" }}>Resources</span>
            <span onClick={() => setView("requests")} style={{ cursor: "pointer" }}>Request Material</span>
            <span onClick={() => setView("admin")} style={{ cursor: "pointer" }}>Admin Portal</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

// ==========================================
// 1. HOME VIEW
// ==========================================
function HomeView({ subjects, goSubjects, openSubject, setView }) {
  const sem1Count = subjects.filter((s) => s.semester === 1).length;
  const sem2Count = subjects.filter((s) => s.semester === 2).length;

  return (
    <div className="animate-fade-in">
      {/* Hero Section */}
      <section className="hero-content-wrapper" style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "56px 0 48px",
        gap: 40,
        position: "relative"
      }}>
        {/* Left Hero Column */}
        <div className="hero-text-col" style={{ flex: "1 1 480px", maxWidth: 540 }}>
          {/* Eyebrow Tag */}
          <div style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            marginBottom: 16
          }}>
            <p style={{
              color: TEAL,
              fontWeight: 700,
              fontSize: 14.5,
              letterSpacing: "0.02em",
              margin: 0
            }}>
              Organized · Direct · Reliable
            </p>
          </div>

          {/* Main Headline */}
          <h1 style={{
            fontFamily: "'Outfit', 'Plus Jakarta Sans', sans-serif",
            fontSize: "clamp(38px, 5vw, 54px)",
            lineHeight: 1.1,
            fontWeight: 800,
            letterSpacing: "-0.03em",
            color: SLATE_900,
            marginBottom: 20
          }}>
            Everything You Need,<br />
            All in <span style={{ color: TEAL }}>One Place.</span>
          </h1>

          {/* Subtitle */}
          <p style={{
            color: SLATE_500,
            fontSize: "clamp(15px, 2vw, 17px)",
            lineHeight: 1.6,
            fontWeight: 400,
            marginBottom: 32,
            maxWidth: 490
          }}>
            Find the study resources you actually need — from PYQs and syllabus to notes and video lectures, organized subject by subject.
          </p>

          {/* CTA Buttons */}
          <div className="hero-buttons" style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
            <button
              onClick={() => goSubjects(null)}
              className="primary-btn-hover"
              style={{
                fontFamily: "'Plus Jakarta Sans', sans-serif",
                fontSize: 15,
                fontWeight: 600,
                padding: "13px 28px",
                borderRadius: 999,
                cursor: "pointer",
                border: "none",
                background: TEAL,
                color: "#FFFFFF",
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                boxShadow: "0 4px 14px rgba(14, 116, 101, 0.25)"
              }}
            >
              <span>Explore Subjects</span>
              <ArrowRight size={16} />
            </button>

            <button
              onClick={() => {
                document.getElementById("find-by-semester")?.scrollIntoView({ behavior: "smooth" });
              }}
              className="outline-btn-hover"
              style={{
                fontFamily: "'Plus Jakarta Sans', sans-serif",
                fontSize: 15,
                fontWeight: 600,
                padding: "13px 26px",
                borderRadius: 999,
                cursor: "pointer",
                border: `1.5px solid ${BORDER_LIGHT}`,
                background: "#FFFFFF",
                color: SLATE_700,
                display: "inline-flex",
                alignItems: "center",
                gap: 8
              }}
            >
              <span>Select Semester</span>
            </button>
          </div>

          {/* Premium Resource Category Strip */}
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(115px, 1fr))",
            gap: 12,
            marginTop: 32,
            maxWidth: 540
          }}>
            {/* PYQ */}
            <div style={{
              background: "#FFFFFF",
              border: `1px solid ${BORDER_LIGHT}`,
              borderRadius: 14,
              padding: "10px 12px",
              display: "flex",
              alignItems: "center",
              gap: 10,
              boxShadow: "0 2px 8px rgba(0,0,0,0.02)"
            }}>
              <div style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                background: "#ECFDF5",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0
              }}>
                <FileText size={18} color="#10B981" strokeWidth={2.4} />
              </div>
              <div>
                <div style={{ fontWeight: 800, fontSize: 13, color: SLATE_900, lineHeight: 1.2 }}>PYQs</div>
                <div style={{ fontSize: 11, color: SLATE_500, lineHeight: 1.2, marginTop: 2 }}>Previous year papers</div>
              </div>
            </div>

            {/* Syllabus */}
            <div style={{
              background: "#FFFFFF",
              border: `1px solid ${BORDER_LIGHT}`,
              borderRadius: 14,
              padding: "10px 12px",
              display: "flex",
              alignItems: "center",
              gap: 10,
              boxShadow: "0 2px 8px rgba(0,0,0,0.02)"
            }}>
              <div style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                background: "#EFF6FF",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0
              }}>
                <BookOpen size={18} color="#3B82F6" strokeWidth={2.4} />
              </div>
              <div>
                <div style={{ fontWeight: 800, fontSize: 13, color: SLATE_900, lineHeight: 1.2 }}>Syllabus</div>
                <div style={{ fontSize: 11, color: SLATE_500, lineHeight: 1.2, marginTop: 2 }}>Complete syllabus</div>
              </div>
            </div>

            {/* Notes */}
            <div style={{
              background: "#FFFFFF",
              border: `1px solid ${BORDER_LIGHT}`,
              borderRadius: 14,
              padding: "10px 12px",
              display: "flex",
              alignItems: "center",
              gap: 10,
              boxShadow: "0 2px 8px rgba(0,0,0,0.02)"
            }}>
              <div style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                background: "#F5F3FF",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0
              }}>
                <FileCheck size={18} color="#8B5CF6" strokeWidth={2.4} />
              </div>
              <div>
                <div style={{ fontWeight: 800, fontSize: 13, color: SLATE_900, lineHeight: 1.2 }}>Notes</div>
                <div style={{ fontSize: 11, color: SLATE_500, lineHeight: 1.2, marginTop: 2 }}>Study notes & materials</div>
              </div>
            </div>

            {/* Video Lectures */}
            <div style={{
              background: "#FFFFFF",
              border: `1px solid ${BORDER_LIGHT}`,
              borderRadius: 14,
              padding: "10px 12px",
              display: "flex",
              alignItems: "center",
              gap: 10,
              boxShadow: "0 2px 8px rgba(0,0,0,0.02)"
            }}>
              <div style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                background: "#FFF7ED",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0
              }}>
                <Play size={16} color="#F97316" fill="#F97316" style={{ marginLeft: 2 }} />
              </div>
              <div>
                <div style={{ fontWeight: 800, fontSize: 13, color: SLATE_900, lineHeight: 1.2 }}>Video Lectures</div>
                <div style={{ fontSize: 11, color: SLATE_500, lineHeight: 1.2, marginTop: 2 }}>Curated video lectures</div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Hero Column: Dynamic Subjects Visual */}
        <div className="hero-image-col" style={{
          flex: "1 1 460px",
          display: "flex",
          justifyContent: "center",
          position: "relative"
        }}>
          {/* Ambient background glow */}
          <div style={{
            position: "absolute",
            top: -20,
            right: -20,
            width: 260,
            height: 260,
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(14, 116, 101, 0.14) 0%, rgba(255,255,255,0) 70%)",
            filter: "blur(30px)",
            zIndex: 0
          }} />

          {/* Right Hero Visual: Laptop + Floating Resource Badges */}
          <HeroStudyVisual />
        </div>
      </section>

      {/* Find Resources by Semester */}
      <section
        id="find-by-semester"
        style={{
          background: TEAL_GRADIENT,
          borderRadius: 24,
          padding: "36px 36px 40px",
          color: "#FFFFFF",
          marginBottom: 48,
          boxShadow: "0 16px 36px -8px rgba(11, 106, 91, 0.35)",
          position: "relative",
          overflow: "hidden"
        }}
      >
        <div style={{
          position: "absolute",
          right: -40,
          bottom: -40,
          opacity: 0.06,
          transform: "rotate(-15deg)"
        }}>
          <BookOpen size={280} color="#fff" />
        </div>

        <div style={{ marginBottom: 26, position: "relative", zIndex: 1 }}>
          <h2 style={{
            fontFamily: "'Outfit', sans-serif",
            fontSize: 24,
            fontWeight: 700,
            letterSpacing: "-0.01em",
            marginBottom: 4,
            color: "#FFFFFF"
          }}>
            Find Resources by Semester
          </h2>
          <p style={{
            color: "rgba(255, 255, 255, 0.85)",
            fontSize: 14,
            fontWeight: 400
          }}>
            Choose a semester to explore configured subjects and materials
          </p>
        </div>

        <div className="semester-grid" style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
          gap: 18,
          position: "relative",
          zIndex: 1
        }}>
          {/* Semester 1 Card */}
          <div
            onClick={() => goSubjects(1)}
            className="semester-card-hover"
            style={{
              background: "#FFFFFF",
              color: SLATE_900,
              borderRadius: 16,
              padding: "22px 24px",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: 16,
            }}
          >
            <div style={{
              width: 48,
              height: 48,
              borderRadius: 12,
              background: TEAL_LIGHT,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0
            }}>
              <FileText size={24} color={TEAL} strokeWidth={2.2} />
            </div>
            <div style={{ flex: 1 }}>
              <h3 style={{
                fontFamily: "'Outfit', sans-serif",
                fontSize: 17,
                fontWeight: 700,
                margin: 0,
                color: SLATE_900
              }}>
                Semester 1
              </h3>
              <p style={{ fontSize: 13, color: SLATE_500, margin: "2px 0 6px" }}>
                {sem1Count} Configured Subjects
              </p>
              <div style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 4,
                color: TEAL,
                fontSize: 13.5,
                fontWeight: 700
              }}>
                <span>Explore</span>
                <ArrowRight size={14} />
              </div>
            </div>
          </div>

          {/* Semester 2 Card */}
          <div
            onClick={() => goSubjects(2)}
            className="semester-card-hover"
            style={{
              background: "#FFFFFF",
              color: SLATE_900,
              borderRadius: 16,
              padding: "22px 24px",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: 16,
            }}
          >
            <div style={{
              width: 48,
              height: 48,
              borderRadius: 12,
              background: TEAL_LIGHT,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0
            }}>
              <FileText size={24} color={TEAL} strokeWidth={2.2} />

            </div>
            <div style={{ flex: 1 }}>
              <h3 style={{
                fontFamily: "'Outfit', sans-serif",
                fontSize: 17,
                fontWeight: 700,
                margin: 0,
                color: SLATE_900
              }}>
                Semester 2
              </h3>
              <p style={{ fontSize: 13, color: SLATE_500, margin: "2px 0 6px" }}>
                {sem2Count} Configured Subjects
              </p>
              <div style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 4,
                color: TEAL,
                fontSize: 13.5,
                fontWeight: 700
              }}>
                <span>Explore</span>
                <ArrowRight size={14} />
              </div>
            </div>
          </div>

          {/* More Semesters Card */}
          <div
            onClick={() => setView("semesters")}
            className="semester-card-hover"
            style={{
              background: "#FFFFFF",
              color: SLATE_900,
              borderRadius: 16,
              padding: "22px 24px",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: 16,
            }}
          >
            <div style={{
              width: 48,
              height: 48,
              borderRadius: 12,
              background: "#F3F4F6",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0
            }}>
              <Hourglass size={24} color={SLATE_500} strokeWidth={2.2} />
            </div>
            <div style={{ flex: 1 }}>
              <h3 style={{
                fontFamily: "'Outfit', sans-serif",
                fontSize: 17,
                fontWeight: 700,
                margin: 0,
                color: SLATE_900
              }}>
                More Semesters
              </h3>
              <p style={{ fontSize: 13, color: SLATE_400, margin: "2px 0 6px" }}>
                Semester 3 to 8
              </p>
              <div style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 4,
                color: SLATE_500,
                fontSize: 13,
                fontWeight: 600
              }}>
                <span>View Roadmap</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Top Subjects Grid */}
      <section style={{ marginBottom: 56 }}>
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 20
        }}>
          <div>
            <h2 style={{
              fontFamily: "'Outfit', sans-serif",
              fontSize: 22,
              fontWeight: 700,
              color: SLATE_900,
              margin: 0
            }}>
              Configured Subjects
            </h2>
          </div>
          <span
            onClick={() => goSubjects(null)}
            style={{
              color: TEAL,
              fontSize: 14,
              fontWeight: 700,
              cursor: "pointer",
              display: "inline-flex",
              alignItems: "center",
              gap: 4
            }}
          >
            <span>View All ({subjects.length})</span>
            <ArrowRight size={15} />
          </span>
        </div>

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
          gap: 18
        }}>
          {subjects.slice(0, 4).map((subject) => (
            <TopSubjectCard
              key={subject.id}
              subject={subject}
              onClick={() => openSubject(subject)}
            />
          ))}
        </div>
      </section>

      {/* Honest Feature Highlights Banner */}
      <section style={{
        background: "#FFFFFF",
        border: `1px solid ${BORDER_LIGHT}`,
        borderRadius: 20,
        padding: "28px 32px",
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
        gap: 24
      }}>
        <div style={{ display: "flex", alignItems: "flex-start", gap: 14 }}>
          <div style={{ padding: 10, borderRadius: 10, background: TEAL_LIGHT }}>
            <FileCheck size={22} color={TEAL} />
          </div>
          <div>
            <h4 style={{ fontWeight: 700, fontSize: 15, marginBottom: 2 }}>Subject-Wise Structure</h4>
            <p style={{ fontSize: 13, color: SLATE_500 }}>Resources strictly categorized per subject and semester.</p>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "flex-start", gap: 14 }}>
          <div style={{ padding: 10, borderRadius: 10, background: "#EFF6FF" }}>
            <FileText size={22} color="#3B82F6" />
          </div>
          <div>
            <h4 style={{ fontWeight: 700, fontSize: 15, marginBottom: 2 }}>Previous Year Questions</h4>
            <p style={{ fontSize: 13, color: SLATE_500 }}>Actual exam papers listed with exact year and session.</p>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "flex-start", gap: 14 }}>
          <div style={{ padding: 10, borderRadius: 10, background: "#FEF2F2" }}>
            <Play size={22} color="#EF4444" />
          </div>
          <div>
            <h4 style={{ fontWeight: 700, fontSize: 15, marginBottom: 2 }}>Curated Video Links</h4>
            <p style={{ fontSize: 13, color: SLATE_500 }}>Direct YouTube lecture playlists tailored to each subject.</p>
          </div>
        </div>
      </section>
    </div>
  );
}

// Modern Right-Side Hero Visual (Inspired by Reference Image: Laptop + 4 Floating Resource Cards)
function HeroStudyVisual() {
  return (
    <div style={{
      position: "relative",
      zIndex: 1,
      width: "100%",
      maxWidth: 520,
      minHeight: 380,
      borderRadius: 24,
      background: "linear-gradient(180deg, #F8FAFA 0%, #EFF4F2 100%)",
      border: `1px solid ${BORDER_LIGHT}`,
      boxShadow: "0 20px 40px -10px rgba(0, 0, 0, 0.07), 0 1px 3px rgba(0, 0, 0, 0.04)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      overflow: "hidden",
      padding: "20px 10px"
    }}>
      {/* Background Studio Light Ambient Glow */}
      <div style={{
        position: "absolute",
        top: "15%",
        left: "20%",
        width: 300,
        height: 220,
        borderRadius: "50%",
        background: "radial-gradient(circle, rgba(14, 116, 101, 0.12) 0%, rgba(255,255,255,0) 70%)",
        filter: "blur(24px)",
        pointerEvents: "none"
      }} />

      {/* Desk Surface Horizon */}
      <div style={{
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        height: 110,
        background: "linear-gradient(180deg, rgba(255,255,255,0.7) 0%, rgba(238, 244, 242, 0.95) 100%)",
        borderTop: "1px solid rgba(226, 232, 240, 0.8)",
        zIndex: 0
      }}>
        {/* Subtle desk elements: succulent plant on left */}
        <div style={{ position: "absolute", bottom: 20, left: 24, opacity: 0.85 }}>
          <svg width="46" height="52" viewBox="0 0 46 52" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="10" y="28" width="26" height="22" rx="4" fill="#E2E8F0" stroke="#CBD5E1" strokeWidth="1" />
            <path d="M12 28 C12 18, 23 10, 23 10 C23 10, 34 18, 34 28 Z" fill="#10B981" />
            <path d="M16 28 C16 16, 23 14, 23 14 C23 14, 30 16, 30 28 Z" fill="#059669" />
            <path d="M7 28 C7 20, 16 18, 16 18 C16 18, 22 22, 22 28 Z" fill="#34D399" />
            <path d="M39 28 C39 20, 30 18, 30 18 C30 18, 24 22, 24 28 Z" fill="#34D399" />
          </svg>
        </div>

        {/* Subtle desk elements: notebook & pen on right */}
        <div style={{ position: "absolute", bottom: 18, right: 28, opacity: 0.85 }}>
          <svg width="60" height="34" viewBox="0 0 60 34" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="4" y="8" width="46" height="24" rx="3" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1" />
            <line x1="12" y1="14" x2="38" y2="14" stroke="#E2E8F0" strokeWidth="1.5" />
            <line x1="12" y1="20" x2="42" y2="20" stroke="#E2E8F0" strokeWidth="1.5" />
            <line x1="12" y1="26" x2="32" y2="26" stroke="#E2E8F0" strokeWidth="1.5" />
            {/* Pen */}
            <rect x="52" y="6" width="3.5" height="26" rx="1.75" transform="rotate(18 52 6)" fill="#475569" />
          </svg>
        </div>
      </div>

      {/* Dotted Circuit Connection Lines */}
      <svg style={{ position: "absolute", width: "100%", height: "100%", top: 0, left: 0, zIndex: 1, pointerEvents: "none" }} viewBox="0 0 500 380">
        {/* Top-Left Line (to PYQ) */}
        <path d="M 90 85 Q 160 85 200 135" fill="none" stroke="#0E7465" strokeWidth="1.8" strokeDasharray="4 5" strokeOpacity="0.45" />
        <circle cx="90" cy="85" r="3.5" fill="#10B981" />
        <circle cx="200" cy="135" r="3" fill="#0E7465" opacity="0.6" />

        {/* Bottom-Left Line (to Syllabus) */}
        <path d="M 90 275 Q 150 275 195 235" fill="none" stroke="#0E7465" strokeWidth="1.8" strokeDasharray="4 5" strokeOpacity="0.45" />
        <circle cx="90" cy="275" r="3.5" fill="#3B82F6" />
        <circle cx="195" cy="235" r="3" fill="#0E7465" opacity="0.6" />

        {/* Top-Right Line (to Notes) */}
        <path d="M 410 95 Q 340 95 300 135" fill="none" stroke="#0E7465" strokeWidth="1.8" strokeDasharray="4 5" strokeOpacity="0.45" />
        <circle cx="410" cy="95" r="3.5" fill="#8B5CF6" />
        <circle cx="300" cy="135" r="3" fill="#0E7465" opacity="0.6" />

        {/* Bottom-Right Line (to Video Lectures) */}
        <path d="M 410 275 Q 350 275 305 235" fill="none" stroke="#0E7465" strokeWidth="1.8" strokeDasharray="4 5" strokeOpacity="0.45" />
        <circle cx="410" cy="275" r="3.5" fill="#F97316" />
        <circle cx="305" cy="235" r="3" fill="#0E7465" opacity="0.6" />
      </svg>

      {/* Floating Card 1: Top-Left -> PYQ (Green Document) */}
      <div
        className="animate-float"
        style={{
          position: "absolute",
          top: 48,
          left: 42,
          zIndex: 10,
          width: 58,
          height: 58,
          borderRadius: 16,
          background: "#FFFFFF",
          border: "1px solid rgba(255, 255, 255, 0.95)",
          boxShadow: "0 12px 28px -4px rgba(0, 0, 0, 0.12), 0 4px 10px -2px rgba(0, 0, 0, 0.04)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transition: "all 0.25s ease",
          animationDuration: "4s"
        }}
      >
        <div style={{
          width: 38,
          height: 38,
          borderRadius: 10,
          background: "#ECFDF5",
          display: "flex",
          alignItems: "center",
          justifyContent: "center"
        }}>
          <FileText size={22} color="#10B981" strokeWidth={2.4} />
        </div>
      </div>

      {/* Floating Card 2: Bottom-Left -> Syllabus (Blue Open Book) */}
      <div
        className="animate-float"
        style={{
          position: "absolute",
          bottom: 60,
          left: 42,
          zIndex: 10,
          width: 58,
          height: 58,
          borderRadius: 16,
          background: "#FFFFFF",
          border: "1px solid rgba(255, 255, 255, 0.95)",
          boxShadow: "0 12px 28px -4px rgba(0, 0, 0, 0.12), 0 4px 10px -2px rgba(0, 0, 0, 0.04)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transition: "all 0.25s ease",
          animationDuration: "4.5s",
          animationDelay: "0.5s"
        }}
      >
        <div style={{
          width: 38,
          height: 38,
          borderRadius: 10,
          background: "#EFF6FF",
          display: "flex",
          alignItems: "center",
          justifyContent: "center"
        }}>
          <BookOpen size={22} color="#3B82F6" strokeWidth={2.4} />
        </div>
      </div>

      {/* Floating Card 3: Top-Right -> Notes (Purple Notepad) */}
      <div
        className="animate-float"
        style={{
          position: "absolute",
          top: 58,
          right: 42,
          zIndex: 10,
          width: 58,
          height: 58,
          borderRadius: 16,
          background: "#FFFFFF",
          border: "1px solid rgba(255, 255, 255, 0.95)",
          boxShadow: "0 12px 28px -4px rgba(0, 0, 0, 0.12), 0 4px 10px -2px rgba(0, 0, 0, 0.04)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transition: "all 0.25s ease",
          animationDuration: "4.2s",
          animationDelay: "0.8s"
        }}
      >
        <div style={{
          width: 38,
          height: 38,
          borderRadius: 10,
          background: "#F5F3FF",
          display: "flex",
          alignItems: "center",
          justifyContent: "center"
        }}>
          <FileCheck size={22} color="#8B5CF6" strokeWidth={2.4} />
        </div>
      </div>

      {/* Floating Card 4: Bottom-Right -> Video Lectures (Orange Play) */}
      <div
        className="animate-float"
        style={{
          position: "absolute",
          bottom: 60,
          right: 42,
          zIndex: 10,
          width: 58,
          height: 58,
          borderRadius: 16,
          background: "#FFFFFF",
          border: "1px solid rgba(255, 255, 255, 0.95)",
          boxShadow: "0 12px 28px -4px rgba(0, 0, 0, 0.12), 0 4px 10px -2px rgba(0, 0, 0, 0.04)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transition: "all 0.25s ease",
          animationDuration: "3.8s",
          animationDelay: "1.2s"
        }}
      >
        <div style={{
          width: 38,
          height: 38,
          borderRadius: 10,
          background: "#FFF7ED",
          display: "flex",
          alignItems: "center",
          justifyContent: "center"
        }}>
          <Play size={20} color="#F97316" fill="#F97316" style={{ marginLeft: 2 }} />
        </div>
      </div>

      {/* Center Modern Laptop */}
      <div style={{
        position: "relative",
        zIndex: 5,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        marginTop: 10
      }}>
        {/* Laptop Screen Display */}
        <div style={{
          width: 230,
          height: 152,
          background: "#0F172A",
          borderRadius: "12px 12px 0 0",
          padding: "8px 8px 0 8px",
          boxShadow: "0 18px 36px -6px rgba(15, 23, 42, 0.28)",
          position: "relative"
        }}>
          {/* Web Camera */}
          <div style={{
            position: "absolute",
            top: 4,
            left: "50%",
            transform: "translateX(-50%)",
            width: 3.5,
            height: 3.5,
            borderRadius: "50%",
            background: "#475569"
          }} />

          {/* Screen Glass Interior */}
          <div style={{
            width: "100%",
            height: 144,
            borderRadius: "6px 6px 0 0",
            background: "radial-gradient(circle at 50% 45%, #064E3B 0%, #022C22 60%, #031712 100%)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            position: "relative",
            overflow: "hidden"
          }}>
            {/* Screen glowing mesh */}
            <div style={{
              position: "absolute",
              width: 140,
              height: 140,
              borderRadius: "50%",
              background: "radial-gradient(circle, rgba(16, 185, 129, 0.3) 0%, rgba(14, 116, 101, 0.1) 50%, transparent 70%)",
              filter: "blur(14px)"
            }} />

            {/* IPSA HUB Logo on Screen */}
            <div style={{
              position: "relative",
              zIndex: 2,
              display: "flex",
              alignItems: "center",
              gap: 9
            }}>
              {/* Green Book / Cube Icon */}
              <div style={{
                width: 32,
                height: 32,
                borderRadius: 8,
                background: "rgba(16, 185, 129, 0.2)",
                border: "1.5px solid rgba(52, 211, 153, 0.6)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 0 16px rgba(16, 185, 129, 0.5)"
              }}>
                <BookOpen size={18} color="#34D399" strokeWidth={2.6} />
              </div>

              {/* Bold Title */}
              <span style={{
                fontFamily: "'Outfit', sans-serif",
                fontWeight: 800,
                fontSize: 18,
                letterSpacing: "-0.02em",
                color: "#FFFFFF",
                textShadow: "0 2px 10px rgba(0,0,0,0.5)"
              }}>
                IPSA HUB
              </span>
            </div>
          </div>
        </div>

        {/* Laptop Keyboard Base */}
        <div style={{
          width: 274,
          height: 12,
          background: "linear-gradient(180deg, #E2E8F0 0%, #94A3B8 100%)",
          borderRadius: "0 0 10px 10px",
          position: "relative",
          boxShadow: "0 8px 18px rgba(0,0,0,0.18)"
        }}>
          {/* Hinge Notch */}
          <div style={{
            position: "absolute",
            top: 0,
            left: "50%",
            transform: "translateX(-50%)",
            width: 44,
            height: 3,
            borderRadius: "0 0 3px 3px",
            background: "#64748B"
          }} />
        </div>

        {/* Laptop Contact Shadow on Desk */}
        <div style={{
          width: 250,
          height: 12,
          background: "radial-gradient(ellipse, rgba(15, 23, 42, 0.3) 0%, transparent 70%)",
          marginTop: 2,
          filter: "blur(4px)"
        }} />
      </div>
    </div>
  );
}

// Top Subject Card Component
function TopSubjectCard({ subject, onClick }) {
  return (
    <div
      onClick={onClick}
      className="interactive-card"
      style={{
        background: "#FFFFFF",
        border: `1px solid ${BORDER_LIGHT}`,
        borderRadius: 16,
        padding: "20px 22px",
        cursor: "pointer",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        minHeight: 140
      }}
    >
      <div>
        <div style={{
          width: 44,
          height: 44,
          borderRadius: 12,
          background: subject.bg || TEAL_LIGHT,
          border: `1px solid ${subject.border || TEAL_BORDER}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          marginBottom: 16
        }}>
          <SubjectIcon type={subject.iconType} size={22} color={subject.color || TEAL} />
        </div>

        <h3 style={{
          fontFamily: "'Outfit', sans-serif",
          fontSize: 16,
          fontWeight: 700,
          color: SLATE_900,
          marginBottom: 4,
          lineHeight: 1.3
        }}>
          {subject.name}
        </h3>

        {subject.full && (
          <p style={{
            fontSize: 12.5,
            color: SLATE_500,
            lineHeight: 1.4,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap"
          }}>
            {subject.full}
          </p>
        )}
      </div>

      <div style={{
        marginTop: 16,
        paddingTop: 12,
        borderTop: `1px solid #F1F5F9`,
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center"
      }}>
        <span style={{ fontSize: 12, fontWeight: 600, color: SLATE_400 }}>
          Sem {subject.semester} {subject.code ? `· ${subject.code}` : ""}
        </span>
        <span style={{ fontSize: 12.5, fontWeight: 700, color: TEAL, display: "flex", alignItems: "center", gap: 2 }}>
          View <ArrowRight size={12} />
        </span>
      </div>
    </div>
  );
}

// ==========================================
// 2. SEMESTERS VIEW
// ==========================================
function SemestersView({ subjects, goSubjects, openSubject }) {
  return (
    <div className="animate-fade-in" style={{ padding: "40px 0" }}>
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontFamily: "'Outfit', sans-serif", fontSize: 32, fontWeight: 800, color: SLATE_900, marginBottom: 8 }}>
          Explore by Semester
        </h1>
        <p style={{ color: SLATE_500, fontSize: 16 }}>
          Choose your semester to discover PYQs, syllabus copies, notes, and video lectures.
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 24 }}>
        {[1, 2].map((sem) => {
          const semSubs = subjects.filter((s) => s.semester === sem);
          return (
            <div
              key={sem}
              style={{
                background: "#FFFFFF",
                border: `1px solid ${BORDER_LIGHT}`,
                borderRadius: 20,
                padding: "28px",
                boxShadow: "0 4px 16px rgba(0,0,0,0.03)"
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div style={{ width: 44, height: 44, borderRadius: 12, background: TEAL_LIGHT, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <GraduationCap size={24} color={TEAL} />
                  </div>
                  <div>
                    <h2 style={{ fontFamily: "'Outfit', sans-serif", fontSize: 20, fontWeight: 700, margin: 0 }}>
                      Semester {sem}
                    </h2>
                    <span style={{ fontSize: 13, color: SLATE_500 }}>{semSubs.length} Subjects Configured</span>
                  </div>
                </div>
                <button
                  onClick={() => goSubjects(sem)}
                  style={{
                    padding: "8px 16px",
                    borderRadius: 999,
                    background: TEAL,
                    color: "#fff",
                    border: "none",
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: "pointer"
                  }}
                >
                  View All
                </button>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 20 }}>
                {semSubs.map((s) => (
                  <div
                    key={s.id}
                    onClick={() => openSubject(s)}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      padding: "12px 16px",
                      borderRadius: 12,
                      background: "#F8FAFC",
                      border: `1px solid #E2E8F0`,
                      cursor: "pointer",
                      transition: "all 0.2s ease"
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.borderColor = TEAL)}
                    onMouseLeave={(e) => (e.currentTarget.style.borderColor = "#E2E8F0")}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <SubjectIcon type={s.iconType} size={17} color={s.color || TEAL} />
                      <span style={{ fontWeight: 600, fontSize: 14 }}>{s.name}</span>
                    </div>
                    <ArrowRight size={14} color={SLATE_400} />
                  </div>
                ))}
              </div>
            </div>
          );
        })}

        {/* Coming Soon Semesters */}
        <div style={{
          background: "#FFFFFF",
          border: `1px dashed ${BORDER_LIGHT}`,
          borderRadius: 20,
          padding: "28px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          textAlign: "center"
        }}>
          <div style={{ width: 54, height: 54, borderRadius: 16, background: "#F3F4F6", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 14 }}>
            <Hourglass size={28} color={SLATE_400} />
          </div>
          <h2 style={{ fontFamily: "'Outfit', sans-serif", fontSize: 20, fontWeight: 700, marginBottom: 6 }}>
            Semester 3 to 8
          </h2>
          <p style={{ color: SLATE_500, fontSize: 14, maxWidth: 280, marginBottom: 18 }}>
            Branch-specific subject archives (CSE, IT, EC, ME, CE) are being organized.
          </p>
          <span style={{ fontSize: 12.5, fontWeight: 600, color: TEAL, background: TEAL_LIGHT, padding: "6px 14px", borderRadius: 999 }}>
            In preparation
          </span>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 3. SUBJECTS CATALOG VIEW
// ==========================================
function SubjectsCatalogView({ subjects, semFilter, setSemFilter, query, setQuery, openSubject }) {
  return (
    <div className="animate-fade-in" style={{ padding: "40px 0" }}>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontFamily: "'Outfit', sans-serif", fontSize: 32, fontWeight: 800, color: SLATE_900, marginBottom: 8 }}>
          Subjects Directory
        </h1>
        <p style={{ color: SLATE_500, fontSize: 15 }}>
          Browse all configured engineering subjects, syllabus blueprints, past exam papers, and video lectures.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div style={{
        display: "flex",
        gap: 12,
        marginBottom: 28,
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "space-between"
      }}>
        <div style={{ display: "flex", gap: 8, background: "#EAEFED", padding: 4, borderRadius: 999 }}>
          {[
            { id: "all", label: "All Subjects" },
            { id: 1, label: "Semester 1" },
            { id: 2, label: "Semester 2" },
          ].map((tab) => {
            const active = semFilter === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setSemFilter(tab.id)}
                style={{
                  fontFamily: "'Plus Jakarta Sans', sans-serif",
                  padding: "8px 18px",
                  borderRadius: 999,
                  border: "none",
                  fontSize: 13.5,
                  fontWeight: active ? 700 : 500,
                  cursor: "pointer",
                  background: active ? TEAL : "transparent",
                  color: active ? "#FFFFFF" : SLATE_700,
                  transition: "all 0.2s ease"
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div style={{ position: "relative", minWidth: 260, flex: "1 1 240px", maxWidth: 360 }}>
          <Search size={16} color={SLATE_400} style={{ position: "absolute", left: 14, top: 12 }} />
          <input
            type="text"
            placeholder="Search by name or code..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{
              width: "100%",
              padding: "10px 14px 10px 38px",
              borderRadius: 999,
              border: `1px solid ${BORDER_LIGHT}`,
              background: "#FFFFFF",
              fontSize: 14,
              outline: "none"
            }}
          />
          {query && (
            <X
              size={16}
              color={SLATE_400}
              onClick={() => setQuery("")}
              style={{ position: "absolute", right: 12, top: 12, cursor: "pointer" }}
            />
          )}
        </div>
      </div>

      {subjects.length === 0 ? (
        <div style={{
          textAlign: "center",
          padding: "60px 20px",
          background: "#FFFFFF",
          borderRadius: 20,
          border: `1px dashed ${BORDER_LIGHT}`
        }}>
          <Folder size={40} color={SLATE_400} style={{ margin: "0 auto 12px" }} />
          <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 6 }}>No subjects found</h3>
          <p style={{ color: SLATE_500, fontSize: 14, marginBottom: 16 }}>
            No subjects matched your filter criteria "{query}".
          </p>
          <button
            onClick={() => { setQuery(""); setSemFilter("all"); }}
            style={{
              padding: "8px 18px",
              borderRadius: 999,
              background: TEAL_LIGHT,
              color: TEAL,
              border: `1px solid ${TEAL_BORDER}`,
              fontWeight: 600,
              fontSize: 13.5,
              cursor: "pointer"
            }}
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
          gap: 18
        }}>
          {subjects.map((subject) => (
            <TopSubjectCard
              key={subject.id}
              subject={subject}
              onClick={() => openSubject(subject)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// ==========================================
// 4. STUDENT SUBJECT DETAIL VIEW
// ==========================================
function SubjectDetailView({ subject, resources, onBack, onOpenRequest }) {
  // Enabled categories configured by Admin for this subject
  const enabledCategories = useMemo(() => {
    const raw = subject.enabledCategories || RESOURCE_CATEGORIES;
    return raw.filter((cat) => RESOURCE_CATEGORIES.includes(cat));
  }, [subject]);

  const [activeTab, setActiveTab] = useState("All");

  // Keep active tab valid if categories change
  useEffect(() => {
    if (activeTab !== "All" && !enabledCategories.includes(activeTab)) {
      setActiveTab("All");
    }
  }, [enabledCategories, activeTab]);

  // Filter resources strictly for this subject and active tab
  const filteredResources = useMemo(() => {
    // Only include resources in enabled categories
    const validSubjectResources = resources.filter((r) => enabledCategories.includes(r.type));
    if (activeTab === "All") return validSubjectResources;
    return validSubjectResources.filter((r) => r.type === activeTab);
  }, [resources, activeTab, enabledCategories]);

  // Tab count helper
  const getCategoryCount = (cat) => {
    return resources.filter((r) => r.type === cat).length;
  };

  return (
    <div className="animate-fade-in" style={{ padding: "36px 0", maxWidth: 940, margin: "0 auto" }}>
      {/* Back Button */}
      <button
        onClick={onBack}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 6,
          color: TEAL,
          fontSize: 14,
          fontWeight: 700,
          cursor: "pointer",
          border: "none",
          background: "transparent",
          marginBottom: 20
        }}
      >
        <ChevronLeft size={18} />
        <span>Back to subjects</span>
      </button>

      {/* Subject Header Card */}
      <div style={{
        background: "#FFFFFF",
        border: `1px solid ${BORDER_LIGHT}`,
        borderRadius: 20,
        padding: "32px",
        marginBottom: 28,
        boxShadow: "0 4px 20px rgba(0,0,0,0.03)",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "flex-start",
        flexWrap: "wrap",
        gap: 20
      }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
            <span style={{
              background: subject.bg || TEAL_LIGHT,
              color: subject.color || TEAL,
              padding: "4px 12px",
              borderRadius: 999,
              fontSize: 12,
              fontWeight: 700
            }}>
              Semester {subject.semester}
            </span>
            {subject.code && (
              <span style={{
                background: "#F3F4F6",
                color: SLATE_700,
                padding: "4px 10px",
                borderRadius: 6,
                fontSize: 12,
                fontWeight: 600
              }}>
                {subject.code}
              </span>
            )}
          </div>
          <h1 style={{
            fontFamily: "'Outfit', sans-serif",
            fontSize: "clamp(24px, 4vw, 32px)",
            fontWeight: 800,
            color: SLATE_900,
            marginBottom: 6
          }}>
            {subject.name}
          </h1>
          {subject.full && (
            <p style={{ color: SLATE_500, fontSize: 16, lineHeight: 1.5 }}>
              {subject.full}
            </p>
          )}
        </div>

        <button
          onClick={onOpenRequest}
          style={{
            padding: "10px 18px",
            borderRadius: 999,
            background: TEAL_LIGHT,
            color: TEAL,
            border: `1px solid ${TEAL_BORDER}`,
            fontSize: 13.5,
            fontWeight: 700,
            cursor: "pointer",
            display: "inline-flex",
            alignItems: "center",
            gap: 6
          }}
        >
          <MessageSquare size={15} />
          <span>Request Material</span>
        </button>
      </div>

      {/* Resource Category Navigation Tabs (Shows ONLY Enabled Categories) */}
      {enabledCategories.length === 0 ? (
        <div style={{
          background: "#FFFFFF",
          border: `1px dashed ${BORDER_LIGHT}`,
          borderRadius: 16,
          padding: "40px 24px",
          textAlign: "center"
        }}>
          <p style={{ color: SLATE_500, fontSize: 14 }}>
            Resource categories for {subject.name} are currently being organized.
          </p>
        </div>
      ) : (
        <>
          <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
            {enabledCategories.length > 1 && (
              <button
                onClick={() => setActiveTab("All")}
                style={{
                  fontFamily: "'Plus Jakarta Sans', sans-serif",
                  padding: "8px 16px",
                  borderRadius: 999,
                  border: `1px solid ${activeTab === "All" ? TEAL : BORDER_LIGHT}`,
                  background: activeTab === "All" ? TEAL : "#FFFFFF",
                  color: activeTab === "All" ? "#FFFFFF" : SLATE_700,
                  fontSize: 13.5,
                  fontWeight: activeTab === "All" ? 700 : 500,
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6
                }}
              >
                <span>All Active</span>
                <span style={{
                  fontSize: 11,
                  padding: "2px 6px",
                  borderRadius: 999,
                  background: activeTab === "All" ? "rgba(255,255,255,0.25)" : "#F1F5F4",
                  color: activeTab === "All" ? "#fff" : SLATE_500
                }}>
                  {resources.filter((r) => enabledCategories.includes(r.type)).length}
                </span>
              </button>
            )}

            {enabledCategories.map((cat) => {
              const active = activeTab === cat;
              const count = getCategoryCount(cat);
              return (
                <button
                  key={cat}
                  onClick={() => setActiveTab(cat)}
                  style={{
                    fontFamily: "'Plus Jakarta Sans', sans-serif",
                    padding: "8px 16px",
                    borderRadius: 999,
                    border: `1px solid ${active ? TEAL : BORDER_LIGHT}`,
                    background: active ? TEAL : "#FFFFFF",
                    color: active ? "#FFFFFF" : SLATE_700,
                    fontSize: 13.5,
                    fontWeight: active ? 700 : 500,
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6
                  }}
                >
                  <CategoryIcon category={cat} size={15} color={active ? "#FFFFFF" : undefined} />
                  <span>{cat}</span>
                  <span style={{
                    fontSize: 11,
                    padding: "2px 6px",
                    borderRadius: 999,
                    background: active ? "rgba(255,255,255,0.25)" : "#F1F5F4",
                    color: active ? "#fff" : SLATE_500
                  }}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Resources List */}
          {filteredResources.length === 0 ? (
            <div style={{
              background: "#FFFFFF",
              border: `1px dashed ${BORDER_LIGHT}`,
              borderRadius: 16,
              padding: "48px 24px",
              textAlign: "center"
            }}>
              <BookOpen size={36} color={SLATE_400} style={{ margin: "0 auto 12px" }} />
              <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 4 }}>
                No {activeTab === "All" ? "" : activeTab} items added yet
              </h3>
              <p style={{ color: SLATE_500, fontSize: 14, marginBottom: 18 }}>
                Looking for {subject.name} materials? Send a request and our team will update it.
              </p>
              <button
                onClick={onOpenRequest}
                className="primary-btn-hover"
                style={{
                  padding: "10px 22px",
                  borderRadius: 999,
                  background: TEAL,
                  color: "#fff",
                  border: "none",
                  fontWeight: 600,
                  fontSize: 13.5,
                  cursor: "pointer"
                }}
              >
                Submit Material Request
              </button>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {filteredResources.map((res) => (
                <StudentResourceCard key={res.id} resource={res} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

// Student Resource Card Row
function StudentResourceCard({ resource }) {
  const isVideo = resource.type === "Video Lectures" || resource.type === "Video";
  const isPYQ = resource.type === "PYQ";

  return (
    <div
      style={{
        background: "#FFFFFF",
        border: `1px solid ${BORDER_LIGHT}`,
        borderRadius: 14,
        padding: "16px 20px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 16,
        transition: "all 0.2s ease"
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = TEAL;
        e.currentTarget.style.transform = "translateX(2px)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = BORDER_LIGHT;
        e.currentTarget.style.transform = "translateX(0)";
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 14, flex: 1, minWidth: 0 }}>
        <div style={{
          width: 42,
          height: 42,
          borderRadius: 10,
          background: isVideo ? "#FEF2F2" : isPYQ ? "#EFF6FF" : "#F8FAFC",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0
        }}>
          <CategoryIcon category={resource.type} size={22} />
        </div>
        <div style={{ overflow: "hidden" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            {isPYQ && resource.year && (
              <span style={{
                background: "#EFF6FF",
                color: "#2563EB",
                fontWeight: 700,
                fontSize: 11.5,
                padding: "2px 8px",
                borderRadius: 6
              }}>
                {resource.year}
              </span>
            )}
            <span style={{ fontWeight: 700, fontSize: 15, color: SLATE_900 }}>
              {resource.title}
            </span>
          </div>
          <div style={{ fontSize: 13, color: SLATE_500, marginTop: 3 }}>
            <span style={{ fontWeight: 600, color: SLATE_700 }}>{resource.type}</span>
            {resource.source && ` · Source: ${resource.source}`}
            {resource.description && ` · ${resource.description}`}
          </div>
        </div>
      </div>

      <a
        href={resource.link || "#"}
        target="_blank"
        rel="noopener noreferrer"
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 6,
          padding: "9px 16px",
          borderRadius: 8,
          background: isVideo ? "#FEF2F2" : TEAL_LIGHT,
          color: isVideo ? "#DC2626" : TEAL,
          textDecoration: "none",
          fontWeight: 700,
          fontSize: 13,
          flexShrink: 0
        }}
      >
        {isVideo ? (
          <>
            <Play size={14} fill="currentColor" />
            <span>Watch</span>
          </>
        ) : (
          <>
            <span>Open Link</span>
            <ExternalLink size={14} />
          </>
        )}
      </a>
    </div>
  );
}

// ==========================================
// 5. GLOBAL RESOURCES DIRECTORY
// ==========================================
function GlobalResourcesView({ subjects, resources, openSubject }) {
  const [filterType, setFilterType] = useState("All");
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    return resources.filter((r) => {
      const matchesType = filterType === "All" || r.type === filterType;
      const sub = subjects.find((s) => s.id === r.subjectId);
      const matchesText = !search ||
        r.title.toLowerCase().includes(search.toLowerCase()) ||
        (sub && sub.name.toLowerCase().includes(search.toLowerCase())) ||
        (r.year && r.year.toLowerCase().includes(search.toLowerCase()));
      return matchesType && matchesText;
    });
  }, [resources, filterType, search, subjects]);

  return (
    <div className="animate-fade-in" style={{ padding: "40px 0" }}>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontFamily: "'Outfit', sans-serif", fontSize: 32, fontWeight: 800, color: SLATE_900, marginBottom: 8 }}>
          Resources Repository
        </h1>
        <p style={{ color: SLATE_500, fontSize: 15 }}>
          Search across PYQs, syllabus blueprints, notes, and video playlists.
        </p>
      </div>

      {/* Filter Row */}
      <div style={{ display: "flex", gap: 12, marginBottom: 24, flexWrap: "wrap", justifyContent: "space-between" }}>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {["All", ...RESOURCE_CATEGORIES].map((type) => (
            <button
              key={type}
              onClick={() => setFilterType(type)}
              style={{
                padding: "8px 16px",
                borderRadius: 999,
                border: `1px solid ${filterType === type ? TEAL : BORDER_LIGHT}`,
                background: filterType === type ? TEAL : "#fff",
                color: filterType === type ? "#fff" : SLATE_700,
                fontSize: 13.5,
                fontWeight: filterType === type ? 700 : 500,
                cursor: "pointer"
              }}
            >
              {type}
            </button>
          ))}
        </div>

        <div style={{ position: "relative", minWidth: 260, maxWidth: 360, flex: "1 1 240px" }}>
          <Search size={16} color={SLATE_400} style={{ position: "absolute", left: 14, top: 12 }} />
          <input
            type="text"
            placeholder="Search by topic or subject..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              width: "100%",
              padding: "10px 14px 10px 38px",
              borderRadius: 999,
              border: `1px solid ${BORDER_LIGHT}`,
              fontSize: 14,
              outline: "none"
            }}
          />
        </div>
      </div>

      {/* List */}
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {filtered.length === 0 ? (
          <div style={{
            background: "#FFFFFF",
            border: `1px dashed ${BORDER_LIGHT}`,
            borderRadius: 16,
            padding: "48px 24px",
            textAlign: "center"
          }}>
            <p style={{ color: SLATE_500, fontSize: 14 }}>No resources configured yet matching your criteria.</p>
          </div>
        ) : (
          filtered.map((r) => {
            const sub = subjects.find((s) => s.id === r.subjectId);
            return (
              <div
                key={r.id}
                style={{
                  background: "#FFFFFF",
                  border: `1px solid ${BORDER_LIGHT}`,
                  borderRadius: 14,
                  padding: "16px 20px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 16
                }}
              >
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4, flexWrap: "wrap" }}>
                    <span
                      style={{
                        fontSize: 12,
                        fontWeight: 700,
                        color: TEAL,
                        background: TEAL_LIGHT,
                        padding: "2px 8px",
                        borderRadius: 6,
                        cursor: "pointer"
                      }}
                      onClick={() => sub && openSubject(sub)}
                    >
                      {sub?.name || "Subject"}
                    </span>
                    <span style={{ fontSize: 12, color: SLATE_400 }}>·</span>
                    <span style={{ fontSize: 12.5, fontWeight: 600, color: SLATE_700 }}>{r.type}</span>
                    {r.year && (
                      <span style={{ fontSize: 11, background: "#EFF6FF", color: "#2563EB", padding: "2px 6px", borderRadius: 4, fontWeight: 700 }}>
                        {r.year}
                      </span>
                    )}
                  </div>
                  <h4 style={{ fontSize: 15, fontWeight: 700, color: SLATE_900 }}>{r.title}</h4>
                  {r.source && <p style={{ fontSize: 13, color: SLATE_500, marginTop: 2 }}>Source: {r.source}</p>}
                </div>

                <a
                  href={r.link || "#"}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    padding: "9px 18px",
                    borderRadius: 999,
                    background: TEAL,
                    color: "#fff",
                    textDecoration: "none",
                    fontSize: 13,
                    fontWeight: 700,
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    flexShrink: 0
                  }}
                >
                  <span>Open</span>
                  <ExternalLink size={13} />
                </a>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

// ==========================================
// 6. REQUESTS PORTAL VIEW
// ==========================================
function RequestsPortalView({ subjects, reqForm, setReqForm, submitRequest, reqSent, setReqSent }) {
  return (
    <div className="animate-fade-in" style={{ padding: "40px 0", maxWidth: 640, margin: "0 auto" }}>
      <div style={{ textAlign: "center", marginBottom: 32 }}>
        <div style={{
          width: 52,
          height: 52,
          borderRadius: 16,
          background: TEAL_LIGHT,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          margin: "0 auto 16px"
        }}>
          <MessageSquare size={26} color={TEAL} />
        </div>
        <h1 style={{ fontFamily: "'Outfit', sans-serif", fontSize: 32, fontWeight: 800, color: SLATE_900, marginBottom: 8 }}>
          Request Study Material
        </h1>
        <p style={{ color: SLATE_500, fontSize: 15, lineHeight: 1.6 }}>
          Looking for a specific PYQ year, syllabus copy, or playlist? Tell us and we will update the repository.
        </p>
      </div>

      {reqSent ? (
        <div style={{
          background: "#FFFFFF",
          border: `1px solid ${BORDER_LIGHT}`,
          borderRadius: 20,
          padding: "40px 32px",
          textAlign: "center",
          boxShadow: "0 10px 25px rgba(0,0,0,0.03)"
        }}>
          <div style={{
            width: 56,
            height: 56,
            borderRadius: "50%",
            background: "#ECFDF5",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            margin: "0 auto 16px"
          }}>
            <CheckCircle2 size={32} color="#10B981" />
          </div>
          <h2 style={{ fontFamily: "'Outfit', sans-serif", fontSize: 22, fontWeight: 700, marginBottom: 8 }}>
            Request Received!
          </h2>
          <p style={{ color: SLATE_500, fontSize: 15, marginBottom: 24 }}>
            Your request has been logged. Admin will review and link the material to the subject.
          </p>
          <button
            onClick={() => setReqSent(false)}
            style={{
              padding: "10px 24px",
              borderRadius: 999,
              background: TEAL,
              color: "#fff",
              border: "none",
              fontWeight: 700,
              fontSize: 14,
              cursor: "pointer"
            }}
          >
            Submit Another Request
          </button>
        </div>
      ) : (
        <div style={{
          background: "#FFFFFF",
          border: `1px solid ${BORDER_LIGHT}`,
          borderRadius: 20,
          padding: "36px 32px",
          boxShadow: "0 8px 30px rgba(0,0,0,0.04)"
        }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <div>
              <label style={{ display: "block", fontSize: 13.5, fontWeight: 600, color: SLATE_700, marginBottom: 6 }}>
                Your Name (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. Student Name"
                value={reqForm.name}
                onChange={(e) => setReqForm({ ...reqForm, name: e.target.value })}
                style={{
                  width: "100%",
                  padding: "11px 14px",
                  borderRadius: 10,
                  border: `1px solid ${BORDER_LIGHT}`,
                  fontSize: 14,
                  outline: "none"
                }}
              />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              <div>
                <label style={{ display: "block", fontSize: 13.5, fontWeight: 600, color: SLATE_700, marginBottom: 6 }}>
                  Target Subject
                </label>
                <select
                  value={reqForm.subject}
                  onChange={(e) => setReqForm({ ...reqForm, subject: e.target.value })}
                  style={{
                    width: "100%",
                    padding: "11px 14px",
                    borderRadius: 10,
                    border: `1px solid ${BORDER_LIGHT}`,
                    fontSize: 14,
                    outline: "none",
                    background: "#fff"
                  }}
                >
                  <option value="">Select subject...</option>
                  {subjects.map((s) => (
                    <option key={s.id} value={s.name}>{s.name} (Sem {s.semester})</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: "block", fontSize: 13.5, fontWeight: 600, color: SLATE_700, marginBottom: 6 }}>
                  Resource Category
                </label>
                <select
                  value={reqForm.type}
                  onChange={(e) => setReqForm({ ...reqForm, type: e.target.value })}
                  style={{
                    width: "100%",
                    padding: "11px 14px",
                    borderRadius: 10,
                    border: `1px solid ${BORDER_LIGHT}`,
                    fontSize: 14,
                    outline: "none",
                    background: "#fff"
                  }}
                >
                  {RESOURCE_CATEGORIES.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label style={{ display: "block", fontSize: 13.5, fontWeight: 600, color: SLATE_700, marginBottom: 6 }}>
                What are you looking for specifically?
              </label>
              <textarea
                rows={4}
                placeholder="e.g. 2024 End-Sem exam question paper, or Unit 2 formulas..."
                value={reqForm.message}
                onChange={(e) => setReqForm({ ...reqForm, message: e.target.value })}
                style={{
                  width: "100%",
                  padding: "11px 14px",
                  borderRadius: 10,
                  border: `1px solid ${BORDER_LIGHT}`,
                  fontSize: 14,
                  outline: "none",
                  resize: "vertical"
                }}
              />
            </div>

            <button
              type="button"
              onClick={submitRequest}
              className="primary-btn-hover"
              style={{
                marginTop: 8,
                padding: "13px",
                borderRadius: 12,
                background: TEAL,
                color: "#FFFFFF",
                border: "none",
                fontSize: 15,
                fontWeight: 700,
                cursor: "pointer"
              }}
            >
              Send Request
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ==========================================
// 7. ABOUT VIEW
// ==========================================
function AboutDeskView({ setView }) {
  return (
    <div className="animate-fade-in" style={{ padding: "40px 0", maxWidth: 840, margin: "0 auto" }}>
      <div style={{ textAlign: "center", marginBottom: 40 }}>
        <h1 style={{ fontFamily: "'Outfit', sans-serif", fontSize: 36, fontWeight: 800, color: SLATE_900, marginBottom: 12 }}>
          About IPSA HUB
        </h1>
        <p style={{ color: SLATE_500, fontSize: 16, maxWidth: 600, margin: "0 auto", lineHeight: 1.6 }}>
          A clean, organized portal to access subject-specific study resources and past question papers.
        </p>
      </div>

      <div style={{
        background: "#FFFFFF",
        border: `1px solid ${BORDER_LIGHT}`,
        borderRadius: 20,
        padding: "36px",
        marginBottom: 32,
        lineHeight: 1.7,
        color: SLATE_700
      }}>
        <h3 style={{ fontFamily: "'Outfit', sans-serif", fontSize: 20, fontWeight: 700, color: SLATE_900, marginBottom: 12 }}>
          Our Approach
        </h3>
        <p style={{ marginBottom: 20 }}>
          IPSA HUB ensures you have quick, straightforward access to academic materials organized cleanly semester by semester and subject by subject.
        </p>

        <h3 style={{ fontFamily: "'Outfit', sans-serif", fontSize: 20, fontWeight: 700, color: SLATE_900, marginBottom: 12 }}>
          Subject-Driven Organization
        </h3>
        <p style={{ marginBottom: 24 }}>
          Each subject maintains its own verified collection of PYQs, syllabus copies, notes, and video playlists without mixing or assumed content.
        </p>

        <div style={{ display: "flex", gap: 14 }}>
          <button
            onClick={() => setView("subjects")}
            className="primary-btn-hover"
            style={{
              padding: "11px 22px",
              borderRadius: 999,
              background: TEAL,
              color: "#fff",
              border: "none",
              fontWeight: 700,
              fontSize: 14,
              cursor: "pointer"
            }}
          >
            Browse Subjects
          </button>
          <button
            onClick={() => setView("requests")}
            className="outline-btn-hover"
            style={{
              padding: "11px 22px",
              borderRadius: 999,
              background: "#fff",
              color: SLATE_700,
              border: `1.5px solid ${BORDER_LIGHT}`,
              fontWeight: 700,
              fontSize: 14,
              cursor: "pointer"
            }}
          >
            Request Material
          </button>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 8. ADMIN DASHBOARD & CONTROLS
// ==========================================
function AdminDashboardView(props) {
  const {
    authed, pwInput, setPwInput, setAuthed,
    subjects, resources, requests,
    persistSubjects, persistResources, persistRequests,
    adminTab, setAdminTab,
    managingSubjectId, setManagingSubjectId,
    showToast
  } = props;

  if (!authed) {
    return (
      <div className="animate-fade-in" style={{ padding: "60px 0", maxWidth: 400, margin: "0 auto" }}>
        <div style={{
          background: "#FFFFFF",
          border: `1px solid ${BORDER_LIGHT}`,
          borderRadius: 20,
          padding: "36px 32px",
          boxShadow: "0 10px 30px rgba(0,0,0,0.05)",
          textAlign: "center"
        }}>
          <div style={{
            width: 52,
            height: 52,
            borderRadius: 14,
            background: TEAL_LIGHT,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            margin: "0 auto 16px"
          }}>
            <Lock size={24} color={TEAL} />
          </div>
          <h2 style={{ fontFamily: "'Outfit', sans-serif", fontSize: 22, fontWeight: 700, marginBottom: 6 }}>
            Admin Access
          </h2>
          <p style={{ color: SLATE_500, fontSize: 13.5, marginBottom: 20 }}>
            Enter admin password to manage subjects and subject-specific resources.
          </p>

          {(() => {
            const attemptLogin = async () => {
              const { error } = await supabase.auth.signInWithPassword({
                email: ADMIN_EMAIL,
                password: pwInput,
              });

              if (error) {
                alert(error.message);
                return;
              }

              setAuthed(true);
            };
            return (
              <div>
                <input
                  type="password"
                  placeholder="Enter password..."
                  value={pwInput}
                  onChange={(e) => setPwInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      attemptLogin();
                    }
                  }}
                  style={{
                    width: "100%",
                    padding: "11px 14px",
                    borderRadius: 10,
                    border: `1px solid ${BORDER_LIGHT}`,
                    fontSize: 14,
                    marginBottom: 14,
                    outline: "none",
                    boxSizing: "border-box"
                  }}
                />
                <button
                  type="button"
                  onClick={attemptLogin}
                  className="primary-btn-hover"
                  style={{
                    width: "100%",
                    padding: "12px",
                    borderRadius: 10,
                    background: TEAL,
                    color: "#FFFFFF",
                    border: "none",
                    fontWeight: 700,
                    fontSize: 14,
                    cursor: "pointer"
                  }}
                >
                  Unlock Dashboard
                </button>
              </div>
            );
          })()}
        </div>
      </div>
    );
  }

  // Find subject currently being managed in "Manage Resources" modal/view
  const subjectUnderManagement = managingSubjectId
    ? subjects.find((s) => s.id === managingSubjectId)
    : null;

  return (
    <div className="animate-fade-in" style={{ padding: "40px 0" }}>
      {/* Top Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 28, flexWrap: "wrap", gap: 14 }}>
        <div>
          <h1 style={{ fontFamily: "'Outfit', sans-serif", fontSize: 30, fontWeight: 800, color: SLATE_900 }}>
            IPSA Admin Portal
          </h1>
          <p style={{ color: SLATE_500, fontSize: 14 }}>
            Edit subjects, configure active resource categories, and manage subject-specific resources.
          </p>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <button
            onClick={() => {
              const payload = { subjects, resources, requests, exportedAt: new Date().toISOString() };
              const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
              const url = URL.createObjectURL(blob);
              const a = document.createElement("a");
              a.href = url;
              a.download = "ipsa-hub-data-backup.json";
              document.body.appendChild(a);
              a.click();
              document.body.removeChild(a);
              URL.revokeObjectURL(url);
            }}
            style={{
              padding: "8px 16px",
              borderRadius: 8,
              border: `1px solid ${TEAL_BORDER}`,
              background: TEAL_LIGHT,
              color: TEAL,
              fontSize: 13,
              fontWeight: 700,
              cursor: "pointer"
            }}
          >
            ⬇ Export Data
          </button>
          <button
            onClick={() => setAuthed(false)}
            style={{
              padding: "8px 16px",
              borderRadius: 8,
              border: `1px solid ${BORDER_LIGHT}`,
              background: "#fff",
              color: SLATE_700,
              fontSize: 13,
              fontWeight: 600,
              cursor: "pointer"
            }}
          >
            Logout
          </button>
        </div>
      </div>

      {/* Tabs with Dynamic Counts */}
      <div style={{ display: "flex", gap: 8, marginBottom: 24, borderBottom: `1px solid ${BORDER_LIGHT}`, paddingBottom: 12 }}>
        {[
          { id: "subjects", label: `Subjects (${subjects.length})` },
          { id: "resources", label: `All Resources (${resources.length})` },
          { id: "requests", label: `Student Requests (${requests.length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => { setAdminTab(tab.id); setManagingSubjectId(null); }}
            style={{
              padding: "9px 18px",
              borderRadius: 8,
              border: "none",
              fontSize: 14,
              fontWeight: adminTab === tab.id ? 700 : 500,
              background: adminTab === tab.id ? TEAL_LIGHT : "transparent",
              color: adminTab === tab.id ? TEAL : SLATE_700,
              cursor: "pointer"
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Active Subject Resource Workspace Modal/View */}
      {subjectUnderManagement ? (
        <SubjectResourceManager
          subject={subjectUnderManagement}
          subjects={subjects}
          resources={resources}
          persistSubjects={persistSubjects}
          persistResources={persistResources}
          onClose={() => setManagingSubjectId(null)}
          showToast={showToast}
        />
      ) : (
        <>
          {adminTab === "subjects" && (
            <AdminSubjectsSection
              subjects={subjects}
              resources={resources}
              persistSubjects={persistSubjects}
              persistResources={persistResources}
              onManageResources={(s) => setManagingSubjectId(s.id)}
            />
          )}

          {adminTab === "resources" && (
            <AdminAllResourcesSection
              subjects={subjects}
              resources={resources}
              persistResources={persistResources}
              onManageSubjectResources={(subId) => setManagingSubjectId(subId)}
            />
          )}

          {adminTab === "requests" && (
            <AdminRequestsSection
              requests={requests}
              persistRequests={persistRequests}
            />
          )}
        </>
      )}
    </div>
  );
}

// ==========================================
// Admin Subjects Section (Add, Edit/Rename, Delete, Manage Resources)
// ==========================================
function AdminSubjectsSection({ subjects, resources, persistSubjects, persistResources, onManageResources }) {
  const [editingSubject, setEditingSubject] = useState(null); // null | "new" | subjectObject
  const blank = { name: "", full: "", code: "", semester: 1, year: 1, iconType: "math", enabledCategories: [...RESOURCE_CATEGORIES] };
  const [form, setForm] = useState(blank);
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (editingSubject && editingSubject !== "new") {
      setForm({ ...editingSubject });
    } else if (editingSubject === "new") {
      setForm({ ...blank });
    }
  }, [editingSubject]);

  const saveSubject = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!form.name.trim()) {
      alert("Subject name is required.");
      return;
    }

    if (editingSubject && editingSubject !== "new") {
      // Edit / Rename existing subject — keep colors in sync with whatever icon type is now selected
      const c = colorsForIconType(form.iconType);
      const updated = subjects.map((s) =>
        s.id === form.id
          ? {
            ...form,
            full: form.full || form.description || "",
            description: form.full || form.description || "",
            ...c,
          }
          : s
      );

      persistSubjects(updated);
    } else {
      // Add new subject — colors automatically match the chosen icon type,
      // same as every original seeded subject
      const c = colorsForIconType(form.iconType);
      const newSub = {
        ...form,
        id: "sub_" + uid(),
        ...c,
        enabledCategories: form.enabledCategories || [...RESOURCE_CATEGORIES]
      };
      persistSubjects([...subjects, newSub]);
    }
    setEditingSubject(null);
  };

  const deleteSubject = (subject) => {
    const attachedCount = resources.filter((r) => r.subjectId === subject.id).length;
    const confirmMsg = attachedCount > 0
      ? `Delete subject "${subject.name}"? This will also remove ${attachedCount} attached resource(s).`
      : `Delete subject "${subject.name}"?`;

    if (confirm(confirmMsg)) {
      persistSubjects(subjects.filter((s) => s.id !== subject.id));
      // Safely cleanup resources attached to this subject
      persistResources(resources.filter((r) => r.subjectId !== subject.id));
    }
  };

  const filtered = subjects.filter((s) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return s.name.toLowerCase().includes(q) || (s.full && s.full.toLowerCase().includes(q)) || (s.code && s.code.toLowerCase().includes(q));
  });

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, flexWrap: "wrap", gap: 12 }}>
        <div>
          <h3 style={{ fontSize: 19, fontWeight: 700, color: SLATE_900 }}>Subject Management</h3>
          <p style={{ fontSize: 13.5, color: SLATE_500 }}>
            Rename existing subjects, configure semesters, or manage resources category by category.
          </p>
        </div>

        {!editingSubject && (
          <button
            onClick={() => setEditingSubject("new")}
            className="primary-btn-hover"
            style={{
              padding: "9px 18px",
              borderRadius: 8,
              background: TEAL,
              color: "#fff",
              border: "none",
              fontWeight: 600,
              fontSize: 13.5,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: 6
            }}
          >
            <Plus size={16} />
            <span>Add New Subject</span>
          </button>
        )}
      </div>

      {/* Edit / Add Subject Form Modal / Card */}
      {editingSubject && (
        <div style={{
          background: "#FFFFFF",
          border: `1.5px solid ${TEAL_BORDER}`,
          borderRadius: 16,
          padding: 24,
          marginBottom: 24,
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
          gap: 16,
          boxShadow: "0 8px 24px rgba(14, 116, 101, 0.08)"
        }}>
          <div style={{ gridColumn: "1 / -1", borderBottom: `1px solid ${BORDER_LIGHT}`, paddingBottom: 10, display: "flex", justifyContent: "space-between" }}>
            <h4 style={{ fontSize: 16, fontWeight: 700, color: SLATE_900 }}>
              {editingSubject === "new" ? "Add New Subject" : `Edit Subject: ${editingSubject.name}`}
            </h4>
            <span style={{ fontSize: 12, color: SLATE_500 }}>
              {editingSubject === "new" ? "Will appear globally" : "Updates central name across entire site"}
            </span>
          </div>

          <div>
            <label style={{ display: "block", fontSize: 12.5, fontWeight: 700, marginBottom: 5 }}>
              Subject Name (Primary Label) *
            </label>
            <input
              placeholder="e.g. Mathematics-I"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: `1px solid ${BORDER_LIGHT}`, fontSize: 14 }}
            />
          </div>

          <div>
            <label style={{ display: "block", fontSize: 12.5, fontWeight: 700, marginBottom: 5 }}>
              Full Subject Title / Description
            </label>
            <input
              placeholder="e.g. Linear Algebra & Calculus"
              value={form.full || ""}
              onChange={(e) => setForm({ ...form, full: e.target.value })}
              style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: `1px solid ${BORDER_LIGHT}`, fontSize: 14 }}
            />
          </div>

          <div>
            <label style={{ display: "block", fontSize: 12.5, fontWeight: 700, marginBottom: 5 }}>
              Subject Code (Optional)
            </label>
            <input
              placeholder="e.g. MA-101"
              value={form.code || ""}
              onChange={(e) => setForm({ ...form, code: e.target.value })}
              style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: `1px solid ${BORDER_LIGHT}`, fontSize: 14 }}
            />
          </div>

          <div>
            <label style={{ display: "block", fontSize: 12.5, fontWeight: 700, marginBottom: 5 }}>
              Semester
            </label>
            <select
              value={form.semester}
              onChange={(e) => setForm({ ...form, semester: Number(e.target.value) })}
              style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: `1px solid ${BORDER_LIGHT}`, background: "#fff", fontSize: 14 }}
            >
              {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                <option key={s} value={s}>Semester {s}</option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ display: "block", fontSize: 12.5, fontWeight: 700, marginBottom: 5 }}>
              Icon Type
            </label>
            <select
              value={form.iconType || "math"}
              onChange={(e) => setForm({ ...form, iconType: e.target.value })}
              style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: `1px solid ${BORDER_LIGHT}`, background: "#fff", fontSize: 14 }}
            >
              <option value="math">Mathematics (Calculator)</option>
              <option value="physics">Physics (Atom)</option>
              <option value="electrical">Electrical (CPU)</option>
              <option value="code">Programming (Code)</option>
              <option value="chemistry">Chemistry (Sparkles)</option>
              <option value="mechanics">Mechanics (Zap)</option>
              <option value="civil">Civil Engineering (Folder)</option>
              <option value="graphics">Engineering Graphics (Layers)</option>
              <option value="english">Communication / English (Book)</option>
            </select>
          </div>

          <div style={{ gridColumn: "1 / -1", display: "flex", gap: 10, marginTop: 6 }}>
            <button type="button" onClick={saveSubject} style={{ padding: "10px 22px", borderRadius: 8, background: TEAL, color: "#fff", border: "none", fontWeight: 700, cursor: "pointer", fontSize: 14 }}>
              {editingSubject === "new" ? "Create Subject" : "Save Changes"}
            </button>
            <button type="button" onClick={() => setEditingSubject(null)} style={{ padding: "10px 18px", borderRadius: 8, background: "#F3F4F6", border: "none", cursor: "pointer", fontSize: 14 }}>
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Filter / Search for subjects */}
      <div style={{ marginBottom: 16 }}>
        <input
          type="text"
          placeholder="Filter subject list..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ width: "100%", maxWidth: 360, padding: "8px 14px", borderRadius: 8, border: `1px solid ${BORDER_LIGHT}`, fontSize: 13.5 }}
        />
      </div>

      {/* Subjects List Rows */}
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {filtered.map((s) => {
          const subjectResCount = resources.filter((r) => r.subjectId === s.id).length;
          const enabledCount = (s.enabledCategories || RESOURCE_CATEGORIES).length;

          return (
            <div
              key={s.id}
              style={{
                background: "#FFFFFF",
                border: `1px solid ${BORDER_LIGHT}`,
                borderRadius: 14,
                padding: "16px 20px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 14
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 14, minWidth: 260 }}>
                <div style={{
                  width: 42,
                  height: 42,
                  borderRadius: 10,
                  background: s.bg || TEAL_LIGHT,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0
                }}>
                  <SubjectIcon type={s.iconType} size={20} color={s.color || TEAL} />
                </div>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ fontWeight: 800, fontSize: 15, color: SLATE_900 }}>{s.name}</span>
                    <span style={{ fontSize: 11.5, background: "#F1F5F4", color: SLATE_700, padding: "2px 8px", borderRadius: 999, fontWeight: 600 }}>
                      Sem {s.semester}
                    </span>
                    {s.code && (
                      <span style={{ fontSize: 11.5, background: "#EFF6FF", color: "#2563EB", padding: "2px 6px", borderRadius: 4, fontWeight: 600 }}>
                        {s.code}
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: 13, color: SLATE_500, marginTop: 2 }}>
                    {s.full || "No subtitle"} · <span style={{ color: TEAL, fontWeight: 600 }}>{subjectResCount} Resources</span> · {enabledCount}/4 Categories Active
                  </div>
                </div>
              </div>

              {/* Action Buttons: Edit, Manage Resources, Delete */}
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <button
                  onClick={() => setEditingSubject(s)}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 5,
                    padding: "7px 14px",
                    borderRadius: 8,
                    border: `1px solid ${BORDER_LIGHT}`,
                    background: "#FFFFFF",
                    color: SLATE_700,
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: "pointer"
                  }}
                  title="Rename / Edit Subject"
                >
                  <Pencil size={14} color={TEAL} />
                  <span>Edit</span>
                </button>

                <button
                  onClick={() => onManageResources(s)}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    padding: "7px 16px",
                    borderRadius: 8,
                    border: "none",
                    background: TEAL,
                    color: "#FFFFFF",
                    fontSize: 13,
                    fontWeight: 700,
                    cursor: "pointer"
                  }}
                  title="Manage PYQ, Syllabus, Notes, Video Lectures for this subject"
                >
                  <SlidersHorizontal size={14} />
                  <span>Manage Resources</span>
                </button>

                <button
                  onClick={() => deleteSubject(s)}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: 34,
                    height: 34,
                    borderRadius: 8,
                    border: "none",
                    background: "#FEE2E2",
                    color: "#EF4444",
                    cursor: "pointer"
                  }}
                  title="Delete Subject"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ==========================================
// Subject Resource Manager (Dedicated Per-Subject Workspace)
// ==========================================
function SubjectResourceManager({ subject, subjects, resources, persistSubjects, persistResources, onClose, showToast }) {
  const enabledCategories = subject.enabledCategories || RESOURCE_CATEGORIES;

  // Toggle Category enable/disable
  // Toggle Category enable/disable
  const toggleCategory = async (cat) => {
    const isEnabled = enabledCategories.includes(cat);

    const next = isEnabled
      ? enabledCategories.filter((c) => c !== cat)
      : [...enabledCategories, cat];

    const categoryMap = {
      PYQ: "pyq",
      Syllabus: "syllabus",
      Notes: "notes",
      "Video Lectures": "video",
    };

    const { error } = await supabase
      .from("subject_categories")
      .upsert(
        {
          subject_id: subject.id,
          category: categoryMap[cat],
          enabled: !isEnabled,
        },
        {
          onConflict: "subject_id,category",
        }
      );

    if (error) {
      console.error("Supabase category update error:", error);
      showToast("Failed to save category");
      return;
    }

    const updatedSubjects = subjects.map((s) =>
      s.id === subject.id
        ? { ...s, enabledCategories: next }
        : s
    );


    persistSubjects(updatedSubjects);

    showToast(
      `${cat} ${isEnabled ? "disabled" : "enabled"} for ${subject.name}`
    );
  };

  // Form states for adding new items per category
  const [addingCategory, setAddingCategory] = useState(null); // null | "PYQ" | "Syllabus" | "Notes" | "Video Lectures"
  const [editingItem, setEditingItem] = useState(null); // resource object or null

  const [formData, setFormData] = useState({
    title: "",
    year: "2025",
    link: "",
    source: "",
    description: ""
  });

  const openAddForm = (cat) => {
    setEditingItem(null);
    setAddingCategory(cat);
    setFormData({
      title: "",
      year: new Date().getFullYear().toString(),
      link: "",
      source: "",
      description: ""
    });
  };

  const openEditForm = (item) => {
    setEditingItem(item);
    setAddingCategory(item.type);
    setFormData({
      title: item.title || "",
      year: item.year || "",
      link: item.link || "",
      source: item.source || "",
      description: item.description || ""
    });
  };

  const saveResource = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!formData.title.trim() || !formData.link.trim()) {
      alert("Title and Link are required.");
      return;
    }

    if (editingItem) {
      // Update existing item
      const updated = resources.map((r) => (r.id === editingItem.id ? {
        ...r,
        title: formData.title.trim(),
        year: formData.year.trim(),
        link: formData.link.trim(),
        source: formData.source.trim(),
        description: formData.description.trim()
      } : r));
      persistResources(updated);
    } else {
      // Add new item
      const newItem = {
        id: uid(),
        subjectId: subject.id,
        type: addingCategory,
        title: formData.title.trim(),
        year: formData.year.trim(),
        link: formData.link.trim(),
        source: formData.source.trim(),
        description: formData.description.trim(),
        verified: true
      };
      persistResources([...resources, newItem]);
    }

    setAddingCategory(null);
    setEditingItem(null);
  };

  const deleteResource = (item) => {
    if (confirm(`Remove "${item.title}" from ${subject.name}?`)) {
      persistResources(resources.filter((r) => r.id !== item.id));
    }
  };

  const subjectResources = resources.filter((r) => r.subjectId === subject.id);

  return (
    <div className="animate-slide-up" style={{
      background: "#FFFFFF",
      border: `1.5px solid ${TEAL_BORDER}`,
      borderRadius: 20,
      padding: 30,
      boxShadow: "0 10px 30px rgba(14, 116, 101, 0.08)"
    }}>
      {/* Workspace Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24, borderBottom: `1px solid ${BORDER_LIGHT}`, paddingBottom: 18, flexWrap: "wrap", gap: 14 }}>
        <div>
          <button
            onClick={onClose}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              color: TEAL,
              fontSize: 13.5,
              fontWeight: 700,
              border: "none",
              background: "transparent",
              cursor: "pointer",
              marginBottom: 8
            }}
          >
            <ChevronLeft size={16} />
            <span>Back to Subject List</span>
          </button>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <h2 style={{ fontFamily: "'Outfit', sans-serif", fontSize: 24, fontWeight: 800, color: SLATE_900 }}>
              {subject.name}
            </h2>
            <span style={{ fontSize: 12, background: TEAL_LIGHT, color: TEAL, fontWeight: 700, padding: "3px 10px", borderRadius: 999 }}>
              Semester {subject.semester}
            </span>
            {subject.code && (
              <span style={{ fontSize: 12, background: "#EFF6FF", color: "#2563EB", fontWeight: 600, padding: "3px 8px", borderRadius: 6 }}>
                {subject.code}
              </span>
            )}
          </div>
          <p style={{ color: SLATE_500, fontSize: 13.5, marginTop: 4 }}>
            Control category visibility for students and manage files/links belonging strictly to this subject.
          </p>
        </div>

        <button
          onClick={onClose}
          style={{
            padding: "8px 16px",
            borderRadius: 8,
            border: `1px solid ${BORDER_LIGHT}`,
            background: "#F8FAFC",
            color: SLATE_700,
            fontSize: 13,
            fontWeight: 600,
            cursor: "pointer"
          }}
        >
          Done / Close
        </button>
      </div>

      {/* Category Toggle Overview Banner */}
      <div style={{
        background: "#F8FAFC",
        border: `1px solid #E2E8F0`,
        borderRadius: 14,
        padding: "16px 20px",
        marginBottom: 28,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: 12
      }}>
        <div>
          <span style={{ fontSize: 13, fontWeight: 700, color: SLATE_900 }}>Student-Facing Category Visibility</span>
          <p style={{ fontSize: 12, color: SLATE_500, margin: "2px 0 0" }}>Disabled categories are hidden from students without deleting existing resources.</p>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {RESOURCE_CATEGORIES.map((cat) => {
            const isEnabled = enabledCategories.includes(cat);
            return (
              <button
                key={cat}
                onClick={() => toggleCategory(cat)}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "6px 12px",
                  borderRadius: 999,
                  border: `1px solid ${isEnabled ? TEAL : "#CBD5E1"}`,
                  background: isEnabled ? TEAL_LIGHT : "#FFFFFF",
                  color: isEnabled ? TEAL : SLATE_500,
                  fontSize: 12.5,
                  fontWeight: 700,
                  cursor: "pointer",
                  transition: "all 0.15s ease"
                }}
              >
                {isEnabled ? <CheckSquare size={14} color={TEAL} /> : <Square size={14} color={SLATE_400} />}
                <span>{cat}</span>
                <span style={{ fontSize: 11, opacity: 0.8 }}>({isEnabled ? "Active" : "Hidden"})</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Add / Edit Resource Form Modal */}
      {addingCategory && (
        <div style={{
          background: "#FFFFFF",
          border: `1.5px solid ${TEAL}`,
          borderRadius: 14,
          padding: 22,
          marginBottom: 28,
          boxShadow: "0 8px 24px rgba(14, 116, 101, 0.1)"
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14, borderBottom: `1px solid ${BORDER_LIGHT}`, paddingBottom: 8 }}>
            <h4 style={{ fontSize: 15, fontWeight: 700, color: SLATE_900 }}>
              {editingItem ? `Edit ${addingCategory}` : `+ Add ${addingCategory} for ${subject.name}`}
            </h4>
            <span style={{ fontSize: 12, color: TEAL, fontWeight: 600 }}>Category: {addingCategory}</span>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14 }}>
            {addingCategory === "PYQ" && (
              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 700, marginBottom: 4 }}>
                  Year / Exam Session * (e.g. 2025, 2024, 2023 Dec)
                </label>
                <input
                  placeholder="e.g. 2025"
                  value={formData.year}
                  onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                  style={{ width: "100%", padding: "9px 12px", borderRadius: 8, border: `1px solid ${BORDER_LIGHT}`, fontSize: 13.5 }}
                />
              </div>
            )}

            <div style={{ gridColumn: addingCategory === "PYQ" ? "auto" : "1 / -1" }}>
              <label style={{ display: "block", fontSize: 12, fontWeight: 700, marginBottom: 4 }}>
                Title / Label *
              </label>
              <input
                placeholder={
                  addingCategory === "PYQ"
                    ? "e.g. End-Sem Exam Question Paper 2024"
                    : addingCategory === "Syllabus"
                      ? "e.g. Official 2025-26 Scheme & Syllabus PDF"
                      : addingCategory === "Notes"
                        ? "e.g. Unit 1: Matrices & Vector Calculus"
                        : "e.g. Complete Playlist by Gajendra Khemka"
                }
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                style={{ width: "100%", padding: "9px 12px", borderRadius: 8, border: `1px solid ${BORDER_LIGHT}`, fontSize: 13.5 }}
              />
            </div>

            <div style={{ gridColumn: "1 / -1" }}>
              <label style={{ display: "block", fontSize: 12, fontWeight: 700, marginBottom: 4 }}>
                {addingCategory === "Video Lectures" ? "YouTube Video / Playlist URL *" : "Google Drive / PDF / Download URL *"}
              </label>
              <input
                placeholder={addingCategory === "Video Lectures" ? "https://youtube.com/playlist?..." : "https://drive.google.com/..."}
                value={formData.link}
                onChange={(e) => setFormData({ ...formData, link: e.target.value })}
                style={{ width: "100%", padding: "9px 12px", borderRadius: 8, border: `1px solid ${BORDER_LIGHT}`, fontSize: 13.5 }}
              />
            </div>

            <div>
              <label style={{ display: "block", fontSize: 12, fontWeight: 700, marginBottom: 4 }}>
                Source / Contributor / Channel (Optional)
              </label>
              <input
                placeholder="e.g. Exam Cell, Faculty, CodeWithHarry"
                value={formData.source}
                onChange={(e) => setFormData({ ...formData, source: e.target.value })}
                style={{ width: "100%", padding: "9px 12px", borderRadius: 8, border: `1px solid ${BORDER_LIGHT}`, fontSize: 13.5 }}
              />
            </div>

            <div>
              <label style={{ display: "block", fontSize: 12, fontWeight: 700, marginBottom: 4 }}>
                Short Note / Description (Optional)
              </label>
              <input
                placeholder="e.g. Recommended for Mid-Sem preparation"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                style={{ width: "100%", padding: "9px 12px", borderRadius: 8, border: `1px solid ${BORDER_LIGHT}`, fontSize: 13.5 }}
              />
            </div>
          </div>

          <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
            <button type="button" onClick={saveResource} style={{ padding: "9px 20px", borderRadius: 8, background: TEAL, color: "#fff", border: "none", fontWeight: 700, cursor: "pointer", fontSize: 13.5 }}>
              {editingItem ? "Update Resource" : "Save Resource"}
            </button>
            <button type="button" onClick={() => { setAddingCategory(null); setEditingItem(null); }} style={{ padding: "9px 16px", borderRadius: 8, background: "#F3F4F6", border: "none", cursor: "pointer", fontSize: 13.5 }}>
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* 4 Category Sections */}
      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        {RESOURCE_CATEGORIES.map((cat) => {
          const isEnabled = enabledCategories.includes(cat);
          const catItems = subjectResources.filter((r) => r.type === cat);

          return (
            <div
              key={cat}
              style={{
                border: `1px solid ${BORDER_LIGHT}`,
                borderRadius: 16,
                padding: "20px 22px",
                background: isEnabled ? "#FFFFFF" : "#FBFDFD",
                opacity: isEnabled ? 1 : 0.85
              }}
            >
              {/* Category Header */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14, flexWrap: "wrap", gap: 10 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <CategoryIcon category={cat} size={20} />
                  <div>
                    <h3 style={{ fontSize: 16, fontWeight: 700, color: SLATE_900 }}>{cat}</h3>
                    <span style={{ fontSize: 12, color: SLATE_500 }}>
                      {catItems.length} item(s) configured · {isEnabled ? "Visible to students" : "Hidden from students"}
                    </span>
                  </div>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  {/* Category Status Toggle */}
                  <button
                    onClick={() => toggleCategory(cat)}
                    style={{
                      padding: "6px 12px",
                      borderRadius: 6,
                      border: `1px solid ${isEnabled ? TEAL_BORDER : "#CBD5E1"}`,
                      background: isEnabled ? TEAL_LIGHT : "#F1F5F9",
                      color: isEnabled ? TEAL : SLATE_500,
                      fontSize: 12,
                      fontWeight: 700,
                      cursor: "pointer"
                    }}
                  >
                    {isEnabled ? "✓ Enabled" : "✕ Disabled"}
                  </button>

                  {/* Add Resource Button */}
                  <button
                    onClick={() => openAddForm(cat)}
                    style={{
                      padding: "6px 14px",
                      borderRadius: 6,
                      border: "none",
                      background: TEAL,
                      color: "#FFFFFF",
                      fontSize: 12.5,
                      fontWeight: 700,
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: 4
                    }}
                  >
                    <Plus size={14} />
                    <span>+ Add {cat}</span>
                  </button>
                </div>
              </div>

              {/* Items List inside Category */}
              {catItems.length === 0 ? (
                <p style={{ color: SLATE_400, fontSize: 13, fontStyle: "italic", padding: "10px 0" }}>
                  No {cat} resources uploaded for {subject.name} yet. Click "+ Add {cat}" above to add one.
                </p>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {catItems.map((item) => (
                    <div
                      key={item.id}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        padding: "10px 14px",
                        borderRadius: 10,
                        background: "#F8FAFC",
                        border: `1px solid #E2E8F0`,
                        gap: 12
                      }}
                    >
                      <div style={{ overflow: "hidden" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          {item.year && (
                            <span style={{ fontSize: 11.5, background: "#EFF6FF", color: "#2563EB", padding: "1px 6px", borderRadius: 4, fontWeight: 700 }}>
                              {item.year}
                            </span>
                          )}
                          <span style={{ fontWeight: 700, fontSize: 14, color: SLATE_900 }}>{item.title}</span>
                        </div>
                        <div style={{ fontSize: 12, color: SLATE_500, marginTop: 2 }}>
                          {item.source && `Source: ${item.source} · `}
                          <a href={item.link} target="_blank" rel="noopener noreferrer" style={{ color: TEAL, textDecoration: "none", fontWeight: 600 }}>
                            Test Link ↗
                          </a>
                        </div>
                      </div>

                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <button
                          onClick={() => openEditForm(item)}
                          style={{
                            background: "transparent",
                            border: `1px solid ${BORDER_LIGHT}`,
                            borderRadius: 6,
                            padding: "4px 8px",
                            cursor: "pointer",
                            color: TEAL,
                            fontSize: 12,
                            fontWeight: 600
                          }}
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => deleteResource(item)}
                          style={{
                            background: "#FEE2E2",
                            border: "none",
                            borderRadius: 6,
                            padding: "4px 8px",
                            cursor: "pointer",
                            color: "#EF4444"
                          }}
                          title="Delete item"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ==========================================
// Admin Global All Resources Section
// ==========================================
function AdminAllResourcesSection({ subjects, resources, persistResources, onManageSubjectResources }) {
  const [filterSub, setFilterSub] = useState("all");
  const [filterCat, setFilterCat] = useState("all");
  const [search, setSearch] = useState("");

  const filtered = resources.filter((r) => {
    const matchesSub = filterSub === "all" || r.subjectId === filterSub;
    const matchesCat = filterCat === "all" || r.type === filterCat;
    const sub = subjects.find((s) => s.id === r.subjectId);
    const matchesSearch = !search.trim() ||
      r.title.toLowerCase().includes(search.toLowerCase()) ||
      (sub && sub.name.toLowerCase().includes(search.toLowerCase())) ||
      (r.year && r.year.toLowerCase().includes(search.toLowerCase()));
    return matchesSub && matchesCat && matchesSearch;
  });

  const deleteResource = (r) => {
    if (confirm(`Delete "${r.title}"?`)) {
      persistResources(resources.filter((x) => x.id !== r.id));
    }
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18, flexWrap: "wrap", gap: 12 }}>
        <div>
          <h3 style={{ fontSize: 18, fontWeight: 700 }}>All Configured Resources ({resources.length})</h3>
          <p style={{ fontSize: 13, color: SLATE_500 }}>
            Every resource is mapped to its specific subject. Click "Manage Subject" to add/edit items for that subject.
          </p>
        </div>
      </div>

      {/* Filter Row */}
      <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap" }}>
        <select
          value={filterSub}
          onChange={(e) => setFilterSub(e.target.value)}
          style={{ padding: "8px 12px", borderRadius: 8, border: `1px solid ${BORDER_LIGHT}`, background: "#fff", fontSize: 13.5 }}
        >
          <option value="all">All Subjects ({subjects.length})</option>
          {subjects.map((s) => (
            <option key={s.id} value={s.id}>{s.name} (Sem {s.semester})</option>
          ))}
        </select>

        <select
          value={filterCat}
          onChange={(e) => setFilterCat(e.target.value)}
          style={{ padding: "8px 12px", borderRadius: 8, border: `1px solid ${BORDER_LIGHT}`, background: "#fff", fontSize: 13.5 }}
        >
          <option value="all">All Categories</option>
          {RESOURCE_CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>

        <input
          type="text"
          placeholder="Filter resources..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ padding: "8px 12px", borderRadius: 8, border: `1px solid ${BORDER_LIGHT}`, fontSize: 13.5, flex: "1 1 200px" }}
        />
      </div>

      {/* List */}
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {filtered.length === 0 ? (
          <p style={{ color: SLATE_500, padding: 30, textAlign: "center" }}>No resources match your filter criteria.</p>
        ) : (
          filtered.map((r) => {
            const sub = subjects.find((s) => s.id === r.subjectId);
            return (
              <div
                key={r.id}
                style={{
                  background: "#FFFFFF",
                  border: `1px solid ${BORDER_LIGHT}`,
                  borderRadius: 12,
                  padding: "14px 18px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 12
                }}
              >
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ fontWeight: 700, fontSize: 14.5 }}>{r.title}</span>
                    {r.year && (
                      <span style={{ fontSize: 11, background: "#EFF6FF", color: "#2563EB", padding: "1px 6px", borderRadius: 4, fontWeight: 700 }}>
                        {r.year}
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: 12.5, color: SLATE_500, marginTop: 2 }}>
                    <span style={{ fontWeight: 700, color: TEAL }}>{sub?.name || "Unknown Subject"}</span> · {r.type}
                    {r.source && ` · ${r.source}`}
                  </div>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  {sub && (
                    <button
                      onClick={() => onManageSubjectResources(sub.id)}
                      style={{
                        padding: "6px 12px",
                        borderRadius: 6,
                        border: `1px solid ${TEAL_BORDER}`,
                        background: TEAL_LIGHT,
                        color: TEAL,
                        fontSize: 12,
                        fontWeight: 700,
                        cursor: "pointer"
                      }}
                    >
                      Manage Subject Resources
                    </button>
                  )}
                  <button
                    onClick={() => deleteResource(r)}
                    style={{
                      padding: "6px 10px",
                      borderRadius: 6,
                      border: "none",
                      background: "#FEE2E2",
                      color: "#EF4444",
                      cursor: "pointer"
                    }}
                    title="Delete resource"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

// ==========================================
// Admin Requests Section
// ==========================================
function AdminRequestsSection({ requests, persistRequests }) {
  const toggleResolved = async (id) => {
    const request = requests.find((r) => r.id === id);
    if (!request) return;

    const { error } = await supabase
      .from("student_requests")
      .update({ resolved: !request.resolved })
      .eq("id", id);

    if (error) {
      console.error("Supabase request update error:", error);
      alert("Failed to update request.");
      return;
    }

    persistRequests(
      requests.map((r) =>
        r.id === id ? { ...r, resolved: !r.resolved } : r
      )
    );
  };

  const removeReq = async (id) => {
    if (confirm("Delete this request record?")) {
      const { error } = await supabase
        .from("student_requests")
        .delete()
        .eq("id", id);

      if (error) {
        console.error("Supabase request delete error:", error);
        alert("Failed to delete request.");
        return;
      }

      persistRequests(requests.filter((r) => r.id !== id));
    }
  };

  return (
    <div>
      <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 16 }}>Student Requests ({requests.length})</h3>
      {requests.length === 0 ? (
        <p style={{ color: SLATE_500 }}>No requests submitted yet.</p>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {requests.map((r) => (
            <div key={r.id} style={{
              background: "#FFFFFF",
              border: `1px solid ${BORDER_LIGHT}`,
              borderRadius: 12,
              padding: "16px 20px",
              opacity: r.resolved ? 0.6 : 1,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              gap: 16
            }}>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                  <span style={{ fontWeight: 700, fontSize: 14.5 }}>{r.subject || "General"}</span>
                  <span style={{ fontSize: 12, color: SLATE_500 }}>by {r.name || "Anonymous student"}</span>
                  {r.resolved && (
                    <span style={{ fontSize: 11, background: "#ECFDF5", color: "#10B981", padding: "2px 8px", borderRadius: 999, fontWeight: 600 }}>
                      Resolved
                    </span>
                  )}
                </div>
                <p style={{ fontSize: 14, color: SLATE_700, marginTop: 4 }}>{r.message}</p>
                <span style={{ fontSize: 11.5, color: SLATE_400, marginTop: 4, display: "block" }}>
                  {new Date(r.date).toLocaleDateString()}
                </span>
              </div>

              <div style={{ display: "flex", gap: 10 }}>
                <button
                  onClick={() => toggleResolved(r.id)}
                  style={{
                    padding: "6px 12px",
                    borderRadius: 6,
                    border: `1px solid ${r.resolved ? BORDER_LIGHT : TEAL}`,
                    background: r.resolved ? "#fff" : TEAL_LIGHT,
                    color: r.resolved ? SLATE_500 : TEAL,
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: "pointer"
                  }}
                >
                  {r.resolved ? "Mark Pending" : "Mark Resolved"}
                </button>
                <button
                  onClick={() => removeReq(r.id)}
                  style={{
                    padding: "6px 10px",
                    borderRadius: 6,
                    border: "none",
                    background: "#FEE2E2",
                    color: "#EF4444",
                    fontSize: 12,
                    cursor: "pointer"
                  }}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

createRoot(document.getElementById("root")).render(<IpsaHub />);







