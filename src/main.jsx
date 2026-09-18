import React, { useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  BrowserRouter,
  Routes,
  Route,
  useNavigate,
  useLocation,
  useParams,
  useSearchParams,
  Navigate,
  Link
} from "react-router-dom";

import {
  Search, BookOpen, GraduationCap, FileText, MessageSquare,
  Info, Lock, ChevronLeft, CheckCircle2, Plus, Trash2, Pencil, X,
  ExternalLink, Download, Layers, Sparkles, Hourglass, Code2, Cpu,
  Atom, Calculator, Menu, ArrowRight, Check, CheckCheck, Folder,
  Compass, Eye, ShieldCheck, Zap, RefreshCw, Bookmark, SlidersHorizontal,
  Video, CheckSquare, Square, AlertCircle, FileCheck, Play
} from "lucide-react";

import { supabase } from "./supabaseClient";
import IPSAHubBot from "./components/IPSAHubBot";

// Icon aliases for component consistency
const EyeIcon = Eye;
const DownloadIcon = Download;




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
  // Semester 1
  { id: "math2", year: 1, semester: 1, name: "Mathematics-II (Calculus)", full: "Differential & Integral Calculus", code: "MA-101", iconType: "math", color: "#3B82F6", bg: "#EFF6FF", border: "#DBEAFE", enabledCategories: ["PYQ", "Syllabus", "Notes", "Video Lectures"] },
  { id: "bee", year: 1, semester: 1, name: "Basic Electrical Engineering", full: "Basic Electrical Circuits & Machines", code: "EE-101", iconType: "electrical", color: "#F59E0B", bg: "#FFFBEB", border: "#FEF3C7", enabledCategories: ["PYQ", "Syllabus", "Notes", "Video Lectures"] },
  { id: "english", year: 1, semester: 1, name: "Communicative English", full: "Professional Communication & English Lab", code: "HS-101", iconType: "english", color: "#6366F1", bg: "#EEF2FF", border: "#E0E7FF", enabledCategories: ["PYQ", "Syllabus", "Notes", "Video Lectures"] },
  { id: "em", year: 1, semester: 1, name: "Engineering Mechanics", full: "Statics, Dynamics & Force Systems", code: "ME-101", iconType: "mechanics", color: "#06B6D4", bg: "#ECFEFF", border: "#CFFAFE", enabledCategories: ["PYQ", "Syllabus", "Notes", "Video Lectures"] },
  { id: "fme", year: 1, semester: 1, name: "Fundamentals of Mechanical Engg.", full: "Thermodynamics, Energy & Manufacturing", code: "ME-102", iconType: "mechanics", color: "#F97316", bg: "#FFF7ED", border: "#FFEDD5", enabledCategories: ["PYQ", "Syllabus", "Notes", "Video Lectures"] },
  { id: "ac", year: 1, semester: 1, name: "Applied Chemistry", full: "Engineering Chemistry & Material Science", code: "CH-101", iconType: "chemistry", color: "#10B981", bg: "#ECFDF5", border: "#D1FAE5", enabledCategories: ["PYQ", "Syllabus", "Notes", "Video Lectures"] },

  // Semester 2
  { id: "omp", year: 1, semester: 2, name: "Optics & Modern Physics", full: "Wave Optics, Lasers & Quantum Physics", code: "PH-102", iconType: "physics", color: "#EF4444", bg: "#FEF2F2", border: "#FEE2E2", enabledCategories: ["PYQ", "Syllabus", "Notes", "Video Lectures"] },
  { id: "math1", year: 1, semester: 2, name: "Mathematics-I (Linear Algebra)", full: "Linear Algebra & Differential Equations", code: "MA-102", iconType: "math", color: "#3B82F6", bg: "#EFF6FF", border: "#DBEAFE", enabledCategories: ["PYQ", "Syllabus", "Notes", "Video Lectures"] },
  { id: "bce", year: 1, semester: 2, name: "Basic Civil Engineering", full: "Surveying, Building Materials & Construction", code: "CE-102", iconType: "civil", color: "#F97316", bg: "#FFF7ED", border: "#FFEDD5", enabledCategories: ["PYQ", "Syllabus", "Notes", "Video Lectures"] },
  { id: "bee-elec", year: 1, semester: 2, name: "Basics of Electronics Engineering", full: "Semiconductors, Diodes & Digital Electronics", code: "EC-102", iconType: "electrical", color: "#8B5CF6", bg: "#F5F3FF", border: "#EDE9FE", enabledCategories: ["PYQ", "Syllabus", "Notes", "Video Lectures"] },
  { id: "egved", year: 1, semester: 2, name: "Engineering Graphics (ED)", full: "Engineering Drawing, CAD & Projection", code: "ME-103", iconType: "graphics", color: "#EC4899", bg: "#FDF2F8", border: "#FCE7F3", enabledCategories: ["PYQ", "Syllabus", "Notes", "Video Lectures"] },
  { id: "pps", year: 1, semester: 2, name: "Programming for Problem Solving", full: "PPS (C Programming & Logic)", code: "CS-102", iconType: "code", color: "#8B5CF6", bg: "#F5F3FF", border: "#EDE9FE", enabledCategories: ["PYQ", "Syllabus", "Notes", "Video Lectures"] },
];

// Clean initial resources (No fake/mock assumptions)
const SEED_RESOURCES = [];

function uid() {
  return "res_" + Math.random().toString(36).slice(2, 9) + "_" + Date.now().toString(36).slice(-4);
}

// Canonical mapping between seed subject slug and Supabase subjects(id) bigint
const SEED_TO_DB_ID = {
  math2: 1, // MA-101 (Mathematics-I / Calculus)
  omp: 2, // PH-101 (Physics / Optics & Modern Physics)
  bee: 3, // EE-101 (Basic Electrical Engineering)
  pps: 4, // CS-101 (Programming for Problem Solving)
  bce: 5, // CE-101 (Basic Civil Engineering)
  egved: 6, // ME-101 (Engineering Graphics ED)
  ac: 7, // CH-102 (Applied Chemistry)
  math1: 8, // MA-102 (Mathematics-I / Linear Algebra)
  em: 9, // ME-102 (Engineering Mechanics)
  english: 10, // HS-102 (English & Comm. Skills)
  fme: 11, // EC-102 (Electromagnetic Fields / FME)
  "bee-elec": 12, // EE-102 (Basics of Electronics)
};

// Robust resolver to ensure subject database ID is always a numeric bigint for Postgres
function resolveSubjectDbId(subjectOrId, allSubjects = []) {
  if (!subjectOrId && subjectOrId !== 0) return null;
  if (typeof subjectOrId === "number" && Number.isInteger(subjectOrId)) return subjectOrId;
  if (typeof subjectOrId === "string" && /^\d+$/.test(subjectOrId.trim())) return parseInt(subjectOrId.trim(), 10);

  if (typeof subjectOrId === "object") {
    if (typeof subjectOrId.dbId === "number" && Number.isInteger(subjectOrId.dbId)) return subjectOrId.dbId;
    if (typeof subjectOrId.id === "number" && Number.isInteger(subjectOrId.id)) return subjectOrId.id;
    if (typeof subjectOrId.id === "string" && /^\d+$/.test(subjectOrId.id.trim())) return parseInt(subjectOrId.id.trim(), 10);
    if (subjectOrId.id && SEED_TO_DB_ID[subjectOrId.id]) return SEED_TO_DB_ID[subjectOrId.id];
  }

  const idStr = typeof subjectOrId === "object" ? subjectOrId.id : String(subjectOrId);
  if (SEED_TO_DB_ID[idStr]) return SEED_TO_DB_ID[idStr];

  if (Array.isArray(allSubjects) && allSubjects.length > 0) {
    const code = typeof subjectOrId === "object" ? subjectOrId.code : null;
    const name = typeof subjectOrId === "object" ? subjectOrId.name : null;
    if (code) {
      const match = allSubjects.find((s) => s.code && s.code.trim().toLowerCase() === code.trim().toLowerCase());
      if (match && typeof match.id === "number") return match.id;
      if (match && typeof match.dbId === "number") return match.dbId;
    }
    if (name) {
      const match = allSubjects.find((s) => s.name && s.name.trim().toLowerCase() === name.trim().toLowerCase());
      if (match && typeof match.id === "number") return match.id;
      if (match && typeof match.dbId === "number") return match.dbId;
    }
  }

  return null;
}


// File upload helper function
async function uploadResourceFile(file, subjectId) {
  try {
    const fileExt = file.name.split('.').pop();
    const fileName = `${subjectId || 'subj'}_${Date.now()}_${Math.random().toString(36).substring(2, 7)}.${fileExt}`;
    const filePath = `materials/${fileName}`;

    const { data, error } = await supabase.storage
      .from('resources')
      .upload(filePath, file, { cacheControl: '3600', upsert: true });

    if (!error && data) {
      const { data: publicUrlData } = supabase.storage
        .from('resources')
        .getPublicUrl(filePath);
      if (publicUrlData && publicUrlData.publicUrl) {
        return publicUrlData.publicUrl;
      }
    }
  } catch (err) {
    console.warn("Supabase storage notice:", err);
  }

  // Fallback to Data URL
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = (err) => reject(err);
    reader.readAsDataURL(file);
  });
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
// Scroll To Top on Route Change
// ==========================================
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);
  return null;
}

// ==========================================
// Main App Component
// ==========================================
function IpsaHubApp() {
  const navigate = useNavigate();
  const location = useLocation();

  const [subjects, setSubjects] = useState([]);
  const [resources, setResources] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search input in navbar
  const [navQuery, setNavQuery] = useState("");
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



  // Initial load and clean data migration
  useEffect(() => {
    (async () => {
      try {
        // Restore existing user auth session if available
        try {
          const { data: sessionData } = await supabase.auth.getSession();
          if (sessionData?.session?.user) {
            setAuthed(true);
          }
        } catch (authErr) {
          console.warn("Auth session check notice:", authErr);
        }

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

        // Restore frontend display properties for subjects and link numeric DB IDs
        subs = SEED_SUBJECTS.map((s) => {
          const dbId = resolveSubjectDbId(s, supabaseSubjects);
          const relevantCategories = supabaseCategories?.filter(
            (c) => (dbId && Number(c.subject_id) === Number(dbId)) || String(c.subject_id) === String(s.id)
          );

          let enabledCats = [...RESOURCE_CATEGORIES];
          if (relevantCategories && relevantCategories.length > 0) {
            enabledCats = relevantCategories
              .filter((c) => Boolean(c.enabled))
              .map((c) => {
                const norm = (c.category || "").toLowerCase();
                if (norm.includes("pyq")) return "PYQ";
                if (norm.includes("syllab")) return "Syllabus";
                if (norm.includes("note")) return "Notes";
                if (norm.includes("video") || norm.includes("lecture")) return "Video Lectures";
                return c.category;
              });
          }

          return {
            ...s,
            dbId: dbId || s.id,
            enabledCategories: enabledCats,
          };
        });

        // Map resources back to frontend subject slugs while retaining dbSubjectId
        let res = (supabaseResources || []).map((r) => {
          const matchedSubject = subs.find(
            (s) => (s.dbId && Number(s.dbId) === Number(r.subject_id)) || resolveSubjectDbId(s) === Number(r.subject_id)
          );
          const subjectId = matchedSubject ? matchedSubject.id : String(r.subject_id);
          return {
            id: r.id,
            subjectId,
            dbSubjectId: r.subject_id,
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
          };
        });

        // Filter out old legacy mock seed resources if present
        if (Array.isArray(res)) {
          res = res.filter((r) => {
            if (!r) return false;
            const isLegacyMock = ["r1", "r2", "r3", "r4", "r5", "r6", "r7", "r8", "r9"].includes(r.id) &&
              (r.title.includes("Complete Handwritten Unit 1-5") || r.title.includes("Previous 5 Years Solved") || r.title.includes("Linear Algebra & Matrices Full"));
            return !isLegacyMock;
          }).map((r) => {
            const normalizedType = r.type === "Video" ? "Video Lectures" : r.type;
            return { ...r, type: normalizedType };
          });
        } else {
          res = [];
        }

        setSubjects(subs);
        setResources(res);
        setRequests(reqs);
      } catch (err) {
        console.error("Initial load error, falling back to seed data:", err);
        setSubjects(SEED_SUBJECTS);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 3000);
  };

  const persistSubjects = async (next) => {
    setSubjects(next);
    await saveKey("subjects", next);

    try {
      const currentDbIds = subjects
        .map((s) => resolveSubjectDbId(s, subjects))
        .filter((id) => typeof id === "number");

      const nextDbIds = next
        .map((s) => resolveSubjectDbId(s, next))
        .filter((id) => typeof id === "number");

      const idsToDelete = currentDbIds.filter((id) => !nextDbIds.includes(id));

      if (idsToDelete.length > 0) {
        const { error } = await supabase
          .from("subjects")
          .delete()
          .in("id", idsToDelete);

        if (error) console.warn("Supabase subject delete warning:", error);
      }

      for (const s of next) {
        const subjectData = {
          semester: Number(s.semester) || 1,
          code: s.code || "",
          name: s.name,
          description: s.description || s.full || null,
        };

        const resolvedId = resolveSubjectDbId(s, next);

        if (typeof resolvedId === "number") {
          const { error } = await supabase
            .from("subjects")
            .update(subjectData)
            .eq("id", resolvedId);

          if (error) console.warn("Supabase subject update warning:", error);
        } else {
          const { data, error } = await supabase
            .from("subjects")
            .insert(subjectData)
            .select()
            .single();

          if (error) {
            console.warn("Supabase subject insert warning:", error);
          } else if (data) {
            s.dbId = data.id;
          }
        }
      }

      showToast("Subjects updated!");
    } catch (error) {
      console.error("Supabase subject save error:", error);
      showToast("Subjects saved locally");
    }
  };

  const persistResources = async (next) => {
    setResources(next);
    await saveKey("resources", next);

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

        if (error) console.warn("Supabase resource delete error:", error);
      }

      // Save new/updated resources
      for (const r of next) {
        const categoryMap = {
          PYQ: "pyq",
          Syllabus: "syllabus",
          Notes: "notes",
          "Video Lectures": "video",
          Video: "video"
        };
        const category = categoryMap[r.type] || (r.type ? r.type.toLowerCase() : "notes");
        const resolvedSubjectId = resolveSubjectDbId(r.dbSubjectId || r.subjectId, subjects);

        if (!resolvedSubjectId) {
          console.warn("Skipping Supabase sync for resource without numeric subject ID:", r);
          continue;
        }

        const resourceData = {
          subject_id: resolvedSubjectId,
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

          if (error) console.warn("Supabase resource update warning:", error);
        } else {
          const { data, error } = await supabase
            .from("resources")
            .insert(resourceData)
            .select()
            .single();

          if (error) {
            console.warn("Supabase resource insert warning:", error);
          } else if (data && data.id) {
            r.id = data.id;
            r.dbSubjectId = data.subject_id;
          }
        }
      }

      showToast("Resource saved successfully!");
    } catch (error) {
      console.error("Supabase resource save error:", error);
      showToast("Resource saved locally");
    }
  };


  const persistRequests = async (next) => {
    setRequests(next);
  };

  const goSubjects = (sem) => {
    if (sem !== undefined && sem !== null && sem !== "all") {
      navigate(`/subjects?sem=${sem}`);
    } else {
      navigate("/subjects");
    }
  };

  const openSubject = (s) => {
    const slug = s.code || s.id;
    navigate(`/subjects/${encodeURIComponent(slug)}`);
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
            onClick={() => { navigate("/"); window.scrollTo({ top: 0, behavior: "smooth" }); }}
            style={{
              display: "flex",
              alignItems: "center",
              cursor: "pointer",
              userSelect: "none"
            }}
          >
            <img
              src="/ipsa-logo-main-transparent.png"
              alt="IPSA HUB"
              style={{
                height: 38,
                width: "auto",
                objectFit: "contain",
                display: "block"
              }}
            />
          </div>

          {/* Centered Search — navigates to /subjects?q=... */}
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
                value={navQuery}
                onChange={(e) => setNavQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    const q = navQuery.trim();
                    if (q) {
                      navigate(`/subjects?q=${encodeURIComponent(q)}`);
                    } else {
                      navigate("/subjects");
                    }
                  }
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
              { path: "/", label: "Home" },
              { path: "/requests", label: "Requests" },
              { path: "/about", label: "About" },
            ].map((item) => (
              <span
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`nav-item ${location.pathname === item.path ? "active" : ""}`}
              >
                {item.label}
              </span>
            ))}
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
                value={navQuery}
                onChange={(e) => setNavQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    const q = navQuery.trim();
                    if (q) {
                      navigate(`/subjects?q=${encodeURIComponent(q)}`);
                    } else {
                      navigate("/subjects");
                    }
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
              { path: "/", label: "Home" },
              { path: "/requests", label: "Requests" },
              { path: "/about", label: "About" },
            ].map((item) => (
              <div
                key={item.path}
                onClick={() => {
                  navigate(item.path);
                  setMobileMenuOpen(false);
                }}
                style={{
                  padding: "10px 14px",
                  borderRadius: 8,
                  fontWeight: 600,
                  fontSize: 15,
                  cursor: "pointer",
                  background: location.pathname === item.path ? TEAL_LIGHT : "transparent",
                  color: location.pathname === item.path ? TEAL : SLATE_900
                }}
              >
                {item.label}
              </div>
            ))}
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
          <Routes>
            <Route
              path="/"
              element={
                <HomeView
                  subjects={subjects}
                  goSubjects={goSubjects}
                  openSubject={openSubject}
                />
              }
            />
            <Route
              path="/semesters"
              element={
                <SemestersView
                  subjects={subjects}
                  goSubjects={goSubjects}
                  openSubject={openSubject}
                />
              }
            />
            <Route
              path="/subjects"
              element={
                <SubjectsCatalogRoute
                  subjects={subjects}
                  openSubject={openSubject}
                />
              }
            />
            <Route
              path="/subjects/:subjectId"
              element={
                <SubjectDetailRoute
                  subjects={subjects}
                  resources={resources}
                  setReqForm={setReqForm}
                />
              }
            />
            <Route
              path="/resources"
              element={
                <GlobalResourcesView
                  subjects={subjects}
                  resources={resources}
                  openSubject={openSubject}
                />
              }
            />
            <Route
              path="/requests"
              element={
                <RequestsPortalRoute
                  subjects={subjects}
                  reqForm={reqForm}
                  setReqForm={setReqForm}
                  submitRequest={submitRequest}
                  reqSent={reqSent}
                  setReqSent={setReqSent}
                />
              }
            />
            <Route path="/about" element={<AboutDeskView />} />
            <Route
              path="/admin"
              element={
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
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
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
          <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
            <img
              src="/ipsa-logo-main-transparent.png"
              alt="IPSA HUB"
              onClick={() => { navigate("/"); window.scrollTo({ top: 0, behavior: "smooth" }); }}
              style={{
                height: 28,
                width: "auto",
                objectFit: "contain",
                display: "block",
                cursor: "pointer"
              }}
            />
            <span style={{ color: "#475569", fontSize: 13, marginLeft: 2 }}>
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
            <span onClick={() => navigate("/")} style={{ cursor: "pointer" }}>Home</span>
            <span onClick={() => navigate("/subjects")} style={{ cursor: "pointer" }}>Subjects</span>
            <span onClick={() => navigate("/resources")} style={{ cursor: "pointer" }}>Resources</span>
            <span onClick={() => navigate("/requests")} style={{ cursor: "pointer" }}>Request Material</span>
            <span onClick={() => navigate("/admin")} style={{ cursor: "pointer" }}>Admin Portal</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

// ==========================================
// Route Helper Components
// ==========================================
function SubjectsCatalogRoute({ subjects, openSubject }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const semParam = searchParams.get("sem");
  const semFilter = semParam ? (semParam === "all" ? "all" : Number(semParam)) : "all";
  const query = searchParams.get("q") || "";

  const setSemFilter = (sem) => {
    const next = new URLSearchParams(searchParams);
    if (sem === "all") {
      next.delete("sem");
    } else {
      next.set("sem", String(sem));
    }
    setSearchParams(next);
  };

  const setQuery = (q) => {
    const next = new URLSearchParams(searchParams);
    if (!q) {
      next.delete("q");
    } else {
      next.set("q", q);
    }
    setSearchParams(next);
  };

  const filteredSubjects = useMemo(() => {
    const q = query.trim().toLowerCase();
    return subjects.filter((s) => {
      const matchesSem = semFilter === "all" || s.semester === Number(semFilter);
      const matchesQ =
        !q ||
        (s.name && s.name.toLowerCase().includes(q)) ||
        (s.full && s.full.toLowerCase().includes(q)) ||
        (s.code && s.code.toLowerCase().includes(q));
      return matchesSem && matchesQ;
    });
  }, [subjects, semFilter, query]);

  return (
    <SubjectsCatalogView
      subjects={filteredSubjects}
      semFilter={semFilter}
      setSemFilter={setSemFilter}
      query={query}
      setQuery={setQuery}
      openSubject={openSubject}
    />
  );
}

function SubjectDetailRoute({ subjects, resources, setReqForm }) {
  const { subjectId } = useParams();
  const navigate = useNavigate();

  const decodedId = decodeURIComponent(subjectId || "").trim().toLowerCase();
  const subject = useMemo(() => {
    return (
      subjects.find((s) => {
        const matchId = s.id && String(s.id).toLowerCase() === decodedId;
        const matchCode = s.code && String(s.code).toLowerCase() === decodedId;
        return matchId || matchCode;
      }) || null
    );
  }, [subjects, decodedId]);

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate("/subjects");
    }
  };

  const handleOpenRequest = () => {
    if (subject) {
      setReqForm((prev) => ({ ...prev, subject: subject.name }));
    }
    navigate("/requests");
  };

  if (!subject) {
    return (
      <div style={{ textAlign: "center", padding: "80px 20px" }}>
        <Folder size={44} color={SLATE_400} style={{ margin: "0 auto 16px" }} />
        <h2 style={{ fontSize: 22, fontWeight: 700, color: SLATE_900, marginBottom: 8 }}>
          Subject Not Found
        </h2>
        <p style={{ color: SLATE_500, fontSize: 15, marginBottom: 24 }}>
          Could not find any subject matching "{subjectId}".
        </p>
        <button
          onClick={() => navigate("/subjects")}
          style={{
            padding: "10px 22px",
            borderRadius: 999,
            background: TEAL,
            color: "#FFFFFF",
            border: "none",
            fontWeight: 600,
            fontSize: 14,
            cursor: "pointer"
          }}
        >
          Return to Subjects
        </button>
      </div>
    );
  }

  return (
    <SubjectDetailView
      subject={subject}
      resources={resources.filter((r) => r.subjectId === subject.id)}
      onBack={handleBack}
      onOpenRequest={handleOpenRequest}
    />
  );
}

function RequestsPortalRoute({ subjects, reqForm, setReqForm, submitRequest, reqSent, setReqSent }) {
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const subjParam = searchParams.get("subject");
    if (subjParam) {
      setReqForm((prev) => ({ ...prev, subject: subjParam }));
    }
  }, [searchParams, setReqForm]);

  return (
    <RequestsPortalView
      subjects={subjects}
      reqForm={reqForm}
      setReqForm={setReqForm}
      submitRequest={submitRequest}
      reqSent={reqSent}
      setReqSent={setReqSent}
    />
  );
}

// ==========================================
// 1. HOME VIEW
// ==========================================
function HomeView({ subjects, goSubjects, openSubject }) {
  const navigate = useNavigate();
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
            onClick={() => navigate("/semesters")}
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

// Modern Right-Side Hero Visual - Custom Academic Ecosystem Illustration
function HeroStudyVisual() {
  return (
    <div
      className="interactive-card"
      style={{
        position: "relative",
        zIndex: 1,
        width: "100%",
        maxWidth: 580,
        aspectRatio: "4 / 3",
        borderRadius: 24,
        background: "linear-gradient(180deg, #F8FAFA 0%, #EFF5F3 100%)",
        border: `1px solid ${BORDER_LIGHT}`,
        boxShadow: "0 20px 45px -10px rgba(14, 116, 101, 0.09), 0 2px 6px rgba(0, 0, 0, 0.04)",
        overflow: "hidden",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 0,
        transition: "all 0.3s cubic-bezier(0.16, 1, 0.3, 1)"
      }}
    >
      {/* Ambient background studio glow matching brand colors */}
      <div
        style={{
          position: "absolute",
          top: "10%",
          right: "15%",
          width: 320,
          height: 240,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(14, 116, 101, 0.12) 0%, rgba(255,255,255,0) 70%)",
          filter: "blur(28px)",
          pointerEvents: "none"
        }}
      />

      {/* Main Academic Ecosystem Illustration */}
      <img
        src="/ipsa-hero-ecosystem.png"
        alt="IPSA HUB Academic Learning Ecosystem"
        style={{
          width: "100%",
          height: "100%",
          display: "block",
          objectFit: "cover",
          borderRadius: 24,
          position: "relative",
          zIndex: 1
        }}
        loading="eager"
      />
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

// 1. Create a Helper Function to Convert URLs to Viewable Embed URLs
const getEmbeddableUrl = (url) => {
  if (!url) return "";

  // Google Drive Link Conversion
  if (url.includes("drive.google.com")) {
    return url.replace(/\/view.*$/, "/preview").replace(/\/edit.*$/, "/preview");
  }

  // PDF or standard doc/image via Google Docs Embedded Viewer (Handles CORS / Direct PDFs)
  const cleanUrl = url.split("?")[0].toLowerCase();
  if (cleanUrl.endsWith(".pdf") || cleanUrl.endsWith(".docx") || cleanUrl.endsWith(".ppt") || cleanUrl.endsWith(".pptx") || cleanUrl.endsWith(".doc")) {
    return `https://docs.google.com/viewer?url=${encodeURIComponent(url)}&embedded=true`;
  }

  // Direct raw image/URL fallback
  return url;
};

// Modal Document Viewer Component (Render inside page layout)
function DocumentViewerModal({ documentUrl, title, onClose }) {
  if (!documentUrl) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "rgba(0, 0, 0, 0.7)",
        padding: 16
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="relative w-full max-w-5xl h-[85vh] bg-white rounded-xl shadow-2xl overflow-hidden flex flex-col"
        style={{
          position: "relative",
          width: "100%",
          maxWidth: 1024,
          height: "85vh",
          background: "#FFFFFF",
          borderRadius: 16,
          boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column"
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-6 py-4 border-b bg-gray-50"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "16px 24px",
            borderBottom: `1px solid ${BORDER_LIGHT}`,
            background: "#F9FAFB"
          }}
        >
          <h3 className="font-semibold text-gray-800" style={{ fontSize: 16, fontWeight: 700, color: SLATE_900, margin: 0 }}>
            {title || "Document Preview"}
          </h3>
          <button
            onClick={onClose}
            className="p-1.5 text-gray-500 hover:text-gray-800 hover:bg-gray-200 rounded-lg text-sm font-bold"
            style={{
              padding: "6px 12px",
              color: "#6B7280",
              background: "#F3F4F6",
              border: "none",
              borderRadius: 8,
              fontSize: 13,
              fontWeight: 700,
              cursor: "pointer"
            }}
          >
            ✕ Close
          </button>
        </div>

        {/* Embedded Viewer Body */}
        <div className="flex-1 w-full h-full bg-gray-100" style={{ flex: 1, width: "100%", height: "100%", background: "#F3F4F6" }}>
          <iframe
            src={documentUrl}
            className="w-full h-full border-0"
            title="Document Viewer"
            allow="autoplay"
            style={{ width: "100%", height: "100%", border: "none" }}
          />
        </div>
      </div>
    </div>
  );
}

// Helper Functions for Downloading Resources
const handleDownloadResource = async (url, fileName) => {
  if (!url) return;
  try {
    if (url.startsWith('data:')) {
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName || 'download';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      return;
    }
    const response = await fetch(url);
    const blob = await response.blob();
    const blobUrl = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = fileName || 'download';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(blobUrl);
  } catch (error) {
    console.error('Download failed:', error);
    // Fallback: direct download link / open in new tab
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName || 'download';
    link.target = '_blank';
    link.rel = 'noopener,noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
};

function StudentResourceCard({ resource }) {
  // 2. Updated "View" Button Click Handler (Inside Component)
  const [selectedDocument, setSelectedDocument] = useState(null);
  const isVideo = resource.type === "Video Lectures" || resource.type === "Video";
  const isPYQ = resource.type === "PYQ";

  const handleViewResource = (fileUrl) => {
    if (!fileUrl) return;
    if (isVideo) {
      window.open(fileUrl, '_blank', 'noopener,noreferrer');
      return;
    }
    const previewUrl = getEmbeddableUrl(fileUrl);
    setSelectedDocument(previewUrl);
  };

  return (
    <>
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

        {isVideo ? (
          <button
            onClick={() => handleViewResource(resource.url || resource.link)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg transition-colors"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              padding: "8px 14px",
              fontSize: 13,
              fontWeight: 700,
              color: "#DC2626",
              background: "#FEF2F2",
              border: "1px solid #FEE2E2",
              borderRadius: 8,
              cursor: "pointer",
              flexShrink: 0
            }}
          >
            <Play size={14} fill="currentColor" />
            <span>Watch Lecture</span>
          </button>
        ) : (
          <div className="flex items-center gap-2" style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
            {/* VIEW BUTTON */}
            <button
              onClick={() => handleViewResource(resource.url || resource.link)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                padding: "7px 13px",
                fontSize: 13,
                fontWeight: 600,
                color: "#047857",
                background: "#ECFDF5",
                border: "1px solid #A7F3D0",
                borderRadius: 8,
                cursor: "pointer",
                transition: "all 0.15s ease"
              }}
            >
              <EyeIcon className="w-4 h-4" size={15} />
              <span>View</span>
            </button>

            {/* DOWNLOAD BUTTON */}
            <button
              onClick={() => handleDownloadResource(resource.url || resource.link, resource.title)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                padding: "7px 13px",
                fontSize: 13,
                fontWeight: 600,
                color: "#374151",
                background: "#F3F4F6",
                border: "1px solid #E5E7EB",
                borderRadius: 8,
                cursor: "pointer",
                transition: "all 0.15s ease"
              }}
            >
              <DownloadIcon className="w-4 h-4" size={15} />
              <span>Download</span>
            </button>
          </div>
        )}
      </div>

      {/* 3. Modal Document Viewer Component */}
      {selectedDocument && (
        <DocumentViewerModal
          documentUrl={selectedDocument}
          title={resource.title}
          onClose={() => setSelectedDocument(null)}
        />
      )}
    </>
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

                <div className="flex items-center gap-2" style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
                  {/* VIEW BUTTON */}
                  <button
                    onClick={() => {
                      const url = r.url || r.link;
                      if (!url) return;
                      if (r.type === "Video Lectures" || r.type === "Video") {
                        window.open(url, '_blank', 'noopener,noreferrer');
                        return;
                      }
                      const previewUrl = getEmbeddableUrl(url);
                      setPreviewTitle(r.title);
                      setSelectedDocument(previewUrl);
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors"
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                      padding: "7px 13px",
                      fontSize: 13,
                      fontWeight: 600,
                      color: "#047857",
                      background: "#ECFDF5",
                      border: "1px solid #A7F3D0",
                      borderRadius: 8,
                      cursor: "pointer",
                      transition: "all 0.15s ease"
                    }}
                  >
                    <EyeIcon className="w-4 h-4" size={15} />
                    <span>View</span>
                  </button>

                  {/* DOWNLOAD BUTTON */}
                  <button
                    onClick={() => handleDownloadResource(r.url || r.link, r.title)}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                      padding: "7px 13px",
                      fontSize: 13,
                      fontWeight: 600,
                      color: "#374151",
                      background: "#F3F4F6",
                      border: "1px solid #E5E7EB",
                      borderRadius: 8,
                      cursor: "pointer",
                      transition: "all 0.15s ease"
                    }}
                  >
                    <DownloadIcon className="w-4 h-4" size={15} />
                    <span>Download</span>
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Global Modal Document Viewer Component */}
      {selectedDocument && (
        <DocumentViewerModal
          documentUrl={selectedDocument}
          title={previewTitle}
          onClose={() => setSelectedDocument(null)}
        />
      )}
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
function AboutDeskView() {
  const navigate = useNavigate();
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
            onClick={() => navigate("/subjects")}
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
            onClick={() => navigate("/requests")}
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
    ? subjects.find((s) => s.id === managingSubjectId || (s.dbId && s.dbId === managingSubjectId))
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
  const toggleCategory = async (cat) => {
    const isEnabled = enabledCategories.includes(cat);

    const next = isEnabled
      ? enabledCategories.filter((c) => c !== cat)
      : [...enabledCategories, cat];

    // Optimistically update subject in local state and cache
    const updatedSubjects = subjects.map((s) =>
      s.id === subject.id || (subject.dbId && s.dbId === subject.dbId)
        ? { ...s, enabledCategories: next }
        : s
    );
    persistSubjects(updatedSubjects);

    const categoryMap = {
      PYQ: "pyq",
      Syllabus: "syllabus",
      Notes: "notes",
      "Video Lectures": "video",
      Video: "video"
    };

    const targetDbId = resolveSubjectDbId(subject, subjects);
    const categoryKey = categoryMap[cat] || (cat ? cat.toLowerCase().trim() : "notes");
    const newEnabledState = Boolean(!isEnabled);

    if (targetDbId) {
      try {
        const { error } = await supabase
          .from("subject_categories")
          .upsert(
            {
              subject_id: targetDbId,
              category: categoryKey,
              enabled: newEnabledState,
            },
            {
              onConflict: "subject_id,category",
            }
          );

        if (error) {
          console.warn("Supabase category update warning:", error);
        }
      } catch (err) {
        console.warn("Category update error:", err);
      }
    }

    showToast(
      `${cat} ${isEnabled ? "disabled" : "enabled"} for ${subject.name}`
    );
  };

  // Form states for adding new items per category
  const [addingCategory, setAddingCategory] = useState(null); // null | "PYQ" | "Syllabus" | "Notes" | "Video Lectures"
  const [editingItem, setEditingItem] = useState(null); // resource object or null
  const [uploading, setUploading] = useState(false);
  const [uploadedFileName, setUploadedFileName] = useState("");
  const [sourceType, setSourceType] = useState("upload"); // "upload" | "link"
  const fileInputRef = useRef(null);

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
    setUploadedFileName("");
    setSourceType(cat === "Video Lectures" ? "link" : "upload");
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
    const isUploaded = item.link && (item.link.startsWith("data:") || item.link.includes("/storage/v1/object/public/"));
    setUploadedFileName(isUploaded ? "Uploaded Material" : "");
    setSourceType(item.type === "Video Lectures" || !isUploaded ? "link" : "upload");
    setFormData({
      title: item.title || "",
      year: item.year || "",
      link: item.link || "",
      source: item.source || "",
      description: item.description || ""
    });
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setUploadedFileName(file.name);

    if (!formData.title.trim()) {
      const nameWithoutExt = file.name.substring(0, file.name.lastIndexOf('.')) || file.name;
      setFormData((prev) => ({ ...prev, title: nameWithoutExt }));
    }

    try {
      const fileUrl = await uploadResourceFile(file, subject.id);
      setFormData((prev) => ({ ...prev, link: fileUrl }));
    } catch (err) {
      console.error("Upload error:", err);
      alert("Failed to process file upload.");
    } finally {
      setUploading(false);
    }
  };

  const saveResource = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    const cleanTitle = (formData.title || "").trim();
    const cleanLink = (formData.link || "").trim();

    if (!cleanTitle) {
      alert("Title is required.");
      return;
    }
    if (!cleanLink) {
      alert(sourceType === "link" ? "External link or URL is required." : "Please choose a file to upload or enter a link.");
      return;
    }

    const targetDbId = resolveSubjectDbId(subject, subjects);

    if (editingItem) {
      // Update existing item
      const updated = resources.map((r) => (r.id === editingItem.id ? {
        ...r,
        title: cleanTitle,
        year: (formData.year || "").trim(),
        link: cleanLink,
        source: (formData.source || "").trim(),
        description: (formData.description || "").trim(),
        dbSubjectId: targetDbId || r.dbSubjectId,
      } : r));
      persistResources(updated);
    } else {
      // Add new item
      const newItem = {
        id: uid(),
        subjectId: subject.id,
        dbSubjectId: targetDbId,
        type: addingCategory,
        title: cleanTitle,
        year: (formData.year || "").trim(),
        link: cleanLink,
        source: (formData.source || "").trim(),
        description: (formData.description || "").trim(),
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

  const subjectResources = resources.filter(
    (r) => r.subjectId === subject.id || (subject.dbId && Number(r.subjectId) === Number(subject.dbId)) || (r.dbSubjectId && subject.dbId && Number(r.dbSubjectId) === Number(subject.dbId))
  );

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
            Control category visibility for students and upload files/links belonging strictly to this subject.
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

            {/* Dynamic Resource Source (File Upload vs External Link) */}
            <div style={{ gridColumn: "1 / -1" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8, flexWrap: "wrap", gap: 8 }}>
                <label style={{ fontSize: 12, fontWeight: 700, color: SLATE_900 }}>
                  {addingCategory === "Video Lectures" ? "Video / Playlist URL *" : "Resource Source *"}
                </label>
                {addingCategory !== "Video Lectures" && (
                  <div style={{ display: "inline-flex", background: "#F1F5F9", padding: 3, borderRadius: 8 }}>
                    <button
                      type="button"
                      onClick={() => setSourceType("upload")}
                      style={{
                        padding: "5px 12px",
                        borderRadius: 6,
                        border: "none",
                        background: sourceType === "upload" ? "#FFFFFF" : "transparent",
                        color: sourceType === "upload" ? TEAL : SLATE_500,
                        fontWeight: sourceType === "upload" ? 700 : 600,
                        fontSize: 12,
                        cursor: "pointer",
                        boxShadow: sourceType === "upload" ? "0 1px 3px rgba(0,0,0,0.1)" : "none"
                      }}
                    >
                      📁 Upload File
                    </button>
                    <button
                      type="button"
                      onClick={() => setSourceType("link")}
                      style={{
                        padding: "5px 12px",
                        borderRadius: 6,
                        border: "none",
                        background: sourceType === "link" ? "#FFFFFF" : "transparent",
                        color: sourceType === "link" ? TEAL : SLATE_500,
                        fontWeight: sourceType === "link" ? 700 : 600,
                        fontSize: 12,
                        cursor: "pointer",
                        boxShadow: sourceType === "link" ? "0 1px 3px rgba(0,0,0,0.1)" : "none"
                      }}
                    >
                      🔗 External Link / URL
                    </button>
                  </div>
                )}
              </div>

              {sourceType === "upload" && addingCategory !== "Video Lectures" ? (
                <div>
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    style={{
                      border: `2px dashed ${formData.link ? TEAL : "#CBD5E1"}`,
                      borderRadius: 12,
                      padding: "20px 16px",
                      background: formData.link ? TEAL_LIGHT : "#F8FAFC",
                      textAlign: "center",
                      cursor: "pointer",
                      transition: "all 0.2s ease"
                    }}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".pdf,.doc,.docx,.ppt,.pptx,.jpg,.jpeg,.png,.webp"
                      onChange={handleFileUpload}
                      style={{ display: "none" }}
                    />
                    {uploading ? (
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, color: TEAL }}>
                        <RefreshCw className="animate-spin" size={20} />
                        <span style={{ fontSize: 13.5, fontWeight: 700 }}>Processing {uploadedFileName}...</span>
                      </div>
                    ) : formData.link ? (
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, color: TEAL }}>
                        <CheckCircle2 size={22} color={TEAL} />
                        <div style={{ textAlign: "left" }}>
                          <div style={{ fontSize: 14, fontWeight: 700 }}>File Ready: {uploadedFileName || "Uploaded Material"}</div>
                          <div style={{ fontSize: 12, color: SLATE_500 }}>Click to replace file or choose another</div>
                        </div>
                      </div>
                    ) : (
                      <div>
                        <FileCheck size={26} color={TEAL} style={{ margin: "0 auto 6px" }} />
                        <div style={{ fontSize: 14, fontWeight: 700, color: SLATE_900 }}>Click to Select File</div>
                        <div style={{ fontSize: 12, color: SLATE_500, marginTop: 2 }}>Supports PDF, PPT, Word (.docx), JPG, PNG</div>
                      </div>
                    )}
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 6 }}>
                    <span style={{ fontSize: 11.5, color: SLATE_500 }}>Uploaded files are hosted via Supabase Storage.</span>
                    <button
                      type="button"
                      onClick={() => setSourceType("link")}
                      style={{ fontSize: 11.5, color: TEAL, background: "none", border: "none", cursor: "pointer", fontWeight: 600, padding: 0 }}
                    >
                      Or paste a Google Drive / Web link instead →
                    </button>
                  </div>
                </div>
              ) : (
                <div>
                  <input
                    type="url"
                    placeholder={
                      addingCategory === "Video Lectures"
                        ? "https://youtube.com/playlist?... or https://youtu.be/..."
                        : "https://drive.google.com/... or direct resource URL"
                    }
                    value={formData.link}
                    onChange={(e) => setFormData({ ...formData, link: e.target.value })}
                    style={{ width: "100%", padding: "10px 14px", borderRadius: 8, border: `1px solid ${BORDER_LIGHT}`, fontSize: 13.5, boxSizing: "border-box" }}
                  />
                  <div style={{ fontSize: 11.5, color: SLATE_500, marginTop: 5 }}>
                    Enter any valid external link (Google Drive, Dropbox, OneDrive, or web link). No file upload required.
                  </div>
                </div>
              )}
            </div>

            <div>
              <label style={{ display: "block", fontSize: 12, fontWeight: 700, marginBottom: 4 }}>
                Source / Contributor / Faculty (Optional)
              </label>
              <input
                placeholder="e.g. Department Faculty, Exam Cell"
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
    const matchesSub = filterSub === "all" || r.subjectId === filterSub || (r.dbSubjectId && String(r.dbSubjectId) === String(filterSub));
    const matchesCat = filterCat === "all" || r.type === filterCat;
    const sub = subjects.find((s) => s.id === r.subjectId || s.dbId === r.subjectId || (r.dbSubjectId && s.dbId === r.dbSubjectId));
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

export default function IpsaHub() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <IpsaHubApp />
      <IPSAHubBot />
    </BrowserRouter>
  );
}

createRoot(document.getElementById("root")).render(<IpsaHub />);
