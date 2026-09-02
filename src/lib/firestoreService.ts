import {
  collection,
  doc,
  getDocs,
  setDoc,
  deleteDoc,
  writeBatch
} from 'firebase/firestore';
import { db } from './firebase';
import {
  User,
  TempatPKL,
  Guru,
  Mentor,
  Student,
  JurnalHarian,
  JurnalMingguan,
  Attendance,
  Monitoring,
  Score,
  Reflection,
  SchoolSettings,
  KompetensiRPL
} from '../types';

export const COLLECTIONS = {
  USERS: 'users',
  STUDENTS: 'students',
  TEACHERS: 'teachers',
  MENTORS: 'mentors',
  PLACES: 'places',
  JOURNALS_DAILY: 'journals_daily',
  JOURNALS_WEEKLY: 'journals_weekly',
  ATTENDANCES: 'attendances',
  MONITORINGS: 'monitorings',
  SCORES: 'scores',
  REFLECTIONS: 'reflections',
  SCHOOL_SETTINGS: 'school_settings',
  KOMPETENSI_RPL: 'kompetensi_rpl'
} as const;

// Helper to sanitize undefined values before saving to Firestore
export function sanitizeData<T>(obj: T): T {
  if (obj === null || obj === undefined) {
    return obj;
  }
  if (Array.isArray(obj)) {
    return obj.map(item => sanitizeData(item)) as unknown as T;
  }
  if (typeof obj === 'object') {
    const clean: Record<string, any> = {};
    for (const [key, value] of Object.entries(obj as Record<string, any>)) {
      if (value !== undefined) {
        clean[key] = sanitizeData(value);
      }
    }
    return clean as T;
  }
  return obj;
}

// Generic fetch collection
export async function fetchCollection<T extends { id: string }>(collectionName: string): Promise<T[]> {
  try {
    const colRef = collection(db, collectionName);
    const snapshot = await getDocs(colRef);
    const list: T[] = [];
    snapshot.forEach(docSnap => {
      list.push({ id: docSnap.id, ...(docSnap.data() as object) } as T);
    });
    return list;
  } catch (error) {
    console.warn(`Firestore fetchCollection error on [${collectionName}]:`, error);
    return [];
  }
}

// Generic upsert document
export async function saveDocument<T extends { id: string }>(collectionName: string, data: T): Promise<void> {
  try {
    const docRef = doc(db, collectionName, data.id);
    const sanitized = sanitizeData(data);
    await setDoc(docRef, sanitized, { merge: true });
  } catch (error) {
    console.error(`Firestore saveDocument error on [${collectionName}/${data.id}]:`, error);
  }
}

// Generic delete document
export async function removeDocument(collectionName: string, id: string): Promise<void> {
  try {
    const docRef = doc(db, collectionName, id);
    await deleteDoc(docRef);
  } catch (error) {
    console.error(`Firestore removeDocument error on [${collectionName}/${id}]:`, error);
  }
}

// Batch seed initial data if Firestore collection is empty
export async function seedInitialCollectionIfEmpty<T extends { id: string }>(
  collectionName: string,
  initialData: T[]
): Promise<boolean> {
  try {
    const colRef = collection(db, collectionName);
    const snapshot = await getDocs(colRef);
    if (snapshot.empty && initialData.length > 0) {
      const batch = writeBatch(db);
      initialData.forEach(item => {
        const itemRef = doc(db, collectionName, item.id);
        batch.set(itemRef, sanitizeData(item));
      });
      await batch.commit();
      return true;
    }
    return false;
  } catch (error) {
    console.warn(`Seed collection error on [${collectionName}]:`, error);
    return false;
  }
}

// Seed single settings object if empty
export async function seedSettingsIfEmpty(
  collectionName: string,
  docId: string,
  defaultData: Record<string, any>
): Promise<boolean> {
  try {
    const docRef = doc(db, collectionName, docId);
    const snapshot = await getDocs(collection(db, collectionName));
    if (snapshot.empty) {
      await setDoc(docRef, sanitizeData(defaultData));
      return true;
    }
    return false;
  } catch (error) {
    console.warn(`Seed settings error on [${collectionName}]:`, error);
    return false;
  }
}
