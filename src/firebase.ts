import { initializeApp, getApp, getApps } from "firebase/app";
import { 
  getFirestore, 
  collection, 
  doc, 
  onSnapshot, 
  setDoc, 
  getDocs, 
  addDoc, 
  query, 
  orderBy, 
  getDoc,
  deleteDoc,
  writeBatch
} from "firebase/firestore";
import firebaseConfig from "../firebase-applet-config.json";

// Check if Firebase has been configured with real credentials
export const isFirebaseConfigured = 
  firebaseConfig && 
  firebaseConfig.apiKey && 
  firebaseConfig.apiKey !== "placeholder-key" && 
  firebaseConfig.projectId !== "placeholder-project";

let dbInstance: any = null;

if (isFirebaseConfigured) {
  try {
    const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
    dbInstance = getFirestore(app, firebaseConfig.firestoreDatabaseId);
    console.log("🔥 Firebase initialized successfully with real project:", firebaseConfig.projectId, "and database:", firebaseConfig.firestoreDatabaseId);
  } catch (error) {
    console.error("⚠️ Failed to initialize Firebase:", error);
  }
} else {
  console.log("ℹ️ Running in Local Storage Fallback Mode. Configure Firebase terms inside AI Studio UI to enable real-time sync across multiple devices.");
}

export const db = dbInstance;

// ERROR HANDLER mandated by system skill
enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: null
    },
    operationType,
    path
  };
  console.error('Firestore Error details: ', JSON.stringify(errInfo));
  // DO NOT throw error here to allow robust fallback pathways and avoid halting browser execution loops
}

// Global Types from types.ts
import { Assignment, Submission } from "./types";
import { getSeedsForClass } from "./data/assignments";

async function seedDefaultAssignments(classCode: string, seeds: Assignment[]) {
  if (!db) return;
  try {
    const batch = writeBatch(db);
    for (const assignment of seeds) {
      const docRef = doc(db, "assignments", assignment.id);
      batch.set(docRef, assignment);
    }
    await batch.commit();
    console.log(`✅ Seeded default assignments for class ${classCode} in Firestore!`);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `assignments-seed-${classCode}`);
  }
}

export async function forceSeedClassAssignments(classCode: string) {
  const uppercaseCode = classCode.toUpperCase();
  const rawSeeds = getSeedsForClass(uppercaseCode);
  if (rawSeeds.length === 0) return;

  const seeds = rawSeeds.filter(item => {
    const t = (item.title || "").toLowerCase();
    const p = (item.prompt || "").toLowerCase();
    const isForbidden = t.includes("lifelong") || t.includes("lái đò") || t.includes("sông đà") ||
                        p.includes("lifelong") || p.includes("lái đò") || p.includes("sông đà");
    return !isForbidden;
  });

  if (!isFirebaseConfigured || !db) {
    localStorage.setItem(`custom_assignments_${uppercaseCode}`, JSON.stringify(seeds));
    notifyAssignments(uppercaseCode);
    return;
  }

  try {
    const batch = writeBatch(db);
    for (const assignment of seeds) {
      const docRef = doc(db, "assignments", assignment.id);
      batch.set(docRef, assignment);
    }
    await batch.commit();
    console.log(`✅ Forced Seeded default assignments for class ${uppercaseCode} in Firestore!`);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `assignments-forceseed-${uppercaseCode}`);
  }
}

// --- LOCAL FALLBACK PUB-SUB REGISTRIES ---
type ListenerCallback<T> = (data: T) => void;

const assignmentsCallbacks: Record<string, ListenerCallback<Assignment[]>[]> = {};
const activeAssignmentCallbacks: Record<string, ListenerCallback<string>[]> = {};
const submissionsCallbacks: Record<string, ListenerCallback<Submission[]>[]> = {};

function notifyAssignments(classCode: string) {
  const uppercaseCode = classCode.toUpperCase();
  const list = assignmentsCallbacks[uppercaseCode] || [];
  const local = localStorage.getItem(`custom_assignments_${uppercaseCode}`);
  let data: Assignment[] = [];
  if (local) {
    try {
      data = JSON.parse(local) as Assignment[];
    } catch (_) {}
  }
  list.forEach((cb) => cb(data));
}

function notifyActiveAssignment(classCode: string) {
  const uppercaseCode = classCode.toUpperCase();
  const list = activeAssignmentCallbacks[uppercaseCode] || [];
  const val = localStorage.getItem(`active_assignment_id_fallback_${uppercaseCode}`) || "";
  list.forEach((cb) => cb(val));
}

function notifySubmissions(classCode: string) {
  const uppercaseCode = classCode.toUpperCase();
  const list = submissionsCallbacks[uppercaseCode] || [];
  const local = localStorage.getItem(`essay_submissions_${uppercaseCode}`);
  let data: Submission[] = [];
  if (local) {
    try {
      data = JSON.parse(local) as Submission[];
    } catch (_) {}
  }
  list.forEach((cb) => cb(data));
}

// --- FIREBASE REAL-TIME CORE SERVICES & FALLBACKS ---

// 1. Monitor the Active Assignment Selection for a specific class code
export function subscribeToActiveAssignment(classCode: string, onUpdate: (id: string) => void) {
  if (!classCode) {
    onUpdate("");
    return () => {};
  }

  const uppercaseCode = classCode.toUpperCase();
  if (!activeAssignmentCallbacks[uppercaseCode]) {
    activeAssignmentCallbacks[uppercaseCode] = [];
  }
  activeAssignmentCallbacks[uppercaseCode].push(onUpdate);

  if (!isFirebaseConfigured || !db) {
    // Local fallback: read/write locally
    const val = localStorage.getItem(`active_assignment_id_fallback_${uppercaseCode}`) || "";
    onUpdate(val);
    return () => {
      activeAssignmentCallbacks[uppercaseCode] = (activeAssignmentCallbacks[uppercaseCode] || []).filter(cb => cb !== onUpdate);
    };
  }

  const documentRef = doc(db, "config", `active_assignment_${uppercaseCode}`);
  const unsubscribe = onSnapshot(documentRef, (snapshot) => {
    if (snapshot.exists()) {
      const data = snapshot.data();
      if (data && data.assignmentId) {
        onUpdate(data.assignmentId);
      } else {
        onUpdate("");
      }
    } else {
      onUpdate("");
    }
  }, (error) => {
    handleFirestoreError(error, OperationType.GET, `config/active_assignment_${uppercaseCode}`);
  });

  return () => {
    unsubscribe();
    activeAssignmentCallbacks[uppercaseCode] = (activeAssignmentCallbacks[uppercaseCode] || []).filter(cb => cb !== onUpdate);
  };
}

// Change active assignment for a specific class code
export async function updateActiveAssignmentId(classCode: string, assignmentId: string) {
  if (!classCode) return;
  const uppercaseCode = classCode.toUpperCase();

  if (!isFirebaseConfigured || !db) {
    localStorage.setItem(`active_assignment_id_fallback_${uppercaseCode}`, assignmentId);
    notifyActiveAssignment(uppercaseCode);
    return;
  }

  try {
    const documentRef = doc(db, "config", `active_assignment_${uppercaseCode}`);
    await setDoc(documentRef, { assignmentId }, { merge: true });
    notifyActiveAssignment(uppercaseCode);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `config/active_assignment_${uppercaseCode}`);
  }
}

// 2. Monitor Assignments filtered under a classCode (dynamic, loads default seed data if database is empty)
export function subscribeToAssignments(
  classCode: string,
  onUpdate: (assignments: Assignment[]) => void
) {
  if (!classCode) {
    onUpdate([]);
    return () => {};
  }

  const uppercaseCode = classCode.toUpperCase();
  if (!assignmentsCallbacks[uppercaseCode]) {
    assignmentsCallbacks[uppercaseCode] = [];
  }
  assignmentsCallbacks[uppercaseCode].push(onUpdate);

  if (!isFirebaseConfigured || !db) {
    // Local Fallback: read from local storage
    const loadLocal = () => {
      const local = localStorage.getItem(`custom_assignments_${uppercaseCode}`);
      let parsed: Assignment[] = [];
      if (local) {
        try {
          parsed = JSON.parse(local) as Assignment[];
        } catch (_) {}
      }
      
      if (parsed.length === 0) {
        parsed = getSeedsForClass(uppercaseCode);
      }

      // Filter out forbidden assignments (The Importance of Lifelong Learning and Cảm nhận về hình tượng người lái đò)
      const cleaned = parsed.filter(item => {
        const t = (item.title || "").toLowerCase();
        const p = (item.prompt || "").toLowerCase();
        const isForbidden = t.includes("lifelong") || t.includes("lái đò") || t.includes("sông đà") ||
                            p.includes("lifelong") || p.includes("lái đò") || p.includes("sông đà");
        return !isForbidden;
      });

      localStorage.setItem(`custom_assignments_${uppercaseCode}`, JSON.stringify(cleaned));
      return cleaned;
    };
    onUpdate(loadLocal());
    return () => {
      assignmentsCallbacks[uppercaseCode] = (assignmentsCallbacks[uppercaseCode] || []).filter(cb => cb !== onUpdate);
    };
  }

  const collRef = collection(db, "assignments");
  const unsubscribe = onSnapshot(collRef, (snapshot) => {
    const docs = snapshot.docs.map((doc) => ({
      ...doc.data(),
      id: doc.id
    }) as Assignment);

    // 1. Permanently delete forbidden assignments from Firestore if they exist
    docs.forEach((docItem) => {
      const t = (docItem.title || "").toLowerCase();
      const p = (docItem.prompt || "").toLowerCase();
      const isForbidden = t.includes("lifelong") || t.includes("lái đò") || t.includes("sông đà") ||
                          p.includes("lifelong") || p.includes("lái đò") || p.includes("sông đà");
      if (isForbidden) {
        const docRef = doc(db, "assignments", docItem.id);
        deleteDoc(docRef).catch(err => console.error("Error deleting forbidden assignment:", err));
      }
    });

    // 2. Filter list of assignments for current classCode and ensure forbidden ones are removed
    const filteredList = docs.filter((d: any) => {
      if (d.classCode !== uppercaseCode) return false;
      const t = (d.title || "").toLowerCase();
      const p = (d.prompt || "").toLowerCase();
      const isForbidden = t.includes("lifelong") || t.includes("lái đò") || t.includes("sông đà") ||
                          p.includes("lifelong") || p.includes("lái đò") || p.includes("sông đà");
      return !isForbidden;
    });
    
    // Check if list is empty, and if so, perform automatic cloud-seeding
    if (filteredList.length === 0) {
      const seeds = getSeedsForClass(uppercaseCode);
      const cleanSeeds = seeds.filter(item => {
        const t = (item.title || "").toLowerCase();
        const p = (item.prompt || "").toLowerCase();
        const isForbidden = t.includes("lifelong") || t.includes("lái đò") || t.includes("sông đà") ||
                            p.includes("lifelong") || p.includes("lái đò") || p.includes("sông đà");
        return !isForbidden;
      });
      if (cleanSeeds.length > 0) {
        seedDefaultAssignments(uppercaseCode, cleanSeeds);
        return;
      }
    }
    
    onUpdate(filteredList);
  }, (error) => {
    handleFirestoreError(error, OperationType.LIST, `assignments?classCode=${uppercaseCode}`);
  });

  return () => {
    unsubscribe();
    assignmentsCallbacks[uppercaseCode] = (assignmentsCallbacks[uppercaseCode] || []).filter(cb => cb !== onUpdate);
  };
}

// Create or update custom assignment with classCode scoping
export async function saveAssignmentToCloud(classCode: string, assignment: Assignment) {
  if (!classCode) return;
  const uppercaseCode = classCode.toUpperCase();

  const assignmentWithClass = {
    ...assignment,
    classCode: uppercaseCode
  };

  if (!isFirebaseConfigured || !db) {
    // Local fallback save
    const local = localStorage.getItem(`custom_assignments_${uppercaseCode}`);
    let parsed: Assignment[] = [];
    if (local) {
      try { parsed = JSON.parse(local) as Assignment[]; } catch (_) {}
    }
    parsed = parsed.filter((a) => a.id !== assignment.id);
    parsed.push(assignmentWithClass);
    localStorage.setItem(`custom_assignments_${uppercaseCode}`, JSON.stringify(parsed));
    notifyAssignments(uppercaseCode);
    return;
  }

  try {
    await setDoc(doc(db, "assignments", assignment.id), assignmentWithClass);
    notifyAssignments(uppercaseCode);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `assignments/${assignment.id}`);
  }
}

// Delete an assignment
export async function deleteAssignmentFromCloud(classCode: string, id: string) {
  if (!classCode) return;
  const uppercaseCode = classCode.toUpperCase();

  if (!isFirebaseConfigured || !db) {
    const local = localStorage.getItem(`custom_assignments_${uppercaseCode}`);
    let parsed: Assignment[] = [];
    if (local) {
      try { parsed = JSON.parse(local) as Assignment[]; } catch (_) {}
    }
    parsed = parsed.filter((a) => a.id !== id);
    localStorage.setItem(`custom_assignments_${uppercaseCode}`, JSON.stringify(parsed));
    notifyAssignments(uppercaseCode);
    return;
  }

  try {
    await deleteDoc(doc(db, "assignments", id));
    notifyAssignments(uppercaseCode);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `assignments/${id}`);
  }
}

// 3. Monitor Central Submissions for a specific class code
export function subscribeToSubmissions(
  classCode: string,
  onUpdate: (submissions: Submission[]) => void
) {
  if (!classCode) {
    onUpdate([]);
    return () => {};
  }

  const uppercaseCode = classCode.toUpperCase();
  if (!submissionsCallbacks[uppercaseCode]) {
    submissionsCallbacks[uppercaseCode] = [];
  }
  submissionsCallbacks[uppercaseCode].push(onUpdate);

  if (!isFirebaseConfigured || !db) {
    // Local Fallback: read local store
    const loadSubs = () => {
      const local = localStorage.getItem(`essay_submissions_${uppercaseCode}`);
      return local ? JSON.parse(local) : [];
    };
    onUpdate(loadSubs());
    return () => {
      submissionsCallbacks[uppercaseCode] = (submissionsCallbacks[uppercaseCode] || []).filter(cb => cb !== onUpdate);
    };
  }

  const collRef = collection(db, "submissions");
  const q = query(collRef, orderBy("submittedAt", "desc"));

  const unsubscribe = onSnapshot(q, (snapshot) => {
    const list = snapshot.docs.map((doc) => ({
      ...doc.data(),
      id: doc.id
    }) as Submission);
    
    // Filter submissions by current studentClassCode or classCode
    const filteredList = list.filter((s: any) => s.studentClassCode === uppercaseCode);
    onUpdate(filteredList);
  }, (error) => {
    handleFirestoreError(error, OperationType.LIST, "submissions");
  });

  return () => {
    unsubscribe();
    submissionsCallbacks[uppercaseCode] = (submissionsCallbacks[uppercaseCode] || []).filter(cb => cb !== onUpdate);
  };
}

// Upload Submission
export async function submitEssayToCloud(classCode: string, submission: Submission) {
  if (!classCode) return;
  const uppercaseCode = classCode.toUpperCase();

  const submissionWithClass = {
    ...submission,
    studentClassCode: uppercaseCode
  };

  if (!isFirebaseConfigured || !db) {
    // Local Fallback store
    const local = localStorage.getItem(`essay_submissions_${uppercaseCode}`);
    let parsed: Submission[] = [];
    if (local) {
      try { parsed = JSON.parse(local) as Submission[]; } catch (_) {}
    }
    parsed = [submissionWithClass, ...parsed];
    localStorage.setItem(`essay_submissions_${uppercaseCode}`, JSON.stringify(parsed));
    notifySubmissions(uppercaseCode);
    return;
  }

  try {
    await setDoc(doc(db, "submissions", submission.id), submissionWithClass);
    notifySubmissions(uppercaseCode);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `submissions/${submission.id}`);
  }
}

// Update/Grade a Submission
export async function updateSubmissionInCloud(id: string, classCode: string, gradingData: Partial<Submission>) {
  if (!classCode) return;
  const uppercaseCode = classCode.toUpperCase();

  if (!isFirebaseConfigured || !db) {
    // Local Fallback update
    const local = localStorage.getItem(`essay_submissions_${uppercaseCode}`);
    let parsed: Submission[] = [];
    if (local) {
      try { parsed = JSON.parse(local) as Submission[]; } catch (_) {}
    }
    parsed = parsed.map(s => s.id === id ? { ...s, ...gradingData } : s);
    localStorage.setItem(`essay_submissions_${uppercaseCode}`, JSON.stringify(parsed));
    notifySubmissions(uppercaseCode);
    return;
  }

  try {
    const docRef = doc(db, "submissions", id);
    await setDoc(docRef, gradingData, { merge: true });
    notifySubmissions(uppercaseCode);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `submissions/${id}`);
  }
}

// Delete Submission
export async function deleteSubmissionFromCloud(id: string) {
  if (!isFirebaseConfigured || !db) {
    // Local Fallback delete cross-scanned for convenience
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith("essay_submissions_")) {
        const local = localStorage.getItem(key);
        if (local) {
          try {
            let parsed = JSON.parse(local) as Submission[];
            const filtered = parsed.filter(s => s.id !== id);
            if (filtered.length !== parsed.length) {
              localStorage.setItem(key, JSON.stringify(filtered));
              const classCode = key.replace("essay_submissions_", "");
              notifySubmissions(classCode);
            }
          } catch (_) {}
        }
      }
    }
    return;
  }

  try {
    await deleteDoc(doc(db, "submissions", id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `submissions/${id}`);
  }
}

// Clear all submissions for a class
export async function clearAllSubmissionsFromCloud(submissionsList: Submission[]) {
  if (!isFirebaseConfigured || !db) {
    // Local Fallback clearing
    const classCodesSet = new Set(submissionsList.map(s => s.studentClassCode.toUpperCase()));
    classCodesSet.forEach(code => {
      localStorage.setItem(`essay_submissions_${code}`, "[]");
      notifySubmissions(code);
    });
    return;
  }

  try {
    const batch = writeBatch(db);
    for (const sub of submissionsList) {
      batch.delete(doc(db, "submissions", sub.id));
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, "submissions");
  }
}
