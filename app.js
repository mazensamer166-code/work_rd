import {
  initializeApp,
  deleteApp,
} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import {
  getAuth,
  setPersistence,
  browserLocalPersistence,
  inMemoryPersistence,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import {
  getFirestore,
  collection,
  doc,
  getDoc,
  getDocFromServer,
  onSnapshot,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  limit,
  serverTimestamp,
} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { firebaseConfig, DB_CONFIG, AUTH_CONFIG } from './config.js?v=20261214d';
import { INITIAL_SCHEDULE_DATA } from './seed-data.js?v=20261214d';

// ==================== CONSTANTS & THEMES ====================
const UI_STORAGE_KEY = 'study_schedule_ui_state_v1';
const DATA_STORAGE_KEY = 'study_schedule_data_v1';
const AUTH_SESSION_STORAGE_KEY = 'study_schedule_auth_session_v1';

const PERMISSION_DEFINITIONS = [
  { key: 'add', label: 'إضافة' },
  { key: 'edit', label: 'تعديل' },
  { key: 'duplicate', label: 'تكرار' },
  { key: 'delete', label: 'حذف' },
  { key: 'grades', label: 'تعديل الصفوف' },
];

const DEFAULT_ADMIN_PERMISSIONS = {
  add: false,
  edit: false,
  duplicate: false,
  delete: false,
  grades: false,
};

const SUPER_ADMIN_PERMISSIONS = {
  add: true,
  edit: true,
  duplicate: true,
  delete: true,
  grades: true,
};

const OperationType = {
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  LIST: 'list',
  GET: 'get',
  WRITE: 'write',
};

const GRADE_THEMES = {
  emerald: {
    headerBg:
      'from-emerald-600 to-teal-600 dark:from-emerald-700 dark:to-teal-800',
    cardBorder: 'border-emerald-200/80 dark:border-emerald-800/70',
    treeColor: 'text-emerald-500 dark:text-emerald-400',
    catBg:
      'bg-emerald-50/70 dark:bg-emerald-950/30 hover:bg-emerald-100/70 dark:hover:bg-emerald-900/40',
    catIcon:
      'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/70 dark:text-emerald-300',
    badge:
      'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-300 dark:border-emerald-800',
    tabActive:
      'bg-emerald-600 text-white border-emerald-600 shadow-sm shadow-emerald-500/20',
    itemHover: 'hover:border-emerald-300 dark:hover:border-emerald-700',
  },
  blue: {
    headerBg:
      'from-blue-600 to-indigo-600 dark:from-blue-700 dark:to-indigo-800',
    cardBorder: 'border-blue-200/80 dark:border-blue-800/70',
    treeColor: 'text-blue-500 dark:text-blue-400',
    catBg:
      'bg-blue-50/70 dark:bg-blue-950/30 hover:bg-blue-100/70 dark:hover:bg-blue-900/40',
    catIcon: 'bg-blue-100 text-blue-700 dark:bg-blue-900/70 dark:text-blue-300',
    badge:
      'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-950/70 dark:text-blue-300 dark:border-blue-800',
    tabActive:
      'bg-blue-600 text-white border-blue-600 shadow-sm shadow-blue-500/20',
    itemHover: 'hover:border-blue-300 dark:hover:border-blue-700',
  },
  purple: {
    headerBg:
      'from-purple-600 to-fuchsia-600 dark:from-purple-700 dark:to-fuchsia-800',
    cardBorder: 'border-purple-200/80 dark:border-purple-800/70',
    treeColor: 'text-purple-500 dark:text-purple-400',
    catBg:
      'bg-purple-50/70 dark:bg-purple-950/30 hover:bg-purple-100/70 dark:hover:bg-purple-900/40',
    catIcon:
      'bg-purple-100 text-purple-700 dark:bg-purple-900/70 dark:text-purple-300',
    badge:
      'bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-950/70 dark:text-purple-300 dark:border-purple-800',
    tabActive:
      'bg-purple-600 text-white border-purple-600 shadow-sm shadow-purple-500/20',
    itemHover: 'hover:border-purple-300 dark:hover:border-purple-700',
  },
  amber: {
    headerBg:
      'from-amber-500 to-orange-600 dark:from-amber-600 dark:to-orange-700',
    cardBorder: 'border-amber-200/80 dark:border-amber-800/70',
    treeColor: 'text-amber-500 dark:text-amber-400',
    catBg:
      'bg-amber-50/70 dark:bg-amber-950/30 hover:bg-amber-100/70 dark:hover:bg-amber-900/40',
    catIcon:
      'bg-amber-100 text-amber-700 dark:bg-amber-900/70 dark:text-amber-300',
    badge:
      'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/70 dark:text-amber-300 dark:border-amber-800',
    tabActive:
      'bg-amber-600 text-white border-amber-600 shadow-sm shadow-amber-500/20',
    itemHover: 'hover:border-amber-300 dark:hover:border-amber-700',
  },
};

const BADGE_STYLES = {
  success:
    'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-300 dark:border-emerald-800',
  info: 'bg-sky-100 text-sky-800 border-sky-200 dark:bg-sky-950/70 dark:text-sky-300 dark:border-sky-800',
  price:
    'bg-indigo-900 text-white border-indigo-950 dark:bg-indigo-600 dark:text-white dark:border-indigo-500',
  warning:
    'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/70 dark:text-amber-300 dark:border-amber-800',
  danger:
    'bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-950/70 dark:text-rose-300 dark:border-rose-800',
  neutral:
    'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
};

const BADGE_TYPE_LABELS = [
  { value: 'success', label: 'نجاح / متاح (أخضر)' },
  { value: 'info', label: 'معلومة (أزرق)' },
  { value: 'price', label: 'سعر (أزرق غامق)' },
  { value: 'warning', label: 'تنبيه / موعد (برتقالي)' },
  { value: 'danger', label: 'مغلق / هام جداً (أحمر)' },
  { value: 'neutral', label: 'محايد (رمادي)' },
];

// ==================== APPLICATION STATE ====================
let mindMapData = [];
let searchQuery = '';
let firebaseApp = null;
let auth = null;
let db = null;
let scheduleDocRef = null;
let isCloudConfigured = false;
let isSeeding = false;

let currentUser = null;
let currentUserProfile = null;
let isAuthSubmitting = false;
let isCreatingAdmin = false;
let unsubscribeSchedule = null;
let unsubscribeUserProfile = null;
let unsubscribeUsersDirectory = null;
let usersDirectory = [];
let sessionIntervalId = null;

let editingTarget = null; // { gradeId, categoryId, itemIndex } | null
let editingCategoryTarget = null; // { gradeId, categoryId } | null
let editingGradeId = null; // string | null
let detailTarget = null; // { gradeId, categoryId, itemIndex } | null
let confirmCallback = null;
let toastTimer = null;
let hasInitialCollapsed = false;
let isDuplicating = false;

function loadUiState() {
  const prefersDark =
    window.matchMedia &&
    window.matchMedia('(prefers-color-scheme: dark)').matches;
  const fallback = {
    selectedGrade: 'all',
    collapsedCategories: {},
    isDark: prefersDark,
  };
  try {
    const raw = localStorage.getItem(UI_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return {
      selectedGrade: parsed.selectedGrade || 'all',
      collapsedCategories:
        parsed.collapsedCategories &&
        typeof parsed.collapsedCategories === 'object'
          ? parsed.collapsedCategories
          : {},
      isDark: typeof parsed.isDark === 'boolean' ? parsed.isDark : prefersDark,
    };
  } catch {
    return fallback;
  }
}

let uiState = loadUiState();

function saveUiState() {
  try {
    localStorage.setItem(UI_STORAGE_KEY, JSON.stringify(uiState));
  } catch {
    // Ignore storage quota or private-browsing errors
  }
}

function saveDataToLocalStorage(grades) {
  try {
    localStorage.setItem(
      DATA_STORAGE_KEY,
      JSON.stringify({
        grades,
        updatedAt: new Date().toISOString(),
      })
    );
  } catch {
    // Ignore storage quota or private-browsing errors
  }
}

function loadDataFromLocalStorage() {
  try {
    const raw = localStorage.getItem(DATA_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed?.grades) && parsed.grades.length > 0) {
      return parsed.grades;
    }
    return null;
  } catch {
    return null;
  }
}

// ==================== DOM ELEMENTS ====================
const els = {
  // Auth Gate
  authGateScreen: document.getElementById('authGateScreen'),
  authenticatedWorkspace: document.getElementById('authenticatedWorkspace'),
  loginThemeBtn: document.getElementById('loginThemeBtn'),
  authGateHeading: document.getElementById('authGateHeading'),
  authGateSubheading: document.getElementById('authGateSubheading'),
  authGateErrorBox: document.getElementById('authGateErrorBox'),
  authLoginForm: document.getElementById('authLoginForm'),
  loginEmailInput: document.getElementById('loginEmailInput'),
  loginPasswordInput: document.getElementById('loginPasswordInput'),
  toggleLoginPasswordBtn: document.getElementById('toggleLoginPasswordBtn'),
  authSubmitBtn: document.getElementById('authSubmitBtn'),
  authSubmitBtnText: document.getElementById('authSubmitBtnText'),

  // Workspace Header & User Controls
  dbSyncBadge: document.getElementById('dbSyncBadge'),
  dbSyncDot: document.getElementById('dbSyncDot'),
  dbSyncText: document.getElementById('dbSyncText'),
  authUserSummary: document.getElementById('authUserSummary'),
  authUserRoleLabel: document.getElementById('authUserRoleLabel'),
  sessionCountdownLabel: document.getElementById('sessionCountdownLabel'),
  mobileOpenUsersBtn: document.getElementById('mobileOpenUsersBtn'),
  openUsersModalBtn: document.getElementById('openUsersModalBtn'),
  mobileLogoutBtn: document.getElementById('mobileLogoutBtn'),
  logoutBtn: document.getElementById('logoutBtn'),
  mobileAddCategoryBtn: document.getElementById('mobileAddCategoryBtn'),
  desktopAddCategoryBtn: document.getElementById('desktopAddCategoryBtn'),
  mobileAddBtn: document.getElementById('mobileAddBtn'),
  desktopAddBtn: document.getElementById('desktopAddBtn'),
  mobileThemeBtn: document.getElementById('mobileThemeBtn'),
  desktopThemeBtn: document.getElementById('desktopThemeBtn'),
  searchInput: document.getElementById('searchInput'),
  clearSearch: document.getElementById('clearSearch'),
  viewMindmapBtn: document.getElementById('viewMindmapBtn'),
  mindmapControls: document.getElementById('mindmapControls'),
  expandAllBtn: document.getElementById('expandAllBtn'),
  collapseAllBtn: document.getElementById('collapseAllBtn'),
  gradeFilters: document.getElementById('gradeFilters'),

  statusAlert: document.getElementById('statusAlert'),
  statusAlertIcon: document.getElementById('statusAlertIcon'),
  statusAlertTitle: document.getElementById('statusAlertTitle'),
  statusAlertMessage: document.getElementById('statusAlertMessage'),
  dismissAlertBtn: document.getElementById('dismissAlertBtn'),
  loadingState: document.getElementById('loadingState'),

  rootBanner: document.getElementById('rootBanner'),
  totalItemsBadge: document.getElementById('totalItemsBadge'),
  mindmapContainer: document.getElementById('mindmapContainer'),
  emptyState: document.getElementById('emptyState'),
  resetAllBtn: document.getElementById('resetAllBtn'),

  lastSavedLabel: document.getElementById('lastSavedLabel'),
  copySummaryBtn: document.getElementById('copySummaryBtn'),

  // Detail Modal
  detailModal: document.getElementById('detailModal'),
  detailGradeBadge: document.getElementById('detailGradeBadge'),
  detailCategoryBadge: document.getElementById('detailCategoryBadge'),
  detailPinnedBadge: document.getElementById('detailPinnedBadge'),
  detailTitle: document.getElementById('detailTitle'),
  detailBody: document.getElementById('detailBody'),
  detailBadges: document.getElementById('detailBadges'),
  detailDuplicateBtn: document.getElementById('detailDuplicateBtn'),
  detailEditBtn: document.getElementById('detailEditBtn'),
  detailDeleteBtn: document.getElementById('detailDeleteBtn'),
  closeDetailX: document.getElementById('closeDetailX'),
  closeDetailBtn: document.getElementById('closeDetailBtn'),

  // Add/Edit Item Modal
  formModal: document.getElementById('formModal'),
  formModalTitleText: document.getElementById('formModalTitleText'),
  itemForm: document.getElementById('itemForm'),
  formGradeSelect: document.getElementById('formGradeSelect'),
  formCategorySelect: document.getElementById('formCategorySelect'),
  formItemOrder: document.getElementById('formItemOrder'),
  formItemTitle: document.getElementById('formItemTitle'),
  formItemDetails: document.getElementById('formItemDetails'),
  formItemPinned: document.getElementById('formItemPinned'),
  badgesInputsContainer: document.getElementById('badgesInputsContainer'),
  addBadgeFieldBtn: document.getElementById('addBadgeFieldBtn'),
  closeFormX: document.getElementById('closeFormX'),
  cancelFormBtn: document.getElementById('cancelFormBtn'),

  // Add/Edit Category Modal
  categoryModal: document.getElementById('categoryModal'),
  categoryModalIcon: document.getElementById('categoryModalIcon'),
  categoryModalTitleText: document.getElementById('categoryModalTitleText'),
  categoryForm: document.getElementById('categoryForm'),
  categoryGradeSelect: document.getElementById('categoryGradeSelect'),
  categoryIconSelect: document.getElementById('categoryIconSelect'),
  categoryOrderSelect: document.getElementById('categoryOrderSelect'),
  categoryTitleInput: document.getElementById('categoryTitleInput'),
  categoryDetailsInput: document.getElementById('categoryDetailsInput'),
  categoryPinnedInput: document.getElementById('categoryPinnedInput'),
  categoryBadgesInputsContainer: document.getElementById(
    'categoryBadgesInputsContainer'
  ),
  addCategoryBadgeFieldBtn: document.getElementById('addCategoryBadgeFieldBtn'),
  deleteCategoryBtn: document.getElementById('deleteCategoryBtn'),
  closeCategoryX: document.getElementById('closeCategoryX'),
  cancelCategoryBtn: document.getElementById('cancelCategoryBtn'),

  // Edit Grade Modal
  gradeModal: document.getElementById('gradeModal'),
  gradeForm: document.getElementById('gradeForm'),
  gradeTitleInput: document.getElementById('gradeTitleInput'),
  gradeShortTitleInput: document.getElementById('gradeShortTitleInput'),
  closeGradeX: document.getElementById('closeGradeX'),
  cancelGradeBtn: document.getElementById('cancelGradeBtn'),

  // Confirm Modal
  confirmModal: document.getElementById('confirmModal'),
  confirmTitle: document.getElementById('confirmTitle'),
  confirmMessage: document.getElementById('confirmMessage'),
  confirmCancelBtn: document.getElementById('confirmCancelBtn'),
  confirmActionBtn: document.getElementById('confirmActionBtn'),

  // Super Admin Users Modal
  usersModal: document.getElementById('usersModal'),
  usersCountLabel: document.getElementById('usersCountLabel'),
  closeUsersX: document.getElementById('closeUsersX'),
  closeUsersBtn: document.getElementById('closeUsersBtn'),
  createAdminForm: document.getElementById('createAdminForm'),
  newAdminNameInput: document.getElementById('newAdminNameInput'),
  newAdminEmailInput: document.getElementById('newAdminEmailInput'),
  newAdminPasswordInput: document.getElementById('newAdminPasswordInput'),
  newAdminApprovedInput: document.getElementById('newAdminApprovedInput'),
  newAdminPermAdd: document.getElementById('newAdminPermAdd'),
  newAdminPermEdit: document.getElementById('newAdminPermEdit'),
  newAdminPermDuplicate: document.getElementById('newAdminPermDuplicate'),
  newAdminPermDelete: document.getElementById('newAdminPermDelete'),
  newAdminPermGrades: document.getElementById('newAdminPermGrades'),
  createAdminSubmitBtn: document.getElementById('createAdminSubmitBtn'),
  usersListContainer: document.getElementById('usersListContainer'),

  // Toast
  toast: document.getElementById('toast'),
  toastMessage: document.getElementById('toastMessage'),
};

// ==================== HELPERS ====================
function refreshIcons() {
  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }
}

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function generateUniqueId(prefix = 'item') {
  if (
    typeof crypto !== 'undefined' &&
    typeof crypto.randomUUID === 'function'
  ) {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function sanitizeForFirestore(value) {
  if (Array.isArray(value)) {
    return value
      .filter((entry) => entry !== undefined)
      .map((entry) => sanitizeForFirestore(entry));
  }
  if (value && typeof value === 'object') {
    const clean = {};
    for (const [k, v] of Object.entries(value)) {
      if (v !== undefined) {
        clean[k] = sanitizeForFirestore(v);
      }
    }
    return clean;
  }
  return value;
}

function normalizeArabic(text = '') {
  return String(text)
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .toLowerCase()
    .trim();
}

function highlightArabicText(rawText = '', rawQuery = '') {
  const text = String(rawText);
  const normQuery = normalizeArabic(rawQuery);
  if (!normQuery) return escapeHtml(text);

  // Build normalized string while mapping each normalized char back to raw string indices
  let normChars = '';
  const indexMap = [];
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (/[\u064B-\u065F\u0670]/.test(ch)) continue;
    let mapped = ch.toLowerCase();
    if (mapped === 'أ' || mapped === 'إ' || mapped === 'آ') mapped = 'ا';
    else if (mapped === 'ة') mapped = 'ه';
    else if (mapped === 'ى') mapped = 'ي';
    normChars += mapped;
    indexMap.push(i);
  }

  const ranges = [];
  let startPos = 0;
  while (startPos < normChars.length) {
    const foundIdx = normChars.indexOf(normQuery, startPos);
    if (foundIdx === -1) break;
    const rawStart = indexMap[foundIdx];
    const lastNormIdx = foundIdx + normQuery.length - 1;
    // Extend rawEnd through any trailing diacritics attached to the last matched letter
    let rawEnd = indexMap[lastNormIdx] + 1;
    while (rawEnd < text.length && /[\u064B-\u065F\u0670]/.test(text[rawEnd])) {
      rawEnd++;
    }
    ranges.push([rawStart, rawEnd]);
    startPos = foundIdx + normQuery.length;
  }

  if (ranges.length === 0) return escapeHtml(text);

  let result = '';
  let cursor = 0;
  for (const [s, e] of ranges) {
    if (s > cursor) {
      result += escapeHtml(text.slice(cursor, s));
    }
    result += `<mark>${escapeHtml(text.slice(s, e))}</mark>`;
    cursor = e;
  }
  if (cursor < text.length) {
    result += escapeHtml(text.slice(cursor));
  }
  return result;
}

function getTheme(colorName) {
  return GRADE_THEMES[colorName] || GRADE_THEMES.blue;
}

function renderBadgeHtml(badge, query = '') {
  const style = BADGE_STYLES[badge.type] || BADGE_STYLES.neutral;
  return `<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${style}">${highlightArabicText(badge.text || '', query)}</span>`;
}

function showToast(message) {
  els.toastMessage.textContent = message;
  els.toast.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    els.toast.classList.add('hidden');
  }, 3000);
}

function setSyncStatus(mode, text) {
  els.dbSyncText.textContent = text;
  els.dbSyncDot.className = 'w-2 h-2 rounded-full';
  els.dbSyncBadge.className =
    'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] sm:text-xs font-bold border transition-all';

  if (mode === 'connected') {
    els.dbSyncDot.classList.add('bg-emerald-500');
    els.dbSyncBadge.classList.add(
      'bg-emerald-50',
      'text-emerald-700',
      'border-emerald-200',
      'dark:bg-emerald-950/60',
      'dark:text-emerald-300',
      'dark:border-emerald-800'
    );
  } else if (mode === 'syncing') {
    els.dbSyncDot.classList.add('bg-sky-500', 'animate-ping');
    els.dbSyncBadge.classList.add(
      'bg-sky-50',
      'text-sky-700',
      'border-sky-200',
      'dark:bg-sky-950/60',
      'dark:text-sky-300',
      'dark:border-sky-800'
    );
  } else if (mode === 'preview') {
    els.dbSyncDot.classList.add('bg-amber-500');
    els.dbSyncBadge.classList.add(
      'bg-amber-50',
      'text-amber-700',
      'border-amber-200',
      'dark:bg-amber-950/60',
      'dark:text-amber-300',
      'dark:border-amber-800'
    );
  } else {
    els.dbSyncDot.classList.add('bg-rose-500');
    els.dbSyncBadge.classList.add(
      'bg-rose-50',
      'text-rose-700',
      'border-rose-200',
      'dark:bg-rose-950/60',
      'dark:text-rose-300',
      'dark:border-rose-800'
    );
  }
}

function showStatusAlert(variant, title, message) {
  els.statusAlert.className =
    'mb-5 rounded-2xl border p-3.5 sm:p-4 flex items-start justify-between gap-3 text-xs sm:text-sm';
  if (variant === 'warning') {
    els.statusAlert.classList.add(
      'bg-amber-50/90',
      'border-amber-200',
      'text-amber-900',
      'dark:bg-amber-950/40',
      'dark:border-amber-800/70',
      'dark:text-amber-200'
    );
    els.statusAlertIcon.setAttribute('data-lucide', 'alert-circle');
  } else if (variant === 'error') {
    els.statusAlert.classList.add(
      'bg-rose-50/90',
      'border-rose-200',
      'text-rose-900',
      'dark:bg-rose-950/40',
      'dark:border-rose-800/70',
      'dark:text-rose-200'
    );
    els.statusAlertIcon.setAttribute('data-lucide', 'shield-alert');
  } else {
    els.statusAlert.classList.add(
      'bg-sky-50/90',
      'border-sky-200',
      'text-sky-900',
      'dark:bg-sky-950/40',
      'dark:border-sky-800/70',
      'dark:text-sky-200'
    );
    els.statusAlertIcon.setAttribute('data-lucide', 'info');
  }
  els.statusAlertTitle.textContent = title;
  els.statusAlertMessage.textContent = message;
  els.statusAlert.classList.remove('hidden');
  refreshIcons();
}

function formatArabicTime(date = new Date()) {
  try {
    return date.toLocaleTimeString('ar-EG', {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return date.toTimeString().slice(0, 5);
  }
}

function formatArabicDateTime(date = new Date()) {
  try {
    return date.toLocaleString('ar-EG', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return date.toISOString();
  }
}

// ==================== THEME ====================
function applyTheme() {
  document.documentElement.classList.toggle('dark', uiState.isDark);
  refreshIcons();
}

function toggleTheme() {
  uiState.isDark = !uiState.isDark;
  saveUiState();
  applyTheme();
}

// ==================== FILTERING LOGIC ====================
function getFilteredData() {
  const normQuery = normalizeArabic(searchQuery);

  return mindMapData
    .filter(
      (grade) =>
        uiState.selectedGrade === 'all' || grade.id === uiState.selectedGrade
    )
    .map((grade) => {
      const filteredCategories = (grade.categories || [])
        .map((category) => {
          const itemsWithIndex = (category.items || []).map((item, idx) => ({
            ...item,
            __originalIndex: idx,
          }));

          if (!normQuery) {
            return { ...category, items: itemsWithIndex };
          }

          const categoryMatches =
            normalizeArabic(category.title || '').includes(normQuery) ||
            normalizeArabic(
              typeof category.details === 'string' ? category.details : ''
            ).includes(normQuery) ||
            (Array.isArray(category.badges) ? category.badges : []).some((b) =>
              normalizeArabic(b?.text || '').includes(normQuery)
            );
          const gradeMatches = normalizeArabic(grade.title || '').includes(
            normQuery
          );

          const matchedItems = itemsWithIndex.filter((item) => {
            if (categoryMatches || gradeMatches) return true;
            const inTitle = normalizeArabic(item.title || '').includes(
              normQuery
            );
            const inDetails = normalizeArabic(item.details || '').includes(
              normQuery
            );
            const inBadges = (
              Array.isArray(item.badges) ? item.badges : []
            ).some((b) => normalizeArabic(b?.text || '').includes(normQuery));
            return inTitle || inDetails || inBadges;
          });

          return {
            ...category,
            items: matchedItems,
            __categoryMatched: categoryMatches || gradeMatches,
          };
        })
        .filter(
          (cat) => !normQuery || cat.items.length > 0 || cat.__categoryMatched
        );

      return { ...grade, categories: filteredCategories };
    })
    .filter((grade) => !normQuery || grade.categories.length > 0);
}

// ==================== RENDERING ====================
function renderGradeFilters() {
  const totalCount = mindMapData.reduce(
    (sum, g) =>
      sum +
      (g.categories || []).reduce(
        (cSum, c) => cSum + (c.items || []).length,
        0
      ),
    0
  );

  // If the selected grade no longer exists (e.g. after reset), fallback to "all"
  if (
    uiState.selectedGrade !== 'all' &&
    !mindMapData.some((g) => g.id === uiState.selectedGrade)
  ) {
    uiState.selectedGrade = 'all';
    saveUiState();
  }

  const allActive = uiState.selectedGrade === 'all';
  let html = `
    <button
      type="button"
      data-grade-filter="all"
      class="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-bold border transition ${
        allActive
          ? 'bg-slate-900 text-white border-slate-900 dark:bg-indigo-600 dark:border-indigo-600 shadow-sm'
          : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
      }"
    >
      <span>الكل</span>
      <span class="px-1.5 py-0.2 rounded-full text-[11px] ${
        allActive
          ? 'bg-white/20 text-white'
          : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
      }">${totalCount}</span>
    </button>
  `;

  for (const grade of mindMapData) {
    const theme = getTheme(grade.color);
    const isActive = uiState.selectedGrade === grade.id;
    const count = (grade.categories || []).reduce(
      (sum, cat) => sum + (cat.items || []).length,
      0
    );

    html += `
      <button
        type="button"
        data-grade-filter="${escapeHtml(grade.id)}"
        class="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-bold border transition ${
          isActive
            ? theme.tabActive
            : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
        }"
      >
        <span>${escapeHtml(grade.shortTitle || grade.title)}</span>
        <span class="px-1.5 py-0.2 rounded-full text-[11px] ${
          isActive
            ? 'bg-white/20 text-white'
            : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
        }">${count}</span>
      </button>
    `;
  }

  els.gradeFilters.innerHTML = html;
  els.gradeFilters.querySelectorAll('[data-grade-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      uiState.selectedGrade = btn.getAttribute('data-grade-filter');
      saveUiState();
      renderApp();
    });
  });
}

function renderMindMap(filteredGrades) {
  const isSingle = filteredGrades.length === 1;
  els.mindmapContainer.className = isSingle
    ? 'grid grid-cols-1 max-w-4xl mx-auto gap-5 items-start'
    : 'grid grid-cols-1 lg:grid-cols-2 gap-5 items-start';

  const hasSearch = normalizeArabic(searchQuery).length > 0;

  els.mindmapContainer.innerHTML = filteredGrades
    .map((grade) => {
      const theme = getTheme(grade.color);
      const totalGradeItems = (grade.categories || []).reduce(
        (sum, cat) => sum + (cat.items || []).length,
        0
      );

      const categoriesHtml = (grade.categories || [])
        .map((cat) => {
          const isCollapsed =
            !hasSearch && Boolean(uiState.collapsedCategories[cat.id]);
          const catDetailsText =
            typeof cat.details === 'string' ? cat.details.trim() : '';
          const catBadgesHtml = (Array.isArray(cat.badges) ? cat.badges : [])
            .map((b) => renderBadgeHtml(b, searchQuery))
            .join('');
          const catHasMeta = Boolean(catDetailsText || catBadgesHtml);

          const itemsHtml = (cat.items || [])
            .map((item) => {
              const origIdx = item.__originalIndex;
              const badgesHtml = (item.badges || [])
                .map((b) => renderBadgeHtml(b, searchQuery))
                .join('');

              return `
                <div
                  data-action="open-item"
                  data-grade-id="${escapeHtml(grade.id)}"
                  data-category-id="${escapeHtml(cat.id)}"
                  data-item-index="${origIdx}"
                  class="group relative mr-5 sm:mr-7 bg-white dark:bg-slate-900/95 border ${
                    item.pinned
                      ? 'border-amber-300/90 dark:border-amber-700/80 ring-1 ring-amber-400/25'
                      : 'border-slate-200 dark:border-slate-800'
                  } ${theme.itemHover} rounded-xl p-3.5 shadow-sm hover:shadow-md transition-all cursor-pointer"
                >
                  <!-- Horizontal branch connector -->
                  <span class="hidden sm:block absolute -right-5 top-5 w-5 h-0.5 bg-current ${theme.treeColor} opacity-25 pointer-events-none"></span>

                  <div class="flex items-start justify-between gap-2">
                    <div class="flex flex-wrap items-center gap-1.5 min-w-0">
                      ${
                        item.pinned
                          ? `<span class="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300 border border-amber-200 dark:border-amber-800 shrink-0"><i data-lucide="pin" class="w-2.5 h-2.5"></i><span>مثبت</span></span>`
                          : ''
                      }
                      <h4 class="font-extrabold text-sm sm:text-[15px] text-slate-900 dark:text-slate-100 leading-snug">
                        ${highlightArabicText(item.title, searchQuery)}
                      </h4>
                    </div>
                    <div class="flex items-center gap-1 shrink-0 sm:opacity-0 sm:group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                      ${
                        hasPermission('duplicate')
                          ? `<button
                        type="button"
                        title="تكرار البند"
                        aria-label="تكرار البند"
                        data-action="duplicate-item"
                        data-grade-id="${escapeHtml(grade.id)}"
                        data-category-id="${escapeHtml(cat.id)}"
                        data-item-index="${origIdx}"
                        class="p-1.5 rounded-lg text-slate-400 hover:text-sky-600 dark:hover:text-sky-400 hover:bg-sky-50 dark:hover:bg-sky-950/60 transition"
                      >
                        <i data-lucide="copy-plus" class="w-3.5 h-3.5 pointer-events-none"></i>
                      </button>`
                          : ''
                      }
                      ${
                        hasPermission('edit')
                          ? `<button
                        type="button"
                        title="تعديل البند"
                        aria-label="تعديل البند"
                        data-action="edit-item"
                        data-grade-id="${escapeHtml(grade.id)}"
                        data-category-id="${escapeHtml(cat.id)}"
                        data-item-index="${origIdx}"
                        class="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 transition"
                      >
                        <i data-lucide="pencil" class="w-3.5 h-3.5 pointer-events-none"></i>
                      </button>`
                          : ''
                      }
                      ${
                        hasPermission('delete')
                          ? `<button
                        type="button"
                        title="حذف البند"
                        aria-label="حذف البند"
                        data-action="delete-item"
                        data-grade-id="${escapeHtml(grade.id)}"
                        data-category-id="${escapeHtml(cat.id)}"
                        data-item-index="${origIdx}"
                        class="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/60 transition"
                      >
                        <i data-lucide="trash-2" class="w-3.5 h-3.5 pointer-events-none"></i>
                      </button>`
                          : ''
                      }
                    </div>
                  </div>

                  <p class="mt-1.5 text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3 whitespace-pre-line">
                    ${highlightArabicText(item.details, searchQuery)}
                  </p>

                  ${
                    badgesHtml
                      ? `<div class="mt-2.5 flex flex-wrap gap-1.5">${badgesHtml}</div>`
                      : ''
                  }
                </div>
              `;
            })
            .join('');

          return `
            <div class="rounded-xl border ${
              cat.pinned
                ? 'border-amber-300/90 dark:border-amber-700/80 ring-1 ring-amber-400/25'
                : 'border-slate-200/80 dark:border-slate-800'
            } overflow-hidden bg-slate-50/50 dark:bg-slate-900/40">
              <div
                data-action="toggle-category"
                data-category-id="${escapeHtml(cat.id)}"
                class="flex items-center justify-between gap-2 px-3.5 py-2.5 ${theme.catBg} cursor-pointer select-none transition"
              >
                <div class="flex items-center gap-2 min-w-0">
                  <span class="w-7 h-7 rounded-lg ${theme.catIcon} flex items-center justify-center shrink-0">
                    <i data-lucide="${escapeHtml(cat.icon || 'folder')}" class="w-4 h-4"></i>
                  </span>
                  <h3 class="font-extrabold text-xs sm:text-sm text-slate-800 dark:text-slate-100 truncate">
                    ${highlightArabicText(cat.title, searchQuery)}
                  </h3>
                  ${
                    cat.pinned
                      ? `<span class="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300 border border-amber-200 dark:border-amber-800 shrink-0"><i data-lucide="pin" class="w-2.5 h-2.5"></i><span>مثبت</span></span>`
                      : ''
                  }
                  <span class="px-2 py-0.5 rounded-full text-[11px] font-bold bg-white/80 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200/70 dark:border-slate-700 shrink-0">
                    ${(cat.items || []).length}
                  </span>
                </div>

                <div class="flex items-center gap-0.5 sm:gap-1 shrink-0">
                  ${
                    hasPermission('add')
                      ? `<button
                    type="button"
                    title="إضافة بند لهذا القسم"
                    aria-label="إضافة بند لهذا القسم"
                    data-action="add-item-cat"
                    data-grade-id="${escapeHtml(grade.id)}"
                    data-category-id="${escapeHtml(cat.id)}"
                    class="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400 hover:bg-white/70 dark:hover:bg-slate-800 transition"
                  >
                    <i data-lucide="plus" class="w-3.5 h-3.5 pointer-events-none"></i>
                  </button>`
                      : ''
                  }
                  ${
                    hasPermission('edit')
                      ? `<button
                    type="button"
                    title="تعديل القسم"
                    aria-label="تعديل القسم"
                    data-action="edit-category"
                    data-grade-id="${escapeHtml(grade.id)}"
                    data-category-id="${escapeHtml(cat.id)}"
                    class="p-1.5 rounded-lg text-slate-500 hover:text-violet-600 dark:text-slate-400 dark:hover:text-violet-400 hover:bg-white/70 dark:hover:bg-slate-800 transition"
                  >
                    <i data-lucide="edit-3" class="w-3.5 h-3.5 pointer-events-none"></i>
                  </button>`
                      : ''
                  }
                  ${
                    hasPermission('delete')
                      ? `<button
                    type="button"
                    title="حذف القسم"
                    aria-label="حذف القسم"
                    data-action="delete-category"
                    data-grade-id="${escapeHtml(grade.id)}"
                    data-category-id="${escapeHtml(cat.id)}"
                    class="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 hover:bg-rose-50/80 dark:hover:bg-rose-950/60 transition"
                  >
                    <i data-lucide="trash-2" class="w-3.5 h-3.5 pointer-events-none"></i>
                  </button>`
                      : ''
                  }
                  <span class="p-1 text-slate-500 dark:text-slate-400 transition-transform duration-200 pointer-events-none ${
                    isCollapsed ? 'rotate-90' : 'rotate-0'
                  }">
                    <i data-lucide="chevron-down" class="w-4 h-4"></i>
                  </span>
                </div>
              </div>

              ${
                catHasMeta
                  ? `
                <div class="px-3.5 py-2.5 bg-white/80 dark:bg-slate-900/65 border-t border-slate-200/70 dark:border-slate-800 space-y-2">
                  ${
                    catDetailsText
                      ? `<p class="text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">${highlightArabicText(cat.details, searchQuery)}</p>`
                      : ''
                  }
                  ${
                    catBadgesHtml
                      ? `<div class="flex flex-wrap gap-1.5">${catBadgesHtml}</div>`
                      : ''
                  }
                </div>
              `
                  : ''
              }

              ${
                isCollapsed
                  ? ''
                  : `
                <div class="node-enter tree-line-v ${theme.treeColor} py-3 pl-3 pr-1 space-y-2.5 border-t border-slate-200/50 dark:border-slate-800/70">
                  ${
                    itemsHtml ||
                    `<p class="mr-6 text-xs text-slate-400 dark:text-slate-500 py-1">لا توجد بنود في هذا القسم حالياً.</p>`
                  }
                </div>
              `
              }
            </div>
          `;
        })
        .join('');

      return `
        <article class="bg-white dark:bg-slate-900 rounded-2xl border ${theme.cardBorder} shadow-sm overflow-hidden transition-shadow hover:shadow-md">
          <!-- Grade Card Gradient Header -->
          <div class="bg-gradient-to-l ${theme.headerBg} px-4 sm:px-5 py-3.5 text-white flex items-center justify-between gap-3">
            <div class="flex items-center gap-2.5 min-w-0">
              <div class="w-9 h-9 rounded-xl bg-white/15 backdrop-blur-sm flex items-center justify-center shrink-0 border border-white/20">
                <i data-lucide="${escapeHtml(grade.icon || 'graduation-cap')}" class="w-5 h-5"></i>
              </div>
              <div class="min-w-0">
                <h2 class="font-extrabold text-sm sm:text-base leading-snug truncate">
                  ${highlightArabicText(grade.title, searchQuery)}
                </h2>
                <p class="text-[11px] text-white/80 font-semibold">
                  ${(grade.categories || []).length} أقسام • ${totalGradeItems} بنود
                </p>
              </div>
            </div>

            <div class="flex items-center gap-1.5 shrink-0">
              <span class="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-white/20 border border-white/20">
                ${escapeHtml(grade.shortTitle || '')}
              </span>
              ${
                hasPermission('add')
                  ? `<button
                type="button"
                title="إضافة قسم جديد لهذا الصف"
                aria-label="إضافة قسم جديد لهذا الصف"
                data-action="add-category-grade"
                data-grade-id="${escapeHtml(grade.id)}"
                class="p-1.5 rounded-lg bg-white/15 hover:bg-white/30 text-white transition"
              >
                <i data-lucide="folder-plus" class="w-3.5 h-3.5 pointer-events-none"></i>
              </button>`
                  : ''
              }
              ${
                hasPermission('grades')
                  ? `<button
                type="button"
                title="تعديل بيانات الصف"
                aria-label="تعديل بيانات الصف"
                data-action="edit-grade"
                data-grade-id="${escapeHtml(grade.id)}"
                class="p-1.5 rounded-lg bg-white/10 hover:bg-white/25 text-white transition"
              >
                <i data-lucide="pencil" class="w-3.5 h-3.5 pointer-events-none"></i>
              </button>`
                  : ''
              }
            </div>
          </div>

          <!-- Categories -->
          <div class="p-3.5 sm:p-4 space-y-3">
            ${
              categoriesHtml ||
              `<div class="text-center py-6 text-xs text-slate-400 dark:text-slate-500">لا توجد أقسام في هذا الصف بعد. اضغط على أيقونة <span class="font-bold">إضافة قسم</span> لإضافة قسم جديد.</div>`
            }
          </div>
        </article>
      `;
    })
    .join('');
}

function renderApp() {
  if (!hasInitialCollapsed && mindMapData.length > 0) {
    hasInitialCollapsed = true;
    mindMapData.forEach((grade) => {
      (grade.categories || []).forEach((cat) => {
        if (typeof uiState.collapsedCategories[cat.id] === 'undefined') {
          uiState.collapsedCategories[cat.id] = true;
        }
      });
    });
    saveUiState();
  }
  renderGradeFilters();

  const filteredGrades = getFilteredData();
  const visibleItemsCount = filteredGrades.reduce(
    (sum, g) =>
      sum +
      (g.categories || []).reduce(
        (cSum, c) => cSum + (c.items || []).length,
        0
      ),
    0
  );

  els.totalItemsBadge.textContent = `${visibleItemsCount} بنود`;

  const isEmpty = visibleItemsCount === 0 && filteredGrades.length === 0;
  els.emptyState.classList.toggle('hidden', !isEmpty);
  els.rootBanner.classList.toggle('hidden', isEmpty);

  if (isEmpty) {
    els.mindmapContainer.classList.add('hidden');
  } else {
    els.mindmapContainer.classList.remove('hidden');
    renderMindMap(filteredGrades);
  }

  refreshIcons();
}

// ==================== AUTHENTICATION, 24H SESSION & RBAC ====================
function normalizeEmail(email = '') {
  return String(email).trim().toLowerCase();
}

function isSuperAdminEmail(email = '') {
  return (
    normalizeEmail(email) !== '' &&
    normalizeEmail(email) === normalizeEmail(AUTH_CONFIG.superAdminEmail)
  );
}

function isSuperAdminUser() {
  return Boolean(
    currentUser &&
      currentUserProfile &&
      currentUserProfile.role === 'super_admin' &&
      currentUserProfile.isApproved === true
  );
}

function hasPermission(perm) {
  if (isSuperAdminUser()) return true;
  if (
    currentUserProfile &&
    currentUserProfile.role === 'admin' &&
    currentUserProfile.isApproved === true &&
    currentUserProfile.permissions &&
    typeof currentUserProfile.permissions === 'object'
  ) {
    return Boolean(currentUserProfile.permissions[perm]);
  }
  return false;
}

function handleFirestoreError(error, operationType, path) {
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    operationType,
    path,
    authInfo: {
      userId: auth?.currentUser?.uid || null,
      email: auth?.currentUser?.email || null,
      emailVerified: auth?.currentUser?.emailVerified ?? null,
    },
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  return errInfo;
}

function startLocalSession(user) {
  if (!user) return null;
  const now = Date.now();
  const ttl = Number(AUTH_CONFIG.sessionTtlMs) || 24 * 60 * 60 * 1000;
  const session = {
    uid: user.uid,
    email: normalizeEmail(user.email),
    startedAt: now,
    expiresAt: now + ttl,
  };
  try {
    localStorage.setItem(AUTH_SESSION_STORAGE_KEY, JSON.stringify(session));
  } catch {
    // Ignore storage quota errors
  }
  return session;
}

function getValidLocalSession(uid) {
  if (!uid) return null;
  try {
    const raw = localStorage.getItem(AUTH_SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      parsed.uid === uid &&
      Number.isFinite(parsed.expiresAt) &&
      Date.now() < parsed.expiresAt
    ) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function clearLocalSession() {
  try {
    localStorage.removeItem(AUTH_SESSION_STORAGE_KEY);
  } catch {
    // Ignore
  }
}

function formatRemainingSession(expiresAt) {
  const diff = Math.max(0, expiresAt - Date.now());
  const totalMinutes = Math.floor(diff / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
}

function updateSessionCountdownDisplay() {
  if (!currentUser || !els.sessionCountdownLabel) return;
  const session = getValidLocalSession(currentUser.uid);
  if (!session) {
    expireSessionAndSignOut(
      'انتهت صلاحية الجلسة (24 ساعة). يرجى تسجيل الدخول مرة أخرى.'
    );
    return;
  }
  els.sessionCountdownLabel.textContent = `متبقي: ${formatRemainingSession(session.expiresAt)}`;
}

function ensureValidSessionOrLogout() {
  if (!currentUser) {
    showAuthGate('يرجى تسجيل الدخول للمتابعة.');
    return false;
  }
  const session = getValidLocalSession(currentUser.uid);
  if (!session) {
    expireSessionAndSignOut(
      'انتهت صلاحية الجلسة (24 ساعة). يرجى تسجيل الدخول مرة أخرى.'
    );
    return false;
  }
  return true;
}

function detachRealtimeListeners() {
  if (typeof unsubscribeSchedule === 'function') {
    unsubscribeSchedule();
    unsubscribeSchedule = null;
  }
  if (typeof unsubscribeUserProfile === 'function') {
    unsubscribeUserProfile();
    unsubscribeUserProfile = null;
  }
  if (typeof unsubscribeUsersDirectory === 'function') {
    unsubscribeUsersDirectory();
    unsubscribeUsersDirectory = null;
  }
  if (sessionIntervalId) {
    clearInterval(sessionIntervalId);
    sessionIntervalId = null;
  }
}

function setAuthError(message = '') {
  if (!els.authGateErrorBox) return;
  if (!message) {
    els.authGateErrorBox.textContent = '';
    els.authGateErrorBox.classList.add('hidden');
  } else {
    els.authGateErrorBox.textContent = message;
    els.authGateErrorBox.classList.remove('hidden');
  }
}

function showAuthGate(errorMessage = '') {
  detachRealtimeListeners();
  closeAllModals();
  currentUser = null;
  currentUserProfile = null;
  mindMapData = [];
  usersDirectory = [];

  els.authenticatedWorkspace?.classList.add('hidden');
  els.authGateScreen?.classList.remove('hidden');
  setAuthError(errorMessage);
  refreshIcons();
}

function applyRolePermissionsToUi() {
  const isSuper = isSuperAdminUser();
  const canAdd = hasPermission('add');
  const canEdit = hasPermission('edit');
  const canDuplicate = hasPermission('duplicate');
  const canDelete = hasPermission('delete');

  els.openUsersModalBtn?.classList.toggle('hidden', !isSuper);
  els.mobileOpenUsersBtn?.classList.toggle('hidden', !isSuper);

  els.mobileAddCategoryBtn?.classList.toggle('hidden', !canAdd);
  els.desktopAddCategoryBtn?.classList.toggle('hidden', !canAdd);
  els.mobileAddBtn?.classList.toggle('hidden', !canAdd);
  els.desktopAddBtn?.classList.toggle('hidden', !canAdd);

  els.detailDuplicateBtn?.classList.toggle('hidden', !canDuplicate);
  els.detailEditBtn?.classList.toggle('hidden', !canEdit);
  els.detailDeleteBtn?.classList.toggle('hidden', !canDelete);

  if (els.authUserSummary) {
    els.authUserSummary.textContent =
      currentUserProfile?.displayName ||
      currentUser?.email ||
      'حساب مسجل';
  }
  if (els.authUserRoleLabel) {
    els.authUserRoleLabel.textContent = isSuper
      ? 'المشرف العام (Super Admin)'
      : 'مشرف (Admin)';
  }
}

function showAuthenticatedWorkspace() {
  els.authGateScreen?.classList.add('hidden');
  els.authenticatedWorkspace?.classList.remove('hidden');
  setAuthError('');
  applyRolePermissionsToUi();
  updateSessionCountdownDisplay();

  if (sessionIntervalId) clearInterval(sessionIntervalId);
  sessionIntervalId = setInterval(updateSessionCountdownDisplay, 30000);
  refreshIcons();
}

async function expireSessionAndSignOut(
  noticeMessage = 'انتهت صلاحية الجلسة (24 ساعة). يرجى تسجيل الدخول مرة أخرى.'
) {
  clearLocalSession();
  detachRealtimeListeners();
  try {
    if (auth) await signOut(auth);
  } catch {
    // Ignore sign-out errors
  }
  showAuthGate(noticeMessage);
}

async function handleManualLogout() {
  clearLocalSession();
  detachRealtimeListeners();
  try {
    if (auth) await signOut(auth);
  } catch {
    // Ignore sign-out errors
  }
  if (els.loginPasswordInput) els.loginPasswordInput.value = '';
  showAuthGate('');
  showToast('تم تسجيل الخروج بنجاح');
}

function mapAuthErrorToArabic(err) {
  const code = err?.code || '';
  if (code) {
    console.error('Firebase Auth error:', code, err?.message || '');
  }
  if (code === 'auth/configuration-not-found') {
    return 'خدمة Firebase Authentication غير مفعّلة بعد في مشروع Firebase.\n1) افتح Firebase Console ← Authentication ← اضغط Get started.\n2) من Sign-in method فعّل Email/Password.\n3) من Firestore Database ← Rules انشر قواعد firestore.rules المحدثة.';
  }
  if (code === 'auth/operation-not-allowed') {
    return 'تسجيل الدخول بالبريد الإلكتروني وكلمة المرور غير مفعّل في Firebase Console (Authentication ← Sign-in method ← Email/Password).';
  }
  if (code === 'auth/admin-restricted-operation') {
    return 'التسجيل غير متاح حالياً من إعدادات Firebase Authentication. تأكد من تفعيل Email/Password في Firebase Console.';
  }
  if (code === 'auth/unauthorized-domain') {
    return 'هذا النطاق غير مصرح به في Firebase Console (Authentication ← Settings ← Authorized domains).';
  }
  if (code === 'auth/invalid-api-key') {
    return 'مفتاح Firebase API غير صالح في ملف الإعدادات.';
  }
  if (
    code === 'auth/invalid-credential' ||
    code === 'auth/wrong-password' ||
    code === 'auth/user-not-found'
  ) {
    return 'البريد الإلكتروني أو كلمة المرور غير صحيحة.';
  }
  if (code === 'auth/email-already-in-use') {
    return 'هذا البريد مسجل بالفعل في Firebase Auth. انتقل إلى تبويب "تسجيل الدخول" وأدخل كلمة المرور.';
  }
  if (code === 'auth/weak-password') {
    return 'كلمة المرور ضعيفة جداً (يجب أن تكون 6 أحرف على الأقل).';
  }
  if (code === 'auth/invalid-email') {
    return 'صيغة البريد الإلكتروني غير صالحة.';
  }
  if (code === 'auth/too-many-requests') {
    return 'تم حظر المحاولات مؤقتاً بسبب كثرة المحاولات الخاطئة. حاول بعد قليل.';
  }
  if (code === 'auth/network-request-failed') {
    return 'تعذر الاتصال بالشبكة. تحقق من الإنترنت وحاول مجدداً.';
  }
  return `تعذر إتمام تسجيل الدخول (${code || 'خطأ غير متوقع'}). تأكد من البيانات وإعدادات Firebase.`;
}

async function resolveAuthenticatedUser(user) {
  if (!user) {
    showAuthGate('');
    return;
  }

  const session = getValidLocalSession(user.uid);
  if (!session) {
    await expireSessionAndSignOut(
      'انتهت صلاحية الجلسة (24 ساعة) أو يلزم إعادة تسجيل الدخول.'
    );
    return;
  }

  const userRef = doc(db, AUTH_CONFIG.usersCollection, user.uid);
  let profileData = null;

  try {
    const snap = await getDoc(userRef);
    if (snap.exists()) {
      profileData = snap.data();
    } else if (isSuperAdminEmail(user.email)) {
      const bootstrapProfile = {
        uid: user.uid,
        email: normalizeEmail(user.email),
        displayName: 'المشرف العام',
        role: 'super_admin',
        isApproved: true,
        permissions: { ...SUPER_ADMIN_PERMISSIONS },
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      await setDoc(userRef, bootstrapProfile);
      const createdSnap = await getDoc(userRef);
      profileData = createdSnap.exists()
        ? createdSnap.data()
        : {
            ...bootstrapProfile,
            permissions: { ...SUPER_ADMIN_PERMISSIONS },
          };
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, `users/${user.uid}`);
    await expireSessionAndSignOut(
      'تم التحقق من الهوية، لكن تعذر إنشاء أو قراءة سجل المستخدم في مجموعة users.\nتأكد من نشر قواعد firestore.rules المحدثة في Firestore Database ← Rules ثم أعد تسجيل الدخول.'
    );
    return;
  }

  const isAuthorizedProfile =
    profileData &&
    profileData.isApproved === true &&
    (profileData.role === 'super_admin' || profileData.role === 'admin');

  if (!isAuthorizedProfile) {
    await expireSessionAndSignOut(
      'هذا الحساب غير معتمد أو تم إيقافه من قِبل المشرف العام (Super Admin).'
    );
    return;
  }

  currentUser = user;
  currentUserProfile = profileData;
  showAuthenticatedWorkspace();
  subscribeScheduleData();
  subscribeOwnUserProfile(user.uid);
}

function subscribeOwnUserProfile(uid) {
  if (typeof unsubscribeUserProfile === 'function') {
    unsubscribeUserProfile();
    unsubscribeUserProfile = null;
  }
  const userRef = doc(db, AUTH_CONFIG.usersCollection, uid);
  unsubscribeUserProfile = onSnapshot(
    userRef,
    (snap) => {
      if (!snap.exists()) {
        expireSessionAndSignOut(
          'تم إلغاء صلاحية هذا الحساب من قِبل المشرف العام.'
        );
        return;
      }
      const nextProfile = snap.data();
      if (nextProfile.isApproved !== true) {
        expireSessionAndSignOut(
          'تم إيقاف هذا الحساب مؤقتاً من قِبل المشرف العام.'
        );
        return;
      }
      currentUserProfile = nextProfile;
      applyRolePermissionsToUi();
      renderApp();
    },
    (err) => {
      handleFirestoreError(err, OperationType.GET, `users/${uid}`);
    }
  );
}

// ==================== FIRESTORE CLOUD SYNC ====================
function isPlaceholderConfig(cfg) {
  if (!cfg) return true;
  const apiKey = String(cfg.apiKey || '').trim();
  const projectId = String(cfg.projectId || '').trim();
  return (
    !apiKey ||
    apiKey === 'YOUR_API_KEY' ||
    !projectId ||
    projectId === 'YOUR_PROJECT_ID'
  );
}

async function testConnection() {
  if (!db) return;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Firebase client is offline. Please check configuration.');
    }
  }
}

async function saveData(successMessage = 'تم الحفظ والمزامنة') {
  if (!ensureValidSessionOrLogout()) return;

  const now = new Date();
  if (els.lastSavedLabel) {
    els.lastSavedLabel.textContent = `آخر تحديث: ${formatArabicDateTime(now)}`;
  }
  const cleanGrades = sanitizeForFirestore(mindMapData);
  mindMapData = Array.isArray(cleanGrades) ? cleanGrades : [];
  saveDataToLocalStorage(mindMapData);
  renderApp();

  if (!isCloudConfigured || !scheduleDocRef) {
    showToast(`${successMessage} (محلياً)`);
    return;
  }

  try {
    setSyncStatus('syncing', 'جاري المزامنة...');
    await setDoc(scheduleDocRef, {
      grades: cleanGrades,
      updatedAt: serverTimestamp(),
      version: 1,
    });
    setSyncStatus('connected', `متصل بالسحابة • ${formatArabicTime(now)}`);
    showToast(successMessage);
  } catch (err) {
    handleFirestoreError(
      err,
      OperationType.WRITE,
      `${DB_CONFIG.collectionName}/${DB_CONFIG.documentId}`
    );
    setSyncStatus('error', 'خطأ في الحفظ السحابي');
    showStatusAlert(
      'error',
      'تعذر حفظ التعديلات على Firestore',
      'تأكد من امتلاك الصلاحية المناسبة ومن نشر قواعد firestore.rules في مشروع Firebase.'
    );
    showToast(`${successMessage} (محلياً)`);
  }
}

function subscribeScheduleData() {
  if (!db || !scheduleDocRef) return;
  if (typeof unsubscribeSchedule === 'function') {
    unsubscribeSchedule();
    unsubscribeSchedule = null;
  }

  els.loadingState?.classList.remove('hidden');
  setSyncStatus('syncing', 'جاري الاتصال بالسحابة...');

  unsubscribeSchedule = onSnapshot(
    scheduleDocRef,
    async (snapshot) => {
      els.loadingState?.classList.add('hidden');

      const data = snapshot.exists() ? snapshot.data() : null;
      if (
        !snapshot.exists() ||
        !Array.isArray(data?.grades) ||
        data.grades.length === 0
      ) {
        if (!isSeeding && isSuperAdminUser()) {
          isSeeding = true;
          try {
            setSyncStatus('syncing', 'جاري تهيئة قاعدة البيانات...');
            const initialGrades =
              loadDataFromLocalStorage() ||
              structuredClone(INITIAL_SCHEDULE_DATA);
            await setDoc(scheduleDocRef, {
              grades: initialGrades,
              updatedAt: serverTimestamp(),
              version: 1,
            });
            mindMapData = initialGrades;
            saveDataToLocalStorage(mindMapData);
            renderApp();
          } catch (seedErr) {
            handleFirestoreError(
              seedErr,
              OperationType.WRITE,
              `${DB_CONFIG.collectionName}/${DB_CONFIG.documentId}`
            );
            mindMapData =
              loadDataFromLocalStorage() ||
              structuredClone(INITIAL_SCHEDULE_DATA);
            setSyncStatus('error', 'تعذر تهيئة Firestore');
            showStatusAlert(
              'error',
              'تعذر الكتابة إلى Firestore',
              'تحقق من قواعد الأمان (firestore.rules) في لوحة تحكم Firebase.'
            );
            renderApp();
          } finally {
            isSeeding = false;
          }
        } else {
          mindMapData =
            loadDataFromLocalStorage() || structuredClone(INITIAL_SCHEDULE_DATA);
          renderApp();
        }
        return;
      }

      mindMapData = data.grades;
      saveDataToLocalStorage(mindMapData);
      const updatedDate =
        data.updatedAt && typeof data.updatedAt.toDate === 'function'
          ? data.updatedAt.toDate()
          : new Date();
      if (els.lastSavedLabel) {
        els.lastSavedLabel.textContent = `آخر تحديث: ${formatArabicDateTime(updatedDate)}`;
      }
      setSyncStatus(
        'connected',
        `متصل بالسحابة (Firestore) • ${formatArabicTime(updatedDate)}`
      );

      els.dbSyncBadge?.classList.add('ring-2', 'ring-emerald-400/50');
      setTimeout(() => {
        els.dbSyncBadge?.classList.remove('ring-2', 'ring-emerald-400/50');
      }, 700);

      renderApp();
    },
    (error) => {
      handleFirestoreError(
        error,
        OperationType.GET,
        `${DB_CONFIG.collectionName}/${DB_CONFIG.documentId}`
      );
      els.loadingState?.classList.add('hidden');
      if (mindMapData.length === 0) {
        mindMapData =
          loadDataFromLocalStorage() || structuredClone(INITIAL_SCHEDULE_DATA);
      }
      setSyncStatus('error', 'تعذر الاتصال بالسحابة');
      const isPermission = error?.code === 'permission-denied';
      showStatusAlert(
        'error',
        isPermission
          ? 'تم رفض الوصول بواسطة Firestore Security Rules'
          : 'خطأ في الاتصال بـ Firestore',
        isPermission
          ? 'تحقق من نشر قواعد firestore.rules المحدثة في مشروع Firebase الخاص بك.'
          : 'تم عرض البيانات المحفوظة محلياً مؤقتاً. تحقق من إعدادات config.js واتصال الإنترنت.'
      );
      renderApp();
    }
  );
}

async function initCloudDB() {
  if (isPlaceholderConfig(firebaseConfig)) {
    isCloudConfigured = false;
    showAuthGate(
      'إعدادات Firebase غير مكتملة في config.js. يرجى إضافة مفاتيح المشروع.'
    );
    return;
  }

  try {
    isCloudConfigured = true;
    firebaseApp = initializeApp(firebaseConfig);
    auth = getAuth(firebaseApp);
    db = getFirestore(firebaseApp);
    scheduleDocRef = doc(db, DB_CONFIG.collectionName, DB_CONFIG.documentId);

    await setPersistence(auth, browserLocalPersistence);
    testConnection();

    onAuthStateChanged(auth, async (user) => {
      if (isAuthSubmitting) return;
      await resolveAuthenticatedUser(user);
    });
  } catch (initErr) {
    console.error('Firebase init error:', initErr);
    isCloudConfigured = false;
    showAuthGate('تعذر تهيئة Firebase Authentication. تأكد من صحة ملف config.js.');
  }
}

// ==================== DATA LOOKUP HELPERS ====================
function findGrade(gradeId) {
  return mindMapData.find((g) => g.id === gradeId);
}

function findCategory(grade, categoryId) {
  return (grade?.categories || []).find((c) => c.id === categoryId);
}

// ==================== MODAL CONTROLLERS ====================
function closeAllModals() {
  detailTarget = null;
  els.detailModal?.classList.add('hidden');
  els.formModal?.classList.add('hidden');
  els.categoryModal?.classList.add('hidden');
  els.gradeModal?.classList.add('hidden');
  els.confirmModal?.classList.add('hidden');
  closeUsersModal();
}

function openDetailModal(gradeId, categoryId, itemIndex) {
  const grade = findGrade(gradeId);
  const cat = findCategory(grade, categoryId);
  const item = cat?.items?.[itemIndex];
  if (!grade || !cat || !item) return;

  detailTarget = { gradeId, categoryId, itemIndex };
  const theme = getTheme(grade.color);

  els.detailGradeBadge.className = `px-2.5 py-0.5 rounded-full text-xs font-extrabold border ${theme.badge}`;
  els.detailGradeBadge.textContent = grade.shortTitle || grade.title;
  els.detailCategoryBadge.innerHTML = `<i data-lucide="${escapeHtml(cat.icon || 'folder')}" class="w-3.5 h-3.5"></i><span>${escapeHtml(cat.title)}</span>`;
  if (els.detailPinnedBadge) {
    els.detailPinnedBadge.classList.toggle('hidden', !item.pinned);
  }
  els.detailTitle.textContent = item.title;
  els.detailBody.textContent = item.details;
  els.detailBadges.innerHTML = (item.badges || [])
    .map((b) => renderBadgeHtml(b))
    .join('');

  els.detailModal.classList.remove('hidden');
  refreshIcons();
}

function populateOrderSelect(selectEl, totalSlots, selectedPosition = 1) {
  if (!selectEl) return;
  const count = Math.max(1, totalSlots);
  const clamped = Math.max(1, Math.min(selectedPosition, count));
  const options = [];
  for (let i = 1; i <= count; i++) {
    let suffix = '';
    if (i === 1) suffix = ' (الأول)';
    else if (i === count && count > 1) suffix = ' (الأخير)';
    options.push(
      `<option value="${i}" ${i === clamped ? 'selected' : ''}>${i}${suffix}</option>`
    );
  }
  selectEl.innerHTML = options.join('');
}

function populateCategoryOptions(gradeId, selectedCategoryId = null) {
  const grade = findGrade(gradeId);
  const categories = grade?.categories || [];
  if (categories.length === 0) {
    els.formCategorySelect.innerHTML =
      '<option value="">لا توجد أقسام — أضف قسماً أولاً</option>';
    return;
  }
  els.formCategorySelect.innerHTML = categories
    .map(
      (c) =>
        `<option value="${escapeHtml(c.id)}" ${
          c.id === selectedCategoryId ? 'selected' : ''
        }>${escapeHtml(c.title)}</option>`
    )
    .join('');
}

function updateItemOrderSelect() {
  const gradeId = els.formGradeSelect.value;
  const catId = els.formCategorySelect.value;
  const grade = findGrade(gradeId);
  const cat = findCategory(grade, catId);
  const itemsCount = (cat?.items || []).length;

  const isSameOrigin =
    editingTarget &&
    editingTarget.gradeId === gradeId &&
    editingTarget.categoryId === catId;

  if (isSameOrigin) {
    populateOrderSelect(
      els.formItemOrder,
      Math.max(1, itemsCount),
      editingTarget.itemIndex + 1
    );
  } else {
    populateOrderSelect(els.formItemOrder, itemsCount + 1, 1);
  }
}

function addBadgeInputRow(
  text = '',
  type = 'info',
  container = els.badgesInputsContainer
) {
  const row = document.createElement('div');
  row.className = 'flex items-center gap-2';

  const optionsHtml = BADGE_TYPE_LABELS.map(
    (opt) =>
      `<option value="${opt.value}" ${opt.value === type ? 'selected' : ''}>${opt.label}</option>`
  ).join('');

  row.innerHTML = `
    <input
      type="text"
      placeholder="نص الشارة (مثال: متاحة الآن)"
      value="${escapeHtml(text)}"
      class="badge-text-input flex-1 px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
    />
    <select class="badge-type-select px-2.5 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500">
      ${optionsHtml}
    </select>
    <button
      type="button"
      title="إزالة الشارة"
      class="remove-badge-btn p-1.5 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/60 transition"
    >
      <i data-lucide="x" class="w-4 h-4"></i>
    </button>
  `;

  row.querySelector('.remove-badge-btn').addEventListener('click', () => {
    row.remove();
  });

  container.appendChild(row);
  refreshIcons();
}

function readBadgesFromContainer(container) {
  const badges = [];
  container.querySelectorAll(':scope > div').forEach((row) => {
    const text = row.querySelector('.badge-text-input')?.value.trim();
    const type = row.querySelector('.badge-type-select')?.value || 'neutral';
    if (text) badges.push({ text, type });
  });
  return badges;
}

function openFormModal({
  mode = 'add',
  gradeId = null,
  categoryId = null,
  itemIndex = null,
} = {}) {
  const requiredPerm = mode === 'edit' ? 'edit' : 'add';
  if (!hasPermission(requiredPerm)) {
    showToast('ليس لديك صلاحية تنفيذ هذا الإجراء');
    return;
  }
  if (mindMapData.length === 0) return;

  const defaultGradeId =
    gradeId ||
    (uiState.selectedGrade !== 'all'
      ? uiState.selectedGrade
      : mindMapData[0].id);

  els.formGradeSelect.innerHTML = mindMapData
    .map(
      (g) =>
        `<option value="${escapeHtml(g.id)}" ${
          g.id === defaultGradeId ? 'selected' : ''
        }>${escapeHtml(g.title)}</option>`
    )
    .join('');

  els.badgesInputsContainer.innerHTML = '';

  if (
    mode === 'edit' &&
    gradeId !== null &&
    categoryId !== null &&
    itemIndex !== null
  ) {
    const grade = findGrade(gradeId);
    const cat = findCategory(grade, categoryId);
    const item = cat?.items?.[itemIndex];
    if (!item) return;

    editingTarget = { gradeId, categoryId, itemIndex };
    els.formModalTitleText.textContent = 'تعديل البند';
    populateCategoryOptions(gradeId, categoryId);
    updateItemOrderSelect();
    els.formItemTitle.value = item.title || '';
    els.formItemDetails.value = item.details || '';
    if (els.formItemPinned) els.formItemPinned.checked = Boolean(item.pinned);

    if (item.badges && item.badges.length > 0) {
      item.badges.forEach((b) =>
        addBadgeInputRow(b.text, b.type, els.badgesInputsContainer)
      );
    } else {
      addBadgeInputRow('', 'info', els.badgesInputsContainer);
    }
  } else {
    editingTarget = null;
    els.formModalTitleText.textContent = 'إضافة بند جديد';
    populateCategoryOptions(defaultGradeId, categoryId);
    updateItemOrderSelect();
    els.formItemTitle.value = '';
    els.formItemDetails.value = '';
    if (els.formItemPinned) els.formItemPinned.checked = false;
    addBadgeInputRow('', 'success', els.badgesInputsContainer);
  }

  els.formModal.classList.remove('hidden');
  setTimeout(() => els.formItemTitle.focus(), 50);
}

function updateCategoryOrderSelect() {
  const gradeId = els.categoryGradeSelect.value;
  const grade = findGrade(gradeId);
  const categories = grade?.categories || [];

  if (editingCategoryTarget && editingCategoryTarget.gradeId === gradeId) {
    const currentIdx = categories.findIndex(
      (c) => c.id === editingCategoryTarget.categoryId
    );
    populateOrderSelect(
      els.categoryOrderSelect,
      Math.max(1, categories.length),
      currentIdx >= 0 ? currentIdx + 1 : 1
    );
  } else {
    populateOrderSelect(
      els.categoryOrderSelect,
      categories.length + 1,
      categories.length + 1
    );
  }
}

function openCategoryModal({
  mode = 'add',
  gradeId = null,
  categoryId = null,
} = {}) {
  const requiredPerm = mode === 'edit' ? 'edit' : 'add';
  if (!hasPermission(requiredPerm)) {
    showToast('ليس لديك صلاحية تنفيذ هذا الإجراء');
    return;
  }
  if (mindMapData.length === 0) return;

  const defaultGradeId =
    gradeId ||
    (uiState.selectedGrade !== 'all'
      ? uiState.selectedGrade
      : mindMapData[0].id);

  els.categoryGradeSelect.innerHTML = mindMapData
    .map(
      (g) =>
        `<option value="${escapeHtml(g.id)}" ${
          g.id === defaultGradeId ? 'selected' : ''
        }>${escapeHtml(g.title)}</option>`
    )
    .join('');

  els.categoryBadgesInputsContainer.innerHTML = '';

  if (mode === 'edit' && gradeId !== null && categoryId !== null) {
    const grade = findGrade(gradeId);
    const cat = findCategory(grade, categoryId);
    if (!cat) return;

    editingCategoryTarget = { gradeId, categoryId };
    els.categoryModalTitleText.textContent = 'تعديل القسم';
    els.categoryModalIcon.setAttribute('data-lucide', 'folder-edit');
    els.deleteCategoryBtn.classList.remove('hidden');

    const catIcon = cat.icon || 'folder';
    if (
      ![...els.categoryIconSelect.options].some((opt) => opt.value === catIcon)
    ) {
      const customOpt = document.createElement('option');
      customOpt.value = catIcon;
      customOpt.textContent = catIcon;
      els.categoryIconSelect.appendChild(customOpt);
    }
    els.categoryIconSelect.value = catIcon;
    updateCategoryOrderSelect();
    els.categoryTitleInput.value = cat.title || '';
    els.categoryDetailsInput.value =
      typeof cat.details === 'string' ? cat.details : '';
    els.categoryPinnedInput.checked = Boolean(cat.pinned);

    if (Array.isArray(cat.badges) && cat.badges.length > 0) {
      cat.badges.forEach((b) =>
        addBadgeInputRow(b.text || '', b.type || 'info', els.categoryBadgesInputsContainer)
      );
    } else {
      addBadgeInputRow('', 'info', els.categoryBadgesInputsContainer);
    }
  } else {
    editingCategoryTarget = null;
    els.categoryModalTitleText.textContent = 'إضافة قسم جديد';
    els.categoryModalIcon.setAttribute('data-lucide', 'folder-plus');
    els.deleteCategoryBtn.classList.add('hidden');

    els.categoryIconSelect.value = 'folder';
    updateCategoryOrderSelect();
    els.categoryTitleInput.value = '';
    els.categoryDetailsInput.value = '';
    els.categoryPinnedInput.checked = false;
    addBadgeInputRow('', 'success', els.categoryBadgesInputsContainer);
  }

  els.categoryModal.classList.remove('hidden');
  refreshIcons();
  setTimeout(() => els.categoryTitleInput.focus(), 50);
}

function openAddCategoryModal(gradeId = null) {
  openCategoryModal({ mode: 'add', gradeId });
}

function openEditCategoryModal(gradeId, categoryId) {
  openCategoryModal({ mode: 'edit', gradeId, categoryId });
}

function openEditGradeModal(gradeId) {
  if (!hasPermission('grades')) {
    showToast('ليس لديك صلاحية تعديل بيانات الصف');
    return;
  }
  const grade = findGrade(gradeId);
  if (!grade) return;

  editingGradeId = gradeId;
  els.gradeTitleInput.value = grade.title || '';
  els.gradeShortTitleInput.value = grade.shortTitle || '';
  els.gradeModal.classList.remove('hidden');
  setTimeout(() => els.gradeTitleInput.focus(), 50);
}

function openConfirmModal({ title, message, actionText = 'تأكيد', onConfirm }) {
  els.confirmTitle.textContent = title;
  els.confirmMessage.textContent = message;
  els.confirmActionBtn.textContent = actionText;
  confirmCallback = onConfirm;
  els.confirmModal.classList.remove('hidden');
  refreshIcons();
}

// ==================== CRUD ACTIONS ====================
async function duplicateItem(gradeId, categoryId, itemIndex) {
  if (!hasPermission('duplicate')) {
    showToast('ليس لديك صلاحية تكرار البنود');
    return;
  }
  if (isDuplicating) return;

  const numericIndex = Number(itemIndex);
  const grade = findGrade(gradeId);
  const cat = findCategory(grade, categoryId);
  if (
    !grade ||
    !cat ||
    !Array.isArray(cat.items) ||
    !Number.isInteger(numericIndex) ||
    numericIndex < 0 ||
    numericIndex >= cat.items.length
  ) {
    return;
  }

  const item = cat.items[numericIndex];
  if (!item || typeof item !== 'object') return;

  isDuplicating = true;
  try {
    const duplicatedItem = sanitizeForFirestore({
      id: generateUniqueId('item'),
      title: typeof item.title === 'string' ? item.title : '',
      details: typeof item.details === 'string' ? item.details : '',
      badges: Array.isArray(item.badges)
        ? item.badges.map((b) => ({
            text: typeof b?.text === 'string' ? b.text : '',
            type: typeof b?.type === 'string' ? b.type : 'neutral',
          }))
        : [],
      pinned: Boolean(item.pinned),
    });

    cat.items.splice(numericIndex + 1, 0, duplicatedItem);
    delete uiState.collapsedCategories[categoryId];
    saveUiState();

    detailTarget = null;
    els.detailModal?.classList.add('hidden');
    await saveData('تم تكرار البند بنجاح');
  } finally {
    isDuplicating = false;
  }
}

function deleteItem(gradeId, categoryId, itemIndex) {
  if (!hasPermission('delete')) {
    showToast('ليس لديك صلاحية حذف البنود');
    return;
  }
  const grade = findGrade(gradeId);
  const cat = findCategory(grade, categoryId);
  const item = cat?.items?.[itemIndex];
  if (!item) return;

  openConfirmModal({
    title: 'حذف البند',
    message: `هل أنت متأكد من حذف "${item.title}"؟ سيتم تطبيق الحذف على جميع الأجهزة المتصلة.`,
    actionText: 'حذف',
    onConfirm: async () => {
      cat.items.splice(itemIndex, 1);
      detailTarget = null;
      els.detailModal.classList.add('hidden');
      await saveData('تم حذف البند بنجاح');
    },
  });
}

function deleteCategory(gradeId, categoryId) {
  if (!hasPermission('delete')) {
    showToast('ليس لديك صلاحية حذف الأقسام');
    return;
  }
  const grade = findGrade(gradeId);
  const cat = findCategory(grade, categoryId);
  if (!grade || !cat) return;

  const itemsCount = (cat.items || []).length;
  const message =
    itemsCount > 0
      ? `هل أنت متأكد من حذف القسم "${cat.title}"؟ سيتم حذف القسم وجميع البنود بداخله (${itemsCount} بنود) نهائياً على جميع الأجهزة.`
      : `هل أنت متأكد من حذف القسم "${cat.title}"؟ سيتم تطبيق الحذف على جميع الأجهزة المتصلة.`;

  openConfirmModal({
    title: 'حذف القسم',
    message,
    actionText: 'حذف القسم',
    onConfirm: async () => {
      const idx = (grade.categories || []).findIndex((c) => c.id === categoryId);
      if (idx >= 0) {
        grade.categories.splice(idx, 1);
      }
      delete uiState.collapsedCategories[categoryId];
      saveUiState();
      els.categoryModal.classList.add('hidden');
      await saveData('تم حذف القسم بنجاح');
    },
  });
}

// ==================== SUPER ADMIN USERS MANAGEMENT ====================
function renderUsersDirectory() {
  if (!els.usersListContainer) return;
  if (els.usersCountLabel) {
    els.usersCountLabel.textContent = `${usersDirectory.length} حساب`;
  }

  if (usersDirectory.length === 0) {
    els.usersListContainer.innerHTML = `
      <div class="p-6 text-center text-xs sm:text-sm text-slate-500 dark:text-slate-400">
        لا توجد حسابات مشرفين مضافة بعد. استخدم النموذج أعلاه لإضافة أول مشرف.
      </div>
    `;
    return;
  }

  els.usersListContainer.innerHTML = usersDirectory
    .map((u) => {
      const isSelf = currentUser && u.uid === currentUser.uid;
      const isSuperRow = u.role === 'super_admin' || isSuperAdminEmail(u.email);
      const perms = u.permissions || DEFAULT_ADMIN_PERMISSIONS;
      const approved = u.isApproved === true;

      const permTogglesHtml = PERMISSION_DEFINITIONS.map((p) => {
        const checked = isSuperRow ? true : Boolean(perms[p.key]);
        const disabledAttr = isSuperRow ? 'disabled' : '';
        return `
          <label class="min-h-[36px] inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-xs font-semibold ${
            isSuperRow ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'
          }">
            <input
              type="checkbox"
              data-user-perm="${escapeHtml(p.key)}"
              data-user-uid="${escapeHtml(u.uid)}"
              ${checked ? 'checked' : ''}
              ${disabledAttr}
              class="w-3.5 h-3.5 accent-indigo-600 rounded"
            />
            <span>${escapeHtml(p.label)}</span>
          </label>
        `;
      }).join('');

      return `
        <div class="p-4 bg-white dark:bg-slate-900 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="min-w-0 space-y-0.5">
              <div class="flex flex-wrap items-center gap-2">
                <span class="font-extrabold text-sm text-slate-900 dark:text-white">${escapeHtml(u.displayName || 'مستخدم')}</span>
                <span class="text-xs font-bold ${
                  isSuperRow
                    ? 'text-indigo-600 dark:text-indigo-400'
                    : approved
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-rose-600 dark:text-rose-400'
                }">
                  ${isSuperRow ? 'Super Admin' : approved ? 'مشرف معتمد' : 'حساب موقوف'}
                </span>
              </div>
              <p class="text-xs text-slate-500 dark:text-slate-400" dir="ltr">${escapeHtml(u.email || '')}</p>
            </div>

            <div class="flex items-center gap-2 shrink-0">
              ${
                isSuperRow || isSelf
                  ? `<span class="text-xs font-bold text-slate-400 dark:text-slate-500">محمي (المشرف العام)</span>`
                  : `
                <button
                  type="button"
                  data-action="toggle-user-approval"
                  data-user-uid="${escapeHtml(u.uid)}"
                  data-next-approved="${approved ? 'false' : 'true'}"
                  class="min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-bold border transition ${
                    approved
                      ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800 hover:bg-amber-100'
                      : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100'
                  }"
                >
                  ${approved ? 'إيقاف الحساب' : 'اعتماد الحساب'}
                </button>
                <button
                  type="button"
                  data-action="delete-user-record"
                  data-user-uid="${escapeHtml(u.uid)}"
                  data-user-name="${escapeHtml(u.displayName || u.email || 'المستخدم')}"
                  class="min-h-[36px] inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 text-xs font-bold transition"
                >
                  <i data-lucide="trash-2" class="w-3.5 h-3.5 pointer-events-none"></i>
                  <span>حذف</span>
                </button>
              `
              }
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            ${permTogglesHtml}
          </div>
        </div>
      `;
    })
    .join('');

  refreshIcons();
}

function openUsersModal() {
  if (!isSuperAdminUser()) {
    showToast('هذه اللوحة متاحة للمشرف العام فقط');
    return;
  }
  if (!ensureValidSessionOrLogout()) return;

  els.usersModal?.classList.remove('hidden');
  if (typeof unsubscribeUsersDirectory === 'function') {
    unsubscribeUsersDirectory();
  }

  const usersQuery = query(
    collection(db, AUTH_CONFIG.usersCollection),
    orderBy('createdAt', 'asc'),
    limit(100)
  );

  unsubscribeUsersDirectory = onSnapshot(
    usersQuery,
    (snap) => {
      usersDirectory = snap.docs.map((d) => ({ uid: d.id, ...d.data() }));
      renderUsersDirectory();
    },
    (err) => {
      handleFirestoreError(err, OperationType.LIST, AUTH_CONFIG.usersCollection);
      showToast('تعذر تحميل قائمة المستخدمين');
    }
  );
  refreshIcons();
}

function closeUsersModal() {
  els.usersModal?.classList.add('hidden');
  if (typeof unsubscribeUsersDirectory === 'function') {
    unsubscribeUsersDirectory();
    unsubscribeUsersDirectory = null;
  }
}

async function createAdminAccount(e) {
  e.preventDefault();
  if (!isSuperAdminUser() || !ensureValidSessionOrLogout() || isCreatingAdmin) {
    return;
  }

  const displayName = els.newAdminNameInput?.value.trim() || '';
  const email = normalizeEmail(els.newAdminEmailInput?.value || '');
  const password = els.newAdminPasswordInput?.value || '';
  const isApproved = Boolean(els.newAdminApprovedInput?.checked);

  if (!displayName || !email || password.length < 6) {
    showToast('يرجى إدخال الاسم والبريد وكلمة مرور من 6 أحرف على الأقل');
    return;
  }
  if (isSuperAdminEmail(email)) {
    showToast('لا يمكن إنشاء مشرف عادي ببريد المشرف العام');
    return;
  }

  const permissions = {
    add: Boolean(els.newAdminPermAdd?.checked),
    edit: Boolean(els.newAdminPermEdit?.checked),
    duplicate: Boolean(els.newAdminPermDuplicate?.checked),
    delete: Boolean(els.newAdminPermDelete?.checked),
    grades: Boolean(els.newAdminPermGrades?.checked),
  };

  isCreatingAdmin = true;
  if (els.createAdminSubmitBtn) els.createAdminSubmitBtn.disabled = true;

  let secondaryApp = null;
  let secondaryAuth = null;

  try {
    secondaryApp = initializeApp(firebaseConfig, `adminCreator-${Date.now()}`);
    secondaryAuth = getAuth(secondaryApp);
    await setPersistence(secondaryAuth, inMemoryPersistence);

    const cred = await createUserWithEmailAndPassword(
      secondaryAuth,
      email,
      password
    );
    const newUid = cred.user.uid;

    await setDoc(doc(db, AUTH_CONFIG.usersCollection, newUid), {
      uid: newUid,
      email,
      displayName: displayName.slice(0, 100),
      role: 'admin',
      isApproved,
      permissions,
      createdBy: currentUser.uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    els.createAdminForm?.reset();
    if (els.newAdminApprovedInput) els.newAdminApprovedInput.checked = true;
    showToast('تم إنشاء حساب المشرف وصلاحياته بنجاح');
  } catch (err) {
    const code = err?.code || '';
    if (code === 'auth/email-already-in-use') {
      showToast('هذا البريد الإلكتروني مسجل مسبقاً في Firebase Auth');
    } else if (code === 'auth/weak-password') {
      showToast('كلمة المرور يجب أن تكون 6 أحرف على الأقل');
    } else {
      handleFirestoreError(err, OperationType.CREATE, AUTH_CONFIG.usersCollection);
      showToast('تعذر إنشاء الحساب. تحقق من البيانات والصلاحيات');
    }
  } finally {
    try {
      if (secondaryAuth) await signOut(secondaryAuth);
      if (secondaryApp) await deleteApp(secondaryApp);
    } catch {
      // Ignore secondary app cleanup errors
    }
    isCreatingAdmin = false;
    if (els.createAdminSubmitBtn) els.createAdminSubmitBtn.disabled = false;
  }
}

async function toggleAdminApproval(targetUid, nextApproved) {
  if (!isSuperAdminUser() || !ensureValidSessionOrLogout()) return;
  if (!targetUid || targetUid === currentUser?.uid) return;

  try {
    await updateDoc(doc(db, AUTH_CONFIG.usersCollection, targetUid), {
      isApproved: Boolean(nextApproved),
      updatedAt: serverTimestamp(),
    });
    showToast(
      nextApproved ? 'تم اعتماد الحساب للسماح بالدخول' : 'تم إيقاف الحساب بنجاح'
    );
  } catch (err) {
    handleFirestoreError(
      err,
      OperationType.UPDATE,
      `${AUTH_CONFIG.usersCollection}/${targetUid}`
    );
    showToast('تعذر تحديث حالة الحساب');
  }
}

async function toggleAdminPermission(targetUid, permKey, nextVal) {
  if (!isSuperAdminUser() || !ensureValidSessionOrLogout()) return;
  if (!targetUid || !PERMISSION_DEFINITIONS.some((p) => p.key === permKey)) {
    return;
  }

  try {
    await updateDoc(doc(db, AUTH_CONFIG.usersCollection, targetUid), {
      [`permissions.${permKey}`]: Boolean(nextVal),
      updatedAt: serverTimestamp(),
    });
    showToast('تم تحديث الصلاحية بنجاح');
  } catch (err) {
    handleFirestoreError(
      err,
      OperationType.UPDATE,
      `${AUTH_CONFIG.usersCollection}/${targetUid}`
    );
    showToast('تعذر تحديث الصلاحية');
  }
}

function deleteAdminRecord(targetUid, userName) {
  if (!isSuperAdminUser() || !ensureValidSessionOrLogout()) return;
  if (!targetUid || targetUid === currentUser?.uid) return;

  openConfirmModal({
    title: 'حذف حساب المشرف',
    message: `هل أنت متأكد من حذف صلاحية "${userName}"؟ سيتم طرده فوراً ومنعه من الدخول أو قراءة وتعديل أي بيانات.`,
    actionText: 'حذف الحساب',
    onConfirm: async () => {
      try {
        await deleteDoc(doc(db, AUTH_CONFIG.usersCollection, targetUid));
        showToast('تم حذف الحساب وإلغاء جميع صلاحياته بنجاح');
      } catch (err) {
        handleFirestoreError(
          err,
          OperationType.DELETE,
          `${AUTH_CONFIG.usersCollection}/${targetUid}`
        );
        showToast('تعذر حذف سجل المستخدم');
      }
    },
  });
}

function toggleCategory(categoryId) {
  uiState.collapsedCategories[categoryId] =
    !uiState.collapsedCategories[categoryId];
  saveUiState();
  renderApp();
}

function expandAllCategories() {
  uiState.collapsedCategories = {};
  saveUiState();
  renderApp();
}

function collapseAllCategories() {
  mindMapData.forEach((grade) => {
    (grade.categories || []).forEach((cat) => {
      uiState.collapsedCategories[cat.id] = true;
    });
  });
  saveUiState();
  renderApp();
}

function buildPlainTextSummary() {
  const filtered = getFilteredData();
  const lines = ['📚 جدول الصفوف الدراسية', '========================', ''];

  for (const grade of filtered) {
    lines.push(`🔷 ${grade.title}`);
    for (const cat of grade.categories || []) {
      const catBadgeTexts = (cat.badges || [])
        .map((b) => b.text)
        .filter(Boolean);
      const catBadgesSuffix = catBadgeTexts.length
        ? ` [${catBadgeTexts.join(' | ')}]`
        : '';
      if (!cat.items || cat.items.length === 0) {
        if (!cat.details && catBadgeTexts.length === 0) continue;
      }
      lines.push(`  📂 ${cat.title}${catBadgesSuffix}:`);
      if (cat.details) {
        lines.push(
          cat.details
            .split('\n')
            .map((l) => `    ${l}`)
            .join('\n')
        );
      }
      for (const item of cat.items || []) {
        const badgeTexts = (item.badges || [])
          .map((b) => b.text)
          .filter(Boolean);
        const badgesSuffix = badgeTexts.length
          ? ` [${badgeTexts.join(' | ')}]`
          : '';
        lines.push(`   • ${item.title}${badgesSuffix}`);
        if (item.details) {
          const indented = item.details
            .split('\n')
            .map((l) => `     ${l}`)
            .join('\n');
          lines.push(indented);
        }
      }
      lines.push('');
    }
  }

  return lines.join('\n').trim();
}

async function copySummaryToClipboard() {
  const text = buildPlainTextSummary();
  try {
    await navigator.clipboard.writeText(text);
    showToast('تم نسخ ملخص الجدول نصياً إلى الحافظة');
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    showToast('تم نسخ ملخص الجدول نصياً إلى الحافظة');
  }
}

// ==================== GLOBAL WINDOW BINDINGS ====================
window.toggleCategory = toggleCategory;
window.openItemModal = openDetailModal;
window.openEditModal = (gradeId, categoryId, itemIndex) =>
  openFormModal({ mode: 'edit', gradeId, categoryId, itemIndex });
window.openAddForCategory = (gradeId, categoryId) =>
  openFormModal({ mode: 'add', gradeId, categoryId });
window.duplicateItem = duplicateItem;
window.deleteItem = deleteItem;
window.openAddCategoryModal = openAddCategoryModal;
window.openEditCategoryModal = openEditCategoryModal;
window.deleteCategory = deleteCategory;
window.openEditGradeModal = openEditGradeModal;

// ==================== EVENT LISTENERS ====================
function bindEvents() {
  // Delegated click handler (resilient across re-renders, search/filter updates, and icon child elements)
  document.addEventListener('click', async (e) => {
    const target = e.target;
    if (!(target instanceof Element)) return;

    const duplicateDetailBtn = target.closest(
      '#detailDuplicateBtn, [data-action="duplicate-detail"]'
    );
    if (duplicateDetailBtn) {
      e.preventDefault();
      e.stopPropagation();
      if (!detailTarget) return;
      await duplicateItem(
        detailTarget.gradeId,
        detailTarget.categoryId,
        detailTarget.itemIndex
      );
      return;
    }

    const actionEl = target.closest('[data-action]');
    if (!actionEl) return;

    const action = actionEl.getAttribute('data-action');
    const gradeId = actionEl.getAttribute('data-grade-id');
    const categoryId = actionEl.getAttribute('data-category-id');
    const itemIndexAttr = actionEl.getAttribute('data-item-index');
    const itemIndex = itemIndexAttr !== null ? Number(itemIndexAttr) : -1;

    switch (action) {
      case 'duplicate-item':
        e.preventDefault();
        e.stopPropagation();
        await duplicateItem(gradeId, categoryId, itemIndex);
        break;
      case 'edit-item':
        e.preventDefault();
        e.stopPropagation();
        openFormModal({ mode: 'edit', gradeId, categoryId, itemIndex });
        break;
      case 'delete-item':
        e.preventDefault();
        e.stopPropagation();
        deleteItem(gradeId, categoryId, itemIndex);
        break;
      case 'open-item':
        openDetailModal(gradeId, categoryId, itemIndex);
        break;
      case 'add-item-cat':
        e.preventDefault();
        e.stopPropagation();
        openFormModal({ mode: 'add', gradeId, categoryId });
        break;
      case 'edit-category':
        e.preventDefault();
        e.stopPropagation();
        openEditCategoryModal(gradeId, categoryId);
        break;
      case 'delete-category':
        e.preventDefault();
        e.stopPropagation();
        deleteCategory(gradeId, categoryId);
        break;
      case 'toggle-category':
        toggleCategory(categoryId);
        break;
      case 'add-category-grade':
        e.preventDefault();
        e.stopPropagation();
        openAddCategoryModal(gradeId);
        break;
      case 'edit-grade':
        e.preventDefault();
        e.stopPropagation();
        openEditGradeModal(gradeId);
        break;
      case 'toggle-user-approval': {
        e.preventDefault();
        e.stopPropagation();
        const uid = actionEl.getAttribute('data-user-uid');
        const nextApproved =
          actionEl.getAttribute('data-next-approved') === 'true';
        await toggleAdminApproval(uid, nextApproved);
        break;
      }
      case 'delete-user-record': {
        e.preventDefault();
        e.stopPropagation();
        const uid = actionEl.getAttribute('data-user-uid');
        const userName = actionEl.getAttribute('data-user-name') || 'المستخدم';
        deleteAdminRecord(uid, userName);
        break;
      }
      default:
        break;
    }
  });

  // Auth Gate Listeners
  els.loginThemeBtn?.addEventListener('click', toggleTheme);
  els.toggleLoginPasswordBtn?.addEventListener('click', () => {
    if (!els.loginPasswordInput) return;
    const isPass = els.loginPasswordInput.type === 'password';
    els.loginPasswordInput.type = isPass ? 'text' : 'password';
  });

  els.authLoginForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!auth || isAuthSubmitting) return;

    const email = normalizeEmail(els.loginEmailInput?.value || '');
    const password = els.loginPasswordInput?.value || '';
    setAuthError('');

    if (!email || password.length < 6) {
      setAuthError('يرجى إدخال بريد إلكتروني صحيح وكلمة مرور من 6 أحرف على الأقل.');
      return;
    }

    isAuthSubmitting = true;
    if (els.authSubmitBtn) els.authSubmitBtn.disabled = true;

    try {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      startLocalSession(cred.user);
      await resolveAuthenticatedUser(cred.user);
      if (els.loginPasswordInput) els.loginPasswordInput.value = '';
    } catch (err) {
      setAuthError(mapAuthErrorToArabic(err));
    } finally {
      isAuthSubmitting = false;
      if (els.authSubmitBtn) els.authSubmitBtn.disabled = false;
    }
  });

  // Users Management Modal Listeners
  els.openUsersModalBtn?.addEventListener('click', openUsersModal);
  els.mobileOpenUsersBtn?.addEventListener('click', openUsersModal);
  els.closeUsersX?.addEventListener('click', closeUsersModal);
  els.closeUsersBtn?.addEventListener('click', closeUsersModal);
  els.createAdminForm?.addEventListener('submit', createAdminAccount);
  els.usersListContainer?.addEventListener('change', async (e) => {
    const input = e.target;
    if (!(input instanceof HTMLInputElement)) return;
    const permKey = input.getAttribute('data-user-perm');
    const uid = input.getAttribute('data-user-uid');
    if (!permKey || !uid) return;
    await toggleAdminPermission(uid, permKey, input.checked);
  });

  // Logout & 24h Session Focus Check
  els.logoutBtn?.addEventListener('click', handleManualLogout);
  els.mobileLogoutBtn?.addEventListener('click', handleManualLogout);
  window.addEventListener('focus', () => {
    if (currentUser) updateSessionCountdownDisplay();
  });

  // Theme toggles
  els.mobileThemeBtn?.addEventListener('click', toggleTheme);
  els.desktopThemeBtn?.addEventListener('click', toggleTheme);

  // Add Category triggers
  els.mobileAddCategoryBtn?.addEventListener('click', () =>
    openAddCategoryModal()
  );
  els.desktopAddCategoryBtn?.addEventListener('click', () =>
    openAddCategoryModal()
  );

  // Add Item triggers
  els.mobileAddBtn?.addEventListener('click', () =>
    openFormModal({ mode: 'add' })
  );
  els.desktopAddBtn?.addEventListener('click', () =>
    openFormModal({ mode: 'add' })
  );

  // Search
  els.searchInput?.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    els.clearSearch?.classList.toggle('hidden', !searchQuery.length);
    renderApp();
  });

  els.clearSearch?.addEventListener('click', () => {
    searchQuery = '';
    if (els.searchInput) els.searchInput.value = '';
    els.clearSearch?.classList.add('hidden');
    renderApp();
    els.searchInput?.focus();
  });

  els.resetAllBtn?.addEventListener('click', () => {
    searchQuery = '';
    if (els.searchInput) els.searchInput.value = '';
    els.clearSearch?.classList.add('hidden');
    uiState.selectedGrade = 'all';
    saveUiState();
    renderApp();
  });

  // Mindmap expand/collapse
  els.expandAllBtn?.addEventListener('click', expandAllCategories);
  els.collapseAllBtn?.addEventListener('click', collapseAllCategories);

  // Dismiss status alert
  els.dismissAlertBtn?.addEventListener('click', () => {
    els.statusAlert?.classList.add('hidden');
  });

  // Footer buttons
  els.copySummaryBtn?.addEventListener('click', copySummaryToClipboard);

  // Detail Modal
  els.closeDetailX?.addEventListener('click', () => {
    detailTarget = null;
    els.detailModal?.classList.add('hidden');
  });
  els.closeDetailBtn?.addEventListener('click', () => {
    detailTarget = null;
    els.detailModal?.classList.add('hidden');
  });
  els.detailEditBtn?.addEventListener('click', () => {
    if (!detailTarget) return;
    const targetToEdit = { ...detailTarget };
    detailTarget = null;
    els.detailModal?.classList.add('hidden');
    openFormModal({
      mode: 'edit',
      gradeId: targetToEdit.gradeId,
      categoryId: targetToEdit.categoryId,
      itemIndex: targetToEdit.itemIndex,
    });
  });
  els.detailDeleteBtn?.addEventListener('click', () => {
    if (!detailTarget) return;
    deleteItem(
      detailTarget.gradeId,
      detailTarget.categoryId,
      detailTarget.itemIndex
    );
  });

  // Form Modal (Item Add/Edit)
  els.formGradeSelect.addEventListener('change', (e) => {
    populateCategoryOptions(e.target.value);
    updateItemOrderSelect();
  });
  els.formCategorySelect.addEventListener('change', () => {
    updateItemOrderSelect();
  });
  if (els.formItemPinned) {
    els.formItemPinned.addEventListener('change', (e) => {
      if (e.target.checked && els.formItemOrder) {
        els.formItemOrder.value = '1';
      }
    });
  }
  els.addBadgeFieldBtn.addEventListener('click', () =>
    addBadgeInputRow('', 'info', els.badgesInputsContainer)
  );
  els.closeFormX.addEventListener('click', () =>
    els.formModal.classList.add('hidden')
  );
  els.cancelFormBtn.addEventListener('click', () =>
    els.formModal.classList.add('hidden')
  );

  els.itemForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!ensureValidSessionOrLogout()) return;
    const requiredPerm = editingTarget ? 'edit' : 'add';
    if (!hasPermission(requiredPerm)) {
      showToast('ليس لديك صلاحية تنفيذ هذا الإجراء');
      return;
    }
    const targetGradeId = els.formGradeSelect.value;
    const targetCategoryId = els.formCategorySelect.value;
    const title = els.formItemTitle.value.trim();
    const details = els.formItemDetails.value.trim();
    const pinned = Boolean(els.formItemPinned?.checked);
    const desiredOrder = Math.max(
      1,
      parseInt(els.formItemOrder?.value || '1', 10) || 1
    );

    if (!targetCategoryId || !title || !details) {
      if (!targetCategoryId) {
        showToast('يرجى إضافة قسم أولاً داخل هذا الصف');
      }
      return;
    }

    const badges = readBadgesFromContainer(els.badgesInputsContainer);
    const existingItemId = editingTarget
      ? findCategory(
          findGrade(editingTarget.gradeId),
          editingTarget.categoryId
        )?.items?.[editingTarget.itemIndex]?.id
      : null;
    const newItem = sanitizeForFirestore({
      id:
        typeof existingItemId === 'string' && existingItemId
          ? existingItemId
          : generateUniqueId('item'),
      title,
      details,
      badges,
      pinned,
    });
    const destGrade = findGrade(targetGradeId);
    const destCat = findCategory(destGrade, targetCategoryId);
    if (!destCat) return;
    if (!Array.isArray(destCat.items)) destCat.items = [];

    if (editingTarget) {
      const {
        gradeId: oldGradeId,
        categoryId: oldCatId,
        itemIndex,
      } = editingTarget;
      const oldGrade = findGrade(oldGradeId);
      const oldCat = findCategory(oldGrade, oldCatId);
      if (oldCat && Array.isArray(oldCat.items)) {
        oldCat.items.splice(itemIndex, 1);
      }
      const insertIdx = Math.max(
        0,
        Math.min(desiredOrder - 1, destCat.items.length)
      );
      destCat.items.splice(insertIdx, 0, newItem);
      els.formModal.classList.add('hidden');
      await saveData('تم تحديث البند بنجاح');
    } else {
      const insertIdx = Math.max(
        0,
        Math.min(desiredOrder - 1, destCat.items.length)
      );
      destCat.items.splice(insertIdx, 0, newItem);
      // Ensure category is expanded when adding
      delete uiState.collapsedCategories[targetCategoryId];
      saveUiState();
      els.formModal.classList.add('hidden');
      await saveData('تمت إضافة البند بنجاح');
    }
  });

  // Category Modal (Add/Edit/Delete)
  els.categoryGradeSelect.addEventListener('change', () => {
    updateCategoryOrderSelect();
  });
  els.categoryPinnedInput.addEventListener('change', (e) => {
    if (e.target.checked && els.categoryOrderSelect) {
      els.categoryOrderSelect.value = '1';
    }
  });
  els.addCategoryBadgeFieldBtn.addEventListener('click', () =>
    addBadgeInputRow('', 'info', els.categoryBadgesInputsContainer)
  );
  els.deleteCategoryBtn.addEventListener('click', () => {
    if (!editingCategoryTarget) return;
    deleteCategory(
      editingCategoryTarget.gradeId,
      editingCategoryTarget.categoryId
    );
  });
  els.closeCategoryX.addEventListener('click', () =>
    els.categoryModal.classList.add('hidden')
  );
  els.cancelCategoryBtn.addEventListener('click', () =>
    els.categoryModal.classList.add('hidden')
  );
  els.categoryForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!ensureValidSessionOrLogout()) return;
    const requiredPerm = editingCategoryTarget ? 'edit' : 'add';
    if (!hasPermission(requiredPerm)) {
      showToast('ليس لديك صلاحية تنفيذ هذا الإجراء');
      return;
    }
    const targetGradeId = els.categoryGradeSelect.value;
    const title = els.categoryTitleInput.value.trim();
    const details = els.categoryDetailsInput.value.trim();
    const icon = els.categoryIconSelect.value || 'folder';
    const pinned = Boolean(els.categoryPinnedInput.checked);
    const desiredOrder = Math.max(
      1,
      parseInt(els.categoryOrderSelect.value || '1', 10) || 1
    );

    if (!title) return;

    const badges = readBadgesFromContainer(els.categoryBadgesInputsContainer);
    const destGrade = findGrade(targetGradeId);
    if (!destGrade) return;
    if (!Array.isArray(destGrade.categories)) destGrade.categories = [];

    if (editingCategoryTarget) {
      const { gradeId: oldGradeId, categoryId } = editingCategoryTarget;
      const oldGrade = findGrade(oldGradeId);
      const oldIdx = (oldGrade?.categories || []).findIndex(
        (c) => c.id === categoryId
      );
      if (oldIdx < 0) return;

      const existingCat = oldGrade.categories[oldIdx];
      oldGrade.categories.splice(oldIdx, 1);

      const updatedCat = {
        ...existingCat,
        title,
        icon,
        details,
        badges,
        pinned,
        items: Array.isArray(existingCat.items) ? existingCat.items : [],
      };

      const insertIdx = Math.max(
        0,
        Math.min(desiredOrder - 1, destGrade.categories.length)
      );
      destGrade.categories.splice(insertIdx, 0, updatedCat);

      els.categoryModal.classList.add('hidden');
      await saveData('تم تحديث القسم بنجاح');
    } else {
      const newCategoryId = `cat-${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 6)}`;
      const newCat = {
        id: newCategoryId,
        title,
        icon,
        details,
        badges,
        pinned,
        items: [],
      };

      const insertIdx = Math.max(
        0,
        Math.min(desiredOrder - 1, destGrade.categories.length)
      );
      destGrade.categories.splice(insertIdx, 0, newCat);

      delete uiState.collapsedCategories[newCategoryId];
      saveUiState();
      els.categoryModal.classList.add('hidden');
      await saveData('تمت إضافة القسم بنجاح');
    }
  });

  // Grade Modal
  els.closeGradeX.addEventListener('click', () =>
    els.gradeModal.classList.add('hidden')
  );
  els.cancelGradeBtn.addEventListener('click', () =>
    els.gradeModal.classList.add('hidden')
  );
  els.gradeForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!ensureValidSessionOrLogout()) return;
    if (!hasPermission('grades')) {
      showToast('ليس لديك صلاحية تعديل بيانات الصف');
      return;
    }
    if (!editingGradeId) return;
    const newTitle = els.gradeTitleInput.value.trim();
    const newShortTitle = els.gradeShortTitleInput.value.trim();
    if (!newTitle || !newShortTitle) return;

    const grade = findGrade(editingGradeId);
    if (!grade) return;

    grade.title = newTitle;
    grade.shortTitle = newShortTitle;
    els.gradeModal.classList.add('hidden');
    await saveData('تم تحديث بيانات الصف');
  });

  // Confirm Modal
  els.confirmCancelBtn.addEventListener('click', () => {
    confirmCallback = null;
    els.confirmModal.classList.add('hidden');
  });
  els.confirmActionBtn.addEventListener('click', async () => {
    els.confirmModal.classList.add('hidden');
    if (typeof confirmCallback === 'function') {
      const fn = confirmCallback;
      confirmCallback = null;
      await fn();
    }
  });

  // Backdrop click and Escape key to close modals
  [
    els.detailModal,
    els.formModal,
    els.categoryModal,
    els.gradeModal,
    els.confirmModal,
    els.usersModal,
  ].forEach((modal) => {
    modal?.addEventListener('click', (e) => {
      if (e.target === modal) {
        if (modal === els.detailModal) detailTarget = null;
        if (modal === els.usersModal) {
          closeUsersModal();
          return;
        }
        modal.classList.add('hidden');
      }
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeAllModals();
    }
  });
}

// ==================== BOOTSTRAP ====================
applyTheme();
bindEvents();
initCloudDB();
