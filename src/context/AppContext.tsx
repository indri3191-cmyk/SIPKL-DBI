import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import {
  User,
  TempatPKL,
  Mentor,
  Guru,
  Student,
  JurnalHarian,
  JurnalMingguan,
  Attendance,
  Monitoring,
  Score,
  Reflection,
  ActiveTab,
  ValidationStatus,
  MentorScoreAspects,
  GuruScoreAspects,
  SchoolSettings,
  KompetensiRPL
} from '../types';
import {
  INITIAL_USERS,
  INITIAL_TEMPAT_PKL,
  INITIAL_GURU,
  INITIAL_MENTORS,
  INITIAL_STUDENTS,
  INITIAL_JOURNALS_DAILY,
  INITIAL_JOURNALS_WEEKLY,
  INITIAL_ATTENDANCES,
  INITIAL_MONITORINGS,
  INITIAL_SCORES,
  INITIAL_REFLECTIONS,
  INITIAL_SCHOOL_SETTINGS,
  INITIAL_KOMPETENSI_RPL
} from '../data/initialData';
import {
  COLLECTIONS,
  isMysqlDriver,
  fetchCollection,
  saveDocument,
  removeDocument,
  seedInitialCollectionIfEmpty,
  seedSettingsIfEmpty
} from '../lib/dataService';
import {
  mysqlLogin,
  mysqlCheckBootstrapStatus,
  mysqlBootstrapAdmin,
  setApiSessionToken,
  getApiSessionToken
} from '../lib/mysqlApiService';

interface Toast {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}

export interface DatabaseHealthInfo {
  isHealthy: boolean;
  engine: string;
  totalCollections: number;
  totalRecords: number;
  collections: Record<string, number>;
  lastChecked: string;
  isCloudSynced: boolean;
}

interface AppContextType {
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  isLoginModalOpen: boolean;
  setIsLoginModalOpen: (open: boolean) => void;
  isCloudLoading: boolean;
  
  // Master Data
  users: User[];
  students: Student[];
  teachers: Guru[];
  mentors: Mentor[];
  places: TempatPKL[];
  kompetensiRPL: KompetensiRPL[];
  
  // Activities Data
  journalsDaily: JurnalHarian[];
  journalsWeekly: JurnalMingguan[];
  attendances: Attendance[];
  monitorings: Monitoring[];
  scores: Score[];
  reflections: Reflection[];

  // School / App Settings
  schoolSettings: SchoolSettings;
  updateSchoolSettings: (settings: Partial<SchoolSettings>) => void;
  resetSchoolSettings: () => void;

  // Kompetensi Keahlian RPL CRUD (Admin)
  addKompetensiRPL: (kompetensi: Omit<KompetensiRPL, 'id'>) => void;
  updateKompetensiRPL: (id: string, kompetensi: Partial<KompetensiRPL>) => void;
  deleteKompetensiRPL: (id: string) => void;

  // Helpers / Lookups
  getStudentById: (id: string) => Student | undefined;
  getCurrentStudent: () => Student | undefined;
  getTeacherById: (id: string) => Guru | undefined;
  getCurrentTeacher: () => Guru | undefined;
  getStudentsForTeacher: (teacher?: Guru) => Student[];
  getMentorById: (id: string) => Mentor | undefined;
  getCurrentMentor: () => Mentor | undefined;
  getStudentsForMentor: (mentor?: Mentor) => Student[];
  getPlaceById: (id: string) => TempatPKL | undefined;

  // Actions
  isMysqlMode: boolean;
  needsMysqlBootstrap: boolean;
  bootstrapMysqlAdmin: (nama: string, email: string, password: string) => Promise<{ ok: boolean; message?: string }>;
  login: (identifier: string, password?: string) => Promise<boolean>;
  logout: () => void;
  switchUser: (userId: string) => void;
  getDatabaseHealth: () => DatabaseHealthInfo;
  
  // User Management CRUD & Actions
  addUser: (userData: Omit<User, 'id'>) => User;
  updateUser: (id: string, userData: Partial<User>) => void;
  deleteUser: (id: string) => boolean;
  resetUserPassword: (id: string, newPassword?: string) => string;
  setUserForEntity: (
    type: 'siswa' | 'guru' | 'mentor',
    entityId: string,
    userData?: { email?: string; password?: string; nama?: string; role?: User['role'] }
  ) => User;

  // CRUD Master
  addStudent: (student: Omit<Student, 'id'>) => boolean;
  updateStudent: (id: string, student: Partial<Student>) => boolean;
  deleteStudent: (id: string) => void;
  
  addPlace: (place: Omit<TempatPKL, 'id'>) => void;
  updatePlace: (id: string, place: Partial<TempatPKL>) => boolean;
  deletePlace: (id: string) => void;

  addTeacher: (teacher: Omit<Guru, 'id'>) => void;
  updateTeacher: (id: string, teacher: Partial<Guru>) => void;
  deleteTeacher: (id: string) => void;

  addMentor: (mentor: Omit<Mentor, 'id'>) => void;
  updateMentor: (id: string, mentor: Partial<Mentor>) => void;
  deleteMentor: (id: string) => void;

  // CRUD Jurnal Harian
  addJournalDaily: (entry: Omit<JurnalHarian, 'id' | 'status_validasi'>) => void;
  updateJournalDaily: (id: string, entry: Partial<JurnalHarian>) => void;
  deleteJournalDaily: (id: string) => void;
  validateJournalDaily: (id: string, status: ValidationStatus, validatorName: string, note?: string) => void;

  // CRUD Jurnal Mingguan
  addJournalWeekly: (entry: Omit<JurnalMingguan, 'id' | 'status_validasi'>) => void;
  updateJournalWeekly: (id: string, entry: Partial<JurnalMingguan>) => void;
  deleteJournalWeekly: (id: string) => void;
  validateJournalWeekly: (id: string, status: ValidationStatus, validatorName: string, komentar?: string) => void;

  // CRUD Kehadiran
  addAttendance: (att: Omit<Attendance, 'id'>) => void;
  updateAttendance: (id: string, att: Partial<Attendance>) => void;
  deleteAttendance: (id: string) => void;

  // CRUD Monitoring
  addMonitoring: (mon: Omit<Monitoring, 'id'>) => void;
  updateMonitoring: (id: string, mon: Partial<Monitoring>) => void;
  deleteMonitoring: (id: string) => void;

  // Scoring
  saveMentorScore: (studentId: string, aspects: MentorScoreAspects, note?: string) => void;
  saveGuruScore: (studentId: string, aspects: GuruScoreAspects, note?: string) => void;
  
  // Reflection
  saveReflection: (reflection: Omit<Reflection, 'id' | 'tanggal'>) => void;
  deleteReflection: (studentId: string) => void;

  // Utility
  toasts: Toast[];
  addToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  removeToast: (id: string) => void;
  resetAllData: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const STORAGE_KEY_PREFIX = 'smk_db_pkl_';

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const item = localStorage.getItem(STORAGE_KEY_PREFIX + key);
    return item ? JSON.parse(item) : fallback;
  } catch {
    return fallback;
  }
}

function saveToStorage<T>(key: string, data: T) {
  try {
    localStorage.setItem(STORAGE_KEY_PREFIX + key, JSON.stringify(data));
  } catch (e) {
    console.error('Failed to save to localStorage', e);
  }
}

function loadSessionUser(users: User[]): User | null {
  try {
    const session = sessionStorage.getItem(STORAGE_KEY_PREFIX + 'session_user');
    if (session) {
      const parsed = JSON.parse(session);
      const matched = users.find(u => u.id === parsed.id);
      if (matched) return matched;
    }
  } catch {
    // Ignore session parse error
  }
  return null;
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const isMysqlMode = isMysqlDriver();
  const [users, setUsers] = useState<User[]>(() => (isMysqlMode ? [] : loadFromStorage('users', INITIAL_USERS)));
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    // In MySQL API mode, Bearer tokens live strictly in memory so do not restore unauthenticated sessionStorage user
    if (isMysqlMode && !getApiSessionToken()) return null;
    return loadSessionUser(users);
  });

  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [isCloudLoading, setIsCloudLoading] = useState(true);
  const [isCloudSynced, setIsCloudSynced] = useState(false);
  const [needsMysqlBootstrap, setNeedsMysqlBootstrap] = useState(false);

  // Entities state
  const [students, setStudents] = useState<Student[]>(() => (isMysqlMode ? [] : loadFromStorage('students', INITIAL_STUDENTS)));
  const [teachers, setTeachers] = useState<Guru[]>(() => (isMysqlMode ? [] : loadFromStorage('teachers', INITIAL_GURU)));
  const [mentors, setMentors] = useState<Mentor[]>(() => (isMysqlMode ? [] : loadFromStorage('mentors', INITIAL_MENTORS)));
  const [places, setPlaces] = useState<TempatPKL[]>(() => (isMysqlMode ? [] : loadFromStorage('places', INITIAL_TEMPAT_PKL)));
  
  const [journalsDaily, setJournalsDaily] = useState<JurnalHarian[]>(() => (isMysqlMode ? [] : loadFromStorage('journals_daily', INITIAL_JOURNALS_DAILY)));
  const [journalsWeekly, setJournalsWeekly] = useState<JurnalMingguan[]>(() => (isMysqlMode ? [] : loadFromStorage('journals_weekly', INITIAL_JOURNALS_WEEKLY)));
  const [attendances, setAttendances] = useState<Attendance[]>(() => (isMysqlMode ? [] : loadFromStorage('attendances', INITIAL_ATTENDANCES)));
  const [monitorings, setMonitorings] = useState<Monitoring[]>(() => (isMysqlMode ? [] : loadFromStorage('monitorings', INITIAL_MONITORINGS)));
  const [scores, setScores] = useState<Score[]>(() => (isMysqlMode ? [] : loadFromStorage('scores', INITIAL_SCORES)));
  const [reflections, setReflections] = useState<Reflection[]>(() => (isMysqlMode ? [] : loadFromStorage('reflections', INITIAL_REFLECTIONS)));
  const [schoolSettings, setSchoolSettings] = useState<SchoolSettings>(() => loadFromStorage('school_settings', INITIAL_SCHOOL_SETTINGS));
  const [kompetensiRPL, setKompetensiRPL] = useState<KompetensiRPL[]>(() => (isMysqlMode ? [] : loadFromStorage('kompetensi_rpl', INITIAL_KOMPETENSI_RPL)));

  const hasInitializedFromCloud = useRef(false);

  const loadAllCollectionsFromBackend = async () => {
    const [
      cloudUsers,
      cloudStudents,
      cloudTeachers,
      cloudMentors,
      cloudPlaces,
      cloudKompetensi,
      cloudJournalsDaily,
      cloudJournalsWeekly,
      cloudAttendances,
      cloudMonitorings,
      cloudScores,
      cloudReflections,
      cloudSettingsDocs
    ] = await Promise.all([
      fetchCollection<User>(COLLECTIONS.USERS),
      fetchCollection<Student>(COLLECTIONS.STUDENTS),
      fetchCollection<Guru>(COLLECTIONS.TEACHERS),
      fetchCollection<Mentor>(COLLECTIONS.MENTORS),
      fetchCollection<TempatPKL>(COLLECTIONS.PLACES),
      fetchCollection<KompetensiRPL>(COLLECTIONS.KOMPETENSI_RPL),
      fetchCollection<JurnalHarian>(COLLECTIONS.JOURNALS_DAILY),
      fetchCollection<JurnalMingguan>(COLLECTIONS.JOURNALS_WEEKLY),
      fetchCollection<Attendance>(COLLECTIONS.ATTENDANCES),
      fetchCollection<Monitoring>(COLLECTIONS.MONITORINGS),
      fetchCollection<Score>(COLLECTIONS.SCORES),
      fetchCollection<Reflection>(COLLECTIONS.REFLECTIONS),
      fetchCollection<SchoolSettings & { id: string }>(COLLECTIONS.SCHOOL_SETTINGS)
    ]);

    if (isMysqlMode) {
      setUsers(cloudUsers);
      setStudents(cloudStudents);
      setTeachers(cloudTeachers);
      setMentors(cloudMentors);
      setPlaces(cloudPlaces);
      setKompetensiRPL(cloudKompetensi);
      setJournalsDaily(cloudJournalsDaily);
      setJournalsWeekly(cloudJournalsWeekly);
      setAttendances(cloudAttendances);
      setMonitorings(cloudMonitorings);
      setScores(cloudScores);
      setReflections(cloudReflections);
      if (cloudSettingsDocs.length > 0) setSchoolSettings(cloudSettingsDocs[0]);
      return;
    }

    if (cloudUsers.length > 0) setUsers(cloudUsers);
    if (cloudStudents.length > 0) setStudents(cloudStudents);
    if (cloudTeachers.length > 0) setTeachers(cloudTeachers);
    if (cloudMentors.length > 0) setMentors(cloudMentors);
    if (cloudPlaces.length > 0) setPlaces(cloudPlaces);
    if (cloudKompetensi.length > 0) setKompetensiRPL(cloudKompetensi);
    if (cloudJournalsDaily.length > 0) setJournalsDaily(cloudJournalsDaily);
    if (cloudJournalsWeekly.length > 0) setJournalsWeekly(cloudJournalsWeekly);
    if (cloudAttendances.length > 0) setAttendances(cloudAttendances);
    if (cloudMonitorings.length > 0) setMonitorings(cloudMonitorings);
    if (cloudScores.length > 0) setScores(cloudScores);
    if (cloudReflections.length > 0) setReflections(cloudReflections);
    if (cloudSettingsDocs.length > 0) {
      const mainConf = cloudSettingsDocs[0];
      setSchoolSettings(mainConf);
    }
  };

  // Initial Database Load & Seeding
  useEffect(() => {
    async function initDatabaseData() {
      if (hasInitializedFromCloud.current) return;
      hasInitializedFromCloud.current = true;

      try {
        setIsCloudLoading(true);

        if (isMysqlMode) {
          const [bootstrapRes, publicSettings] = await Promise.all([
            mysqlCheckBootstrapStatus(),
            fetchCollection<SchoolSettings & { id: string }>(COLLECTIONS.SCHOOL_SETTINGS)
          ]);
          setNeedsMysqlBootstrap(bootstrapRes.needs_bootstrap);
          if (publicSettings.length > 0) {
            setSchoolSettings(publicSettings[0]);
          }
          setIsCloudSynced(bootstrapRes.ok);
          return;
        }

        // 1. Seed initial data if collections are empty in Firestore
        await Promise.all([
          seedInitialCollectionIfEmpty(COLLECTIONS.USERS, INITIAL_USERS),
          seedInitialCollectionIfEmpty(COLLECTIONS.STUDENTS, INITIAL_STUDENTS),
          seedInitialCollectionIfEmpty(COLLECTIONS.TEACHERS, INITIAL_GURU),
          seedInitialCollectionIfEmpty(COLLECTIONS.MENTORS, INITIAL_MENTORS),
          seedInitialCollectionIfEmpty(COLLECTIONS.PLACES, INITIAL_TEMPAT_PKL),
          seedInitialCollectionIfEmpty(COLLECTIONS.KOMPETENSI_RPL, INITIAL_KOMPETENSI_RPL),
          seedInitialCollectionIfEmpty(COLLECTIONS.JOURNALS_DAILY, INITIAL_JOURNALS_DAILY),
          seedInitialCollectionIfEmpty(COLLECTIONS.JOURNALS_WEEKLY, INITIAL_JOURNALS_WEEKLY),
          seedInitialCollectionIfEmpty(COLLECTIONS.ATTENDANCES, INITIAL_ATTENDANCES),
          seedInitialCollectionIfEmpty(COLLECTIONS.MONITORINGS, INITIAL_MONITORINGS),
          seedInitialCollectionIfEmpty(COLLECTIONS.SCORES, INITIAL_SCORES),
          seedInitialCollectionIfEmpty(COLLECTIONS.REFLECTIONS, INITIAL_REFLECTIONS),
          seedSettingsIfEmpty(COLLECTIONS.SCHOOL_SETTINGS, 'main_config', INITIAL_SCHOOL_SETTINGS)
        ]);

        // 2. Fetch fresh data from Firestore
        await loadAllCollectionsFromBackend();
        setIsCloudSynced(true);
      } catch (err) {
        console.warn('Could not complete database synchronization:', err);
      } finally {
        setIsCloudLoading(false);
      }
    }

    initDatabaseData();
  }, [isMysqlMode]);

  // Sync to localStorage
  useEffect(() => { saveToStorage('users', users); }, [users]);
  useEffect(() => { 
    if (currentUser) {
      sessionStorage.setItem(STORAGE_KEY_PREFIX + 'session_user', JSON.stringify(currentUser));
      saveToStorage('current_user', currentUser);
    } else {
      sessionStorage.removeItem(STORAGE_KEY_PREFIX + 'session_user');
      localStorage.removeItem(STORAGE_KEY_PREFIX + 'current_user');
    }
  }, [currentUser]);
  useEffect(() => { saveToStorage('students', students); }, [students]);
  useEffect(() => { saveToStorage('teachers', teachers); }, [teachers]);
  useEffect(() => { saveToStorage('mentors', mentors); }, [mentors]);
  useEffect(() => { saveToStorage('places', places); }, [places]);
  useEffect(() => { saveToStorage('journals_daily', journalsDaily); }, [journalsDaily]);
  useEffect(() => { saveToStorage('journals_weekly', journalsWeekly); }, [journalsWeekly]);
  useEffect(() => { saveToStorage('attendances', attendances); }, [attendances]);
  useEffect(() => { saveToStorage('monitorings', monitorings); }, [monitorings]);
  useEffect(() => { saveToStorage('scores', scores); }, [scores]);
  useEffect(() => { saveToStorage('reflections', reflections); }, [reflections]);
  useEffect(() => { saveToStorage('school_settings', schoolSettings); }, [schoolSettings]);
  useEffect(() => { saveToStorage('kompetensi_rpl', kompetensiRPL); }, [kompetensiRPL]);

  const addToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = Date.now().toString() + Math.random();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      removeToast(id);
    }, 4000);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  // Helpers
  const getStudentById = (id: string) => students.find(s => s.id === id);
  const getCurrentStudent = () => currentUser ? students.find(s => s.user_id === currentUser.id) : undefined;
  const getTeacherById = (id: string) => teachers.find(t => t.id === id);
  const getCurrentTeacher = () => {
    if (!currentUser) return undefined;
    return (
      teachers.find(t => t.user_id === currentUser.id) ||
      teachers.find(t => t.nama.trim().toLowerCase() === currentUser.nama.trim().toLowerCase())
    );
  };
  const getStudentsForTeacher = (targetTeacher?: Guru): Student[] => {
    const teacher = targetTeacher ?? getCurrentTeacher();
    if (!teacher) return [];
    return students.filter(st => st.guru_id === teacher.id);
  };
  const getMentorById = (id: string) => mentors.find(m => m.id === id);
  const getCurrentMentor = () => {
    if (!currentUser) return undefined;
    return (
      mentors.find(m => m.user_id === currentUser.id) ||
      mentors.find(m => m.nama.trim().toLowerCase() === currentUser.nama.trim().toLowerCase())
    );
  };
  const getStudentsForMentor = (targetMentor?: Mentor): Student[] => {
    const mentor = targetMentor ?? getCurrentMentor();
    if (!mentor) return [];

    return students.filter(st => {
      const sameMentor = Boolean(mentor.id) && st.mentor_id === mentor.id;
      const samePlace = Boolean(mentor.tempat_pkl_id) && st.tempat_pkl_id === mentor.tempat_pkl_id;

      if (mentor.tempat_pkl_id) {
        // Siswa harus ditempatkan di tempat PKL pembimbing DUDI ini
        if (!samePlace) return false;
        // Cocok langsung dengan mentor_id pembimbing ini
        if (sameMentor) return true;
        // Jika siswa belum ditentukan mentor_id-nya, ikut pembimbing di tempat PKL tersebut
        if (!st.mentor_id) return true;
        // Jika mentor_id menunjuk pembimbing lain yang juga di tempat PKL yang sama, kecualikan
        const assignedMentor = mentors.find(m => m.id === st.mentor_id);
        if (assignedMentor && assignedMentor.tempat_pkl_id === mentor.tempat_pkl_id) {
          return false;
        }
        // Fallback jika mentor_id lama tidak sinkron dengan tempat PKL aktual siswa
        return true;
      }

      return sameMentor;
    });
  };
  const getPlaceById = (id: string) => places.find(p => p.id === id);

  const bootstrapMysqlAdmin = async (
    nama: string,
    email: string,
    password: string
  ): Promise<{ ok: boolean; message?: string }> => {
    const res = await mysqlBootstrapAdmin({ nama, email, password });
    if (res.ok && res.user) {
      setNeedsMysqlBootstrap(false);
      setIsCloudLoading(true);
      try {
        await loadAllCollectionsFromBackend();
        setIsCloudSynced(true);
      } finally {
        setIsCloudLoading(false);
      }
      setCurrentUser(res.user);
      setActiveTab('dashboard');
      addToast(`Akun Admin utama ${res.user.nama} berhasil diaktifkan di MySQL!`, 'success');
      return { ok: true };
    }
    return { ok: false, message: res.message };
  };

  const login = async (identifier: string, password?: string): Promise<boolean> => {
    if (isMysqlMode) {
      const res = await mysqlLogin(identifier.trim(), password || '');
      if (res.ok && res.user) {
        setIsCloudLoading(true);
        try {
          await loadAllCollectionsFromBackend();
          setIsCloudSynced(true);
        } finally {
          setIsCloudLoading(false);
        }
        setCurrentUser(res.user);
        setActiveTab('dashboard');
        addToast(`Selamat datang kembali, ${res.user.nama}! (${res.user.role.toUpperCase()})`, 'success');
        return true;
      }
      return false;
    }

    const cleanId = identifier.trim().toLowerCase();
    
    // Find matching user by email
    let matched = users.find(u => u.email.toLowerCase() === cleanId);
    
    // If not found by email, check student NISN
    if (!matched) {
      const student = students.find(s => s.nisn.toLowerCase() === cleanId);
      if (student) {
        matched = users.find(u => u.id === student.user_id);
      }
    }

    // If not found, check teacher NIP
    if (!matched) {
      const teacher = teachers.find(t => t.nip.toLowerCase() === cleanId);
      if (teacher) {
        matched = users.find(u => u.id === teacher.user_id);
      }
    }

    if (matched) {
      // Validate password
      if (password !== undefined && password !== '') {
        const expected = matched.password || 'password123';
        if (password !== expected) {
          return false;
        }
      }

      setCurrentUser(matched);
      setActiveTab('dashboard');
      addToast(`Selamat datang kembali, ${matched.nama}! (${matched.role.toUpperCase()})`, 'success');
      return true;
    }
    return false;
  };

  const logout = () => {
    if (isMysqlMode) {
      setApiSessionToken(null);
    }
    setCurrentUser(null);
    sessionStorage.removeItem(STORAGE_KEY_PREFIX + 'session_user');
    localStorage.removeItem(STORAGE_KEY_PREFIX + 'current_user');
    addToast('Anda telah berhasil keluar dari akun.', 'info');
  };

  const switchUser = (userId: string) => {
    const target = users.find(u => u.id === userId);
    if (target) {
      setCurrentUser(target);
      addToast(`Beralih akun: ${target.nama} (${target.role.toUpperCase()})`, 'info');
    }
  };

  const updateSchoolSettings = (newSettings: Partial<SchoolSettings>) => {
    const updated = { ...schoolSettings, ...newSettings };
    setSchoolSettings(updated);
    saveDocument(COLLECTIONS.SCHOOL_SETTINGS, { ...updated, id: 'main_config' });
    addToast('Pengaturan aplikasi & data sekolah berhasil disimpan ke cloud database.', 'success');
  };

  const resetSchoolSettings = () => {
    setSchoolSettings(INITIAL_SCHOOL_SETTINGS);
    saveDocument(COLLECTIONS.SCHOOL_SETTINGS, { ...INITIAL_SCHOOL_SETTINGS, id: 'main_config' });
    addToast('Pengaturan sekolah dikembalikan ke pengaturan awal.', 'info');
  };

  const getDatabaseHealth = (): DatabaseHealthInfo => {
    const collections = {
      users: users.length,
      students: students.length,
      teachers: teachers.length,
      mentors: mentors.length,
      places: places.length,
      kompetensiRPL: kompetensiRPL.length,
      journalsDaily: journalsDaily.length,
      journalsWeekly: journalsWeekly.length,
      attendances: attendances.length,
      monitorings: monitorings.length,
      scores: scores.length,
      reflections: reflections.length,
      schoolSettings: 1
    };
    const totalRecords = Object.values(collections).reduce((a, b) => a + b, 0);
    return {
      isHealthy: true,
      engine: isMysqlMode
        ? 'MySQL Database (Hosting REST API)'
        : 'Google Cloud Firestore Realtime Database',
      totalCollections: 13,
      totalRecords,
      collections,
      lastChecked: new Date().toLocaleTimeString('id-ID'),
      isCloudSynced
    };
  };

  // User Management CRUD
  const addUser = (userData: Omit<User, 'id'>): User => {
    const newId = `usr-${userData.role}-${Date.now()}`;
    const defaultAvatar = userData.avatar || (
      userData.role === 'siswa'
        ? 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
        : userData.role === 'guru'
        ? 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80'
        : userData.role === 'mentor'
        ? 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80'
        : 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80'
    );
    const newUser: User = {
      ...userData,
      id: newId,
      password: userData.password || 'password123',
      avatar: defaultAvatar
    };
    setUsers(prev => [newUser, ...prev]);
    saveDocument(COLLECTIONS.USERS, newUser);
    addToast(`User ${newUser.nama} (${newUser.role.toUpperCase()}) berhasil dibuat di cloud database.`, 'success');
    return newUser;
  };

  const updateUser = (id: string, userData: Partial<User>) => {
    setUsers(prev => {
      const target = prev.find(u => u.id === id);
      if (target) {
        const updated = { ...target, ...userData };
        saveDocument(COLLECTIONS.USERS, updated);
        return prev.map(u => u.id === id ? updated : u);
      }
      return prev;
    });
    if (currentUser?.id === id) {
      setCurrentUser(prev => prev ? { ...prev, ...userData } : null);
    }
    addToast('Data akun pengguna berhasil diperbarui di cloud database.', 'success');
  };

  const deleteUser = (id: string): boolean => {
    if (currentUser?.id === id) {
      addToast('Tidak dapat menghapus akun yang sedang Anda gunakan saat ini!', 'error');
      return false;
    }
    const target = users.find(u => u.id === id);
    setUsers(prev => prev.filter(u => u.id !== id));
    removeDocument(COLLECTIONS.USERS, id);
    addToast(`Akun pengguna ${target?.nama || ''} telah dihapus dari cloud database.`, 'info');
    return true;
  };

  const resetUserPassword = (id: string, newPassword?: string): string => {
    const passwordToSet = newPassword || 'smk12345';
    setUsers(prev => {
      const target = prev.find(u => u.id === id);
      if (target) {
        const updated = { ...target, password: passwordToSet };
        saveDocument(COLLECTIONS.USERS, updated);
        return prev.map(u => u.id === id ? updated : u);
      }
      return prev;
    });
    if (currentUser?.id === id) {
      setCurrentUser(prev => prev ? { ...prev, password: passwordToSet } : null);
    }
    addToast(`Password berhasil di-reset menjadi: "${passwordToSet}"`, 'success');
    return passwordToSet;
  };

  const setUserForEntity = (
    type: 'siswa' | 'guru' | 'mentor',
    entityId: string,
    customData?: { email?: string; password?: string; nama?: string; role?: User['role'] }
  ): User => {
    let targetName = '';
    let currentUserId = '';

    if (type === 'siswa') {
      const st = students.find(s => s.id === entityId);
      if (st) {
        targetName = st.nama;
        currentUserId = st.user_id;
      }
    } else if (type === 'guru') {
      const g = teachers.find(t => t.id === entityId);
      if (g) {
        targetName = g.nama;
        currentUserId = g.user_id;
      }
    } else if (type === 'mentor') {
      const m = mentors.find(men => men.id === entityId);
      if (m) {
        targetName = m.nama;
        currentUserId = m.user_id;
      }
    }

    const assignedRole: User['role'] = customData?.role || type;
    const existingUser = users.find(u => u.id === currentUserId || (customData?.email && u.email.toLowerCase() === customData.email.toLowerCase()));

    if (existingUser) {
      // Update existing user (avoid overwriting hashed server password if no new password was provided)
      const resolvedPassword = customData?.password?.trim()
        ? customData.password.trim()
        : existingUser.password;
      const updatedUser: User = {
        ...existingUser,
        nama: customData?.nama || targetName || existingUser.nama,
        email: customData?.email || existingUser.email,
        ...(resolvedPassword ? { password: resolvedPassword } : {}),
        role: assignedRole
      };
      setUsers(prev => prev.map(u => u.id === existingUser.id ? updatedUser : u));
      saveDocument(COLLECTIONS.USERS, updatedUser);

      // Ensure entity links to this user
      if (type === 'siswa') updateStudent(entityId, { user_id: updatedUser.id });
      else if (type === 'guru') updateTeacher(entityId, { user_id: updatedUser.id });
      else if (type === 'mentor') updateMentor(entityId, { user_id: updatedUser.id });

      addToast(`Akun user untuk ${targetName || updatedUser.nama} berhasil disetel & disinkronkan.`, 'success');
      return updatedUser;
    } else {
      // Create new user
      const cleanName = (customData?.nama || targetName || 'user').toLowerCase().replace(/[^a-z0-9]/g, '.').replace(/\.+/g, '.').slice(0, 15);
      const generatedEmail = customData?.email || `${cleanName}.${type}@smkdharmabhakti.sch.id`;
      const generatedPassword = customData?.password || 'password123';

      const newUser = addUser({
        nama: customData?.nama || targetName,
        email: generatedEmail,
        password: generatedPassword,
        role: assignedRole
      });

      // Link to entity
      if (type === 'siswa') updateStudent(entityId, { user_id: newUser.id });
      else if (type === 'guru') updateTeacher(entityId, { user_id: newUser.id });
      else if (type === 'mentor') updateMentor(entityId, { user_id: newUser.id });

      return newUser;
    }
  };

  // Master CRUD
  const addStudent = (studentData: Omit<Student, 'id'>): boolean => {
    if (studentData.tempat_pkl_id) {
      const targetPlace = places.find(p => p.id === studentData.tempat_pkl_id);
      if (targetPlace) {
        const occupiedCount = students.filter(s => s.tempat_pkl_id === targetPlace.id).length;
        if (occupiedCount >= targetPlace.kuota) {
          addToast(
            `Ditolak: Kuota di ${targetPlace.nama_tempat} sudah penuh (${occupiedCount}/${targetPlace.kuota} siswa).`,
            'error'
          );
          return false;
        }
      }
    }

    const newId = `std-${Date.now()}`;
    const newStudent: Student = { ...studentData, id: newId };
    const initialScore: Score = {
      id: `scr-${Date.now()}`,
      student_id: newId,
      mentor_scores: { ...ZERO_MENTOR_SCORES },
      mentor_avg: 0,
      guru_scores: { ...ZERO_GURU_SCORES },
      guru_avg: 0,
      mentor_weight: 60,
      guru_weight: 40,
      total_score: 0,
      predikat: calculatePredicate(0),
      catatan_kelulusan: '',
      updated_at: new Date().toISOString().replace('T', ' ').slice(0, 16)
    };
    setStudents(prev => [newStudent, ...prev]);
    saveDocument(COLLECTIONS.STUDENTS, newStudent);
    setScores(prev => [...prev, initialScore]);
    saveDocument(COLLECTIONS.SCORES, initialScore);
    addToast(`Data siswa ${newStudent.nama} berhasil ditambahkan ke database cloud (nilai awal 0).`);
    return true;
  };

  const updateStudent = (id: string, updateData: Partial<Student>): boolean => {
    const target = students.find(s => s.id === id);
    if (!target) return false;

    if (updateData.tempat_pkl_id && updateData.tempat_pkl_id !== target.tempat_pkl_id) {
      const targetPlace = places.find(p => p.id === updateData.tempat_pkl_id);
      if (targetPlace) {
        const occupiedCount = students.filter(
          s => s.tempat_pkl_id === targetPlace.id && s.id !== id
        ).length;
        if (occupiedCount >= targetPlace.kuota) {
          addToast(
            `Ditolak: Kuota di ${targetPlace.nama_tempat} sudah penuh (${occupiedCount}/${targetPlace.kuota} siswa).`,
            'error'
          );
          return false;
        }
      }
    }

    const updated = { ...target, ...updateData };
    setStudents(prev => prev.map(s => s.id === id ? updated : s));
    saveDocument(COLLECTIONS.STUDENTS, updated);
    addToast('Data siswa berhasil diperbarui di database cloud.');
    return true;
  };

  const deleteStudent = (id: string) => {
    const target = students.find(s => s.id === id);
    const targetScores = scores.filter(sc => sc.student_id === id);
    setStudents(prev => prev.filter(s => s.id !== id));
    removeDocument(COLLECTIONS.STUDENTS, id);
    if (targetScores.length > 0) {
      setScores(prev => prev.filter(sc => sc.student_id !== id));
      targetScores.forEach(sc => removeDocument(COLLECTIONS.SCORES, sc.id));
    }
    addToast(`Data siswa ${target?.nama || ''} telah dihapus dari database cloud.`, 'info');
  };

  const addPlace = (placeData: Omit<TempatPKL, 'id'>) => {
    const newId = `pkl-${Date.now()}`;
    const newPlace: TempatPKL = { ...placeData, id: newId };
    setPlaces(prev => [newPlace, ...prev]);
    saveDocument(COLLECTIONS.PLACES, newPlace);
    addToast(`Tempat PKL ${placeData.nama_tempat} berhasil ditambahkan ke database cloud.`);
  };

  const updatePlace = (id: string, updateData: Partial<TempatPKL>): boolean => {
    const target = places.find(p => p.id === id);
    if (!target) return false;

    if (updateData.kuota !== undefined) {
      if (updateData.kuota < 1) {
        addToast('Ditolak: Kuota tempat PKL minimal 1 siswa.', 'error');
        return false;
      }
      const occupiedCount = students.filter(s => s.tempat_pkl_id === id).length;
      if (updateData.kuota < occupiedCount) {
        addToast(
          `Ditolak: Kuota tidak boleh lebih kecil dari siswa yang sudah terisi (${occupiedCount} siswa).`,
          'error'
        );
        return false;
      }
    }

    const updated = { ...target, ...updateData };
    setPlaces(prev => prev.map(p => p.id === id ? updated : p));
    saveDocument(COLLECTIONS.PLACES, updated);
    addToast('Informasi Tempat PKL berhasil diperbarui di database cloud.');
    return true;
  };

  const deletePlace = (id: string) => {
    setPlaces(prev => prev.filter(p => p.id !== id));
    removeDocument(COLLECTIONS.PLACES, id);
    addToast('Tempat PKL telah dihapus dari database cloud.', 'info');
  };

  const addTeacher = (data: Omit<Guru, 'id'>) => {
    const newId = `guru-${Date.now()}`;
    const newTeacher: Guru = { ...data, id: newId };
    setTeachers(prev => [newTeacher, ...prev]);
    saveDocument(COLLECTIONS.TEACHERS, newTeacher);
    addToast('Data Guru Pembimbing berhasil ditambahkan ke database cloud.');
  };

  const updateTeacher = (id: string, data: Partial<Guru>) => {
    setTeachers(prev => {
      const target = prev.find(t => t.id === id);
      if (target) {
        const updated = { ...target, ...data };
        saveDocument(COLLECTIONS.TEACHERS, updated);
        return prev.map(t => t.id === id ? updated : t);
      }
      return prev;
    });
    addToast('Data Guru Pembimbing berhasil diperbarui di database cloud.');
  };

  const deleteTeacher = (id: string) => {
    setTeachers(prev => prev.filter(t => t.id !== id));
    removeDocument(COLLECTIONS.TEACHERS, id);
    addToast('Data Guru Pembimbing telah dihapus dari database cloud.', 'info');
  };

  const addMentor = (data: Omit<Mentor, 'id'>) => {
    const newId = `mentor-${Date.now()}`;
    const newMentor: Mentor = { ...data, id: newId };
    setMentors(prev => [newMentor, ...prev]);
    saveDocument(COLLECTIONS.MENTORS, newMentor);
    addToast('Data Pembimbing Lapangan berhasil ditambahkan ke database cloud.');
  };

  const updateMentor = (id: string, data: Partial<Mentor>) => {
    setMentors(prev => {
      const target = prev.find(m => m.id === id);
      if (target) {
        const updated = { ...target, ...data };
        saveDocument(COLLECTIONS.MENTORS, updated);
        return prev.map(m => m.id === id ? updated : m);
      }
      return prev;
    });
    addToast('Data Pembimbing Lapangan berhasil diperbarui di database cloud.');
  };

  const deleteMentor = (id: string) => {
    setMentors(prev => prev.filter(m => m.id !== id));
    removeDocument(COLLECTIONS.MENTORS, id);
    addToast('Data Pembimbing Lapangan telah dihapus dari database cloud.', 'info');
  };

  // Kompetensi Keahlian RPL (Admin CRUD)
  const addKompetensiRPL = (data: Omit<KompetensiRPL, 'id'>) => {
    const newId = `kmp-${Date.now()}`;
    const newItem: KompetensiRPL = {
      ...data,
      id: newId,
      createdAt: new Date().toISOString()
    };
    setKompetensiRPL(prev => [...prev, newItem]);
    saveDocument(COLLECTIONS.KOMPETENSI_RPL, newItem);
    addToast(`Kompetensi RPL "${data.nama}" berhasil ditambahkan ke cloud.`);
  };

  const updateKompetensiRPL = (id: string, data: Partial<KompetensiRPL>) => {
    setKompetensiRPL(prev => {
      const target = prev.find(k => k.id === id);
      if (target) {
        const updated = { ...target, ...data };
        saveDocument(COLLECTIONS.KOMPETENSI_RPL, updated);
        return prev.map(k => k.id === id ? updated : k);
      }
      return prev;
    });
    addToast('Data Kompetensi RPL berhasil diperbarui di cloud.');
  };

  const deleteKompetensiRPL = (id: string) => {
    const target = kompetensiRPL.find(k => k.id === id);
    setKompetensiRPL(prev => prev.filter(k => k.id !== id));
    removeDocument(COLLECTIONS.KOMPETENSI_RPL, id);
    addToast(`Kompetensi RPL "${target?.nama || id}" telah dihapus dari cloud.`, 'info');
  };

  // Jurnal Harian
  const addJournalDaily = (entry: Omit<JurnalHarian, 'id' | 'status_validasi'>) => {
    const newEntry: JurnalHarian = {
      ...entry,
      id: `jrn-d-${Date.now()}`,
      status_validasi: 'pending',
      catatan_validator: ''
    };
    setJournalsDaily(prev => [newEntry, ...prev]);
    saveDocument(COLLECTIONS.JOURNALS_DAILY, newEntry);
    addToast('Jurnal Harian berhasil diserahkan ke cloud database untuk validasi.');
  };

  const updateJournalDaily = (id: string, entry: Partial<JurnalHarian>) => {
    setJournalsDaily(prev => {
      const target = prev.find(j => j.id === id);
      if (target) {
        const updated = { ...target, ...entry };
        saveDocument(COLLECTIONS.JOURNALS_DAILY, updated);
        return prev.map(j => j.id === id ? updated : j);
      }
      return prev;
    });
    addToast('Jurnal harian berhasil diperbarui di cloud database.');
  };

  const deleteJournalDaily = (id: string) => {
    setJournalsDaily(prev => prev.filter(j => j.id !== id));
    removeDocument(COLLECTIONS.JOURNALS_DAILY, id);
    addToast('Jurnal harian telah dihapus dari cloud database.', 'info');
  };

  const validateJournalDaily = (id: string, status: ValidationStatus, validatorName: string, note?: string) => {
    const dateStr = new Date().toISOString().split('T')[0] + ' ' + new Date().toTimeString().slice(0, 5);
    setJournalsDaily(prev => {
      return prev.map(j => {
        if (j.id === id) {
          const updated: JurnalHarian = {
            ...j,
            status_validasi: status,
            catatan_validator: note || (status === 'approved' ? 'Telah diverifikasi dan disetujui.' : 'Harap diperbaiki sesuai arahan.'),
            validated_by: validatorName,
            validated_at: dateStr
          };
          saveDocument(COLLECTIONS.JOURNALS_DAILY, updated);
          return updated;
        }
        return j;
      });
    });
    addToast(`Jurnal harian telah di-${status === 'approved' ? 'Setujui (Approve)' : 'Tolak (Disapprove)'} & tersinkron.`);
  };

  // Jurnal Mingguan
  const addJournalWeekly = (entry: Omit<JurnalMingguan, 'id' | 'status_validasi'>) => {
    const newEntry: JurnalMingguan = {
      ...entry,
      id: `jrn-w-${Date.now()}`,
      status_validasi: 'pending',
      komentar_pembimbing: ''
    };
    setJournalsWeekly(prev => [newEntry, ...prev]);
    saveDocument(COLLECTIONS.JOURNALS_WEEKLY, newEntry);
    addToast('Jurnal Mingguan berhasil diserahkan ke cloud database.');
  };

  const updateJournalWeekly = (id: string, entry: Partial<JurnalMingguan>) => {
    setJournalsWeekly(prev => {
      const target = prev.find(j => j.id === id);
      if (target) {
        const updated = { ...target, ...entry };
        saveDocument(COLLECTIONS.JOURNALS_WEEKLY, updated);
        return prev.map(j => j.id === id ? updated : j);
      }
      return prev;
    });
    addToast('Jurnal mingguan berhasil diperbarui di cloud database.');
  };

  const deleteJournalWeekly = (id: string) => {
    setJournalsWeekly(prev => prev.filter(j => j.id !== id));
    removeDocument(COLLECTIONS.JOURNALS_WEEKLY, id);
    addToast('Jurnal mingguan telah dihapus dari cloud database.', 'info');
  };

  const validateJournalWeekly = (id: string, status: ValidationStatus, validatorName: string, komentar?: string) => {
    const dateStr = new Date().toISOString().split('T')[0] + ' ' + new Date().toTimeString().slice(0, 5);
    setJournalsWeekly(prev => {
      return prev.map(j => {
        if (j.id === id) {
          const updated: JurnalMingguan = {
            ...j,
            status_validasi: status,
            komentar_pembimbing: komentar || j.komentar_pembimbing || (status === 'approved' ? 'Rangkuman mingguan disetujui.' : 'Perbaiki rincian kompetensi.'),
            validated_by: validatorName,
            validated_at: dateStr
          };
          saveDocument(COLLECTIONS.JOURNALS_WEEKLY, updated);
          return updated;
        }
        return j;
      });
    });
    addToast(`Jurnal mingguan telah di-${status === 'approved' ? 'Approve' : 'Disapprove'} & tersinkron.`);
  };

  // Kehadiran
  const addAttendance = (att: Omit<Attendance, 'id'>) => {
    const newAtt: Attendance = {
      ...att,
      id: `att-${Date.now()}`
    };
    setAttendances(prev => [newAtt, ...prev]);
    saveDocument(COLLECTIONS.ATTENDANCES, newAtt);
    addToast(`Presensi kehadiran (${att.status.toUpperCase()}) tercatat di cloud database.`);
  };

  const updateAttendance = (id: string, att: Partial<Attendance>) => {
    setAttendances(prev => {
      const target = prev.find(a => a.id === id);
      if (target) {
        const updated = { ...target, ...att };
        saveDocument(COLLECTIONS.ATTENDANCES, updated);
        return prev.map(a => a.id === id ? updated : a);
      }
      return prev;
    });
    addToast('Data kehadiran diperbarui di cloud database.');
  };

  const deleteAttendance = (id: string) => {
    setAttendances(prev => prev.filter(a => a.id !== id));
    removeDocument(COLLECTIONS.ATTENDANCES, id);
    addToast('Presensi telah dihapus dari cloud database.', 'info');
  };

  // Monitoring
  const addMonitoring = (mon: Omit<Monitoring, 'id'>) => {
    const newMon: Monitoring = {
      ...mon,
      id: `mon-${Date.now()}`
    };
    setMonitorings(prev => [newMon, ...prev]);
    saveDocument(COLLECTIONS.MONITORINGS, newMon);
    addToast('Form pengamatan monitoring guru pembimbing tersimpan ke cloud database.');
  };

  const updateMonitoring = (id: string, mon: Partial<Monitoring>) => {
    setMonitorings(prev => {
      const target = prev.find(m => m.id === id);
      if (target) {
        const updated = { ...target, ...mon };
        saveDocument(COLLECTIONS.MONITORINGS, updated);
        return prev.map(m => m.id === id ? updated : m);
      }
      return prev;
    });
    addToast('Data monitoring diperbarui di cloud database.');
  };

  const deleteMonitoring = (id: string) => {
    setMonitorings(prev => prev.filter(m => m.id !== id));
    removeDocument(COLLECTIONS.MONITORINGS, id);
    addToast('Data monitoring dihapus dari cloud database.', 'info');
  };

  // Scoring
  const ZERO_MENTOR_SCORES: MentorScoreAspects = {
    disiplin: 0,
    tanggung_jawab: 0,
    etika: 0,
    teknis: 0,
    komunikasi: 0,
    kerja_sama: 0,
    inisiatif: 0,
    ketelitian: 0,
    adaptasi: 0,
    kualitas_kerja: 0
  };

  const ZERO_GURU_SCORES: GuruScoreAspects = {
    jurnal: 0,
    sikap: 0,
    monitoring: 0,
    laporan: 0,
    kompetensi: 0,
    presentasi: 0
  };

  const calculatePredicate = (score: number): Score['predikat'] => {
    if (score >= 85) return 'A (Sangat Memuaskan)';
    if (score >= 75) return 'B (Memuaskan)';
    if (score >= 60) return 'C (Cukup)';
    return 'D (Perlu Remedial PKL)';
  };

  const saveMentorScore = (studentId: string, aspects: MentorScoreAspects, note?: string) => {
    if (!currentUser || (currentUser.role !== 'mentor' && currentUser.role !== 'admin')) {
      addToast('Akses Ditolak: Hanya Pembimbing DUDI dan Administrator yang dapat menyimpan nilai DUDI.', 'error');
      return;
    }
    const vals = Object.values(aspects);
    const avg = Number((vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(2));
    
    setScores(prev => {
      const existing = prev.find(s => s.student_id === studentId);
      const mentorWeight = existing?.mentor_weight || 60;
      const guruWeight = existing?.guru_weight || 40;
      const guruAvg = existing?.guru_avg || 0;
      
      const total = Number(((avg * (mentorWeight / 100)) + (guruAvg * (guruWeight / 100))).toFixed(2));
      const predikat = calculatePredicate(total);

      if (existing) {
        const updated: Score = {
          ...existing,
          mentor_scores: aspects,
          mentor_avg: avg,
          total_score: total,
          predikat,
          catatan_kelulusan: note !== undefined ? note : existing.catatan_kelulusan,
          updated_at: new Date().toISOString().replace('T', ' ').slice(0, 16)
        };
        saveDocument(COLLECTIONS.SCORES, updated);
        return prev.map(s => s.student_id === studentId ? updated : s);
      } else {
        const defaultGuruScores: GuruScoreAspects = { ...ZERO_GURU_SCORES };
        const gAvg = 0;
        const tot = Number(((avg * 0.6) + (gAvg * 0.4)).toFixed(2));
        const newScore: Score = {
          id: `scr-${Date.now()}`,
          student_id: studentId,
          mentor_scores: aspects,
          mentor_avg: avg,
          guru_scores: defaultGuruScores,
          guru_avg: gAvg,
          mentor_weight: 60,
          guru_weight: 40,
          total_score: tot,
          predikat: calculatePredicate(tot),
          catatan_kelulusan: note || '',
          updated_at: new Date().toISOString().replace('T', ' ').slice(0, 16)
        };
        saveDocument(COLLECTIONS.SCORES, newScore);
        return [...prev, newScore];
      }
    });
    addToast('Nilai Pembimbing Lapangan berhasil disimpan ke cloud database.');
  };

  const saveGuruScore = (studentId: string, aspects: GuruScoreAspects, note?: string) => {
    if (!currentUser || (currentUser.role !== 'guru' && currentUser.role !== 'admin')) {
      addToast('Akses Ditolak: Hanya Guru Pembimbing dan Administrator yang dapat menyimpan nilai Guru.', 'error');
      return;
    }
    const vals = Object.values(aspects);
    const avg = Number((vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(2));
    
    setScores(prev => {
      const existing = prev.find(s => s.student_id === studentId);
      const mentorWeight = existing?.mentor_weight || 60;
      const guruWeight = existing?.guru_weight || 40;
      const mentorAvg = existing?.mentor_avg || 0;
      
      const total = Number(((mentorAvg * (mentorWeight / 100)) + (avg * (guruWeight / 100))).toFixed(2));
      const predikat = calculatePredicate(total);

      if (existing) {
        const updated: Score = {
          ...existing,
          guru_scores: aspects,
          guru_avg: avg,
          total_score: total,
          predikat,
          catatan_kelulusan: note !== undefined ? note : existing.catatan_kelulusan,
          updated_at: new Date().toISOString().replace('T', ' ').slice(0, 16)
        };
        saveDocument(COLLECTIONS.SCORES, updated);
        return prev.map(s => s.student_id === studentId ? updated : s);
      } else {
        const defaultMentorScores: MentorScoreAspects = { ...ZERO_MENTOR_SCORES };
        const mAvg = 0;
        const tot = Number(((mAvg * 0.6) + (avg * 0.4)).toFixed(2));
        const newScore: Score = {
          id: `scr-${Date.now()}`,
          student_id: studentId,
          mentor_scores: defaultMentorScores,
          mentor_avg: mAvg,
          guru_scores: aspects,
          guru_avg: avg,
          mentor_weight: 60,
          guru_weight: 40,
          total_score: tot,
          predikat: calculatePredicate(tot),
          catatan_kelulusan: note || '',
          updated_at: new Date().toISOString().replace('T', ' ').slice(0, 16)
        };
        saveDocument(COLLECTIONS.SCORES, newScore);
        return [...prev, newScore];
      }
    });
    addToast('Nilai Guru Pembimbing berhasil disimpan ke cloud database.');
  };

  // Reflection
  const saveReflection = (refData: Omit<Reflection, 'id' | 'tanggal'>) => {
    const today = new Date().toISOString().split('T')[0];
    setReflections(prev => {
      const idx = prev.findIndex(r => r.student_id === refData.student_id);
      if (idx >= 0) {
        const updated = [...prev];
        const updatedItem: Reflection = { ...refData, id: updated[idx].id, tanggal: today };
        updated[idx] = updatedItem;
        saveDocument(COLLECTIONS.REFLECTIONS, updatedItem);
        return updated;
      }
      const newItem: Reflection = { ...refData, id: `ref-${Date.now()}`, tanggal: today };
      saveDocument(COLLECTIONS.REFLECTIONS, newItem);
      return [newItem, ...prev];
    });
    addToast('Refleksi Pengalaman PKL Anda telah tersimpan di cloud database!');
  };

  const deleteReflection = (studentId: string) => {
    const target = reflections.find(r => r.student_id === studentId);
    setReflections(prev => prev.filter(r => r.student_id !== studentId));
    if (target) {
      removeDocument(COLLECTIONS.REFLECTIONS, target.id);
    }
    addToast('Data refleksi siswa berhasil dihapus dari cloud database.', 'info');
  };

  const resetAllData = () => {
    localStorage.clear();
    setUsers(INITIAL_USERS);
    setCurrentUser(INITIAL_USERS[1]);
    setStudents(INITIAL_STUDENTS);
    setTeachers(INITIAL_GURU);
    setMentors(INITIAL_MENTORS);
    setPlaces(INITIAL_TEMPAT_PKL);
    setKompetensiRPL(INITIAL_KOMPETENSI_RPL);
    setJournalsDaily(INITIAL_JOURNALS_DAILY);
    setJournalsWeekly(INITIAL_JOURNALS_WEEKLY);
    setAttendances(INITIAL_ATTENDANCES);
    setMonitorings(INITIAL_MONITORINGS);
    setScores(INITIAL_SCORES);
    setReflections(INITIAL_REFLECTIONS);
    setSchoolSettings(INITIAL_SCHOOL_SETTINGS);
    setActiveTab('dashboard');
    addToast('Semua data berhasil di-reset ke data bawaan demo SMK Dharma Bhakti Indonesia.', 'info');
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        setCurrentUser,
        activeTab,
        setActiveTab,
        isLoginModalOpen,
        setIsLoginModalOpen,
        isCloudLoading,
        users,
        students,
        teachers,
        mentors,
        places,
        kompetensiRPL,
        journalsDaily,
        journalsWeekly,
        attendances,
        monitorings,
        scores,
        reflections,
        schoolSettings,
        updateSchoolSettings,
        resetSchoolSettings,
        addKompetensiRPL,
        updateKompetensiRPL,
        deleteKompetensiRPL,
        getStudentById,
        getCurrentStudent,
        getTeacherById,
        getCurrentTeacher,
        getStudentsForTeacher,
        getMentorById,
        getCurrentMentor,
        getStudentsForMentor,
        getPlaceById,
        isMysqlMode,
        needsMysqlBootstrap,
        bootstrapMysqlAdmin,
        login,
        logout,
        switchUser,
        addUser,
        updateUser,
        deleteUser,
        resetUserPassword,
        setUserForEntity,
        addStudent,
        updateStudent,
        deleteStudent,
        addPlace,
        updatePlace,
        deletePlace,
        addTeacher,
        updateTeacher,
        deleteTeacher,
        addMentor,
        updateMentor,
        deleteMentor,
        addJournalDaily,
        updateJournalDaily,
        deleteJournalDaily,
        validateJournalDaily,
        addJournalWeekly,
        updateJournalWeekly,
        deleteJournalWeekly,
        validateJournalWeekly,
        addAttendance,
        updateAttendance,
        deleteAttendance,
        addMonitoring,
        updateMonitoring,
        deleteMonitoring,
        saveMentorScore,
        saveGuruScore,
        saveReflection,
        deleteReflection,
        toasts,
        addToast,
        removeToast,
        resetAllData,
        getDatabaseHealth
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
