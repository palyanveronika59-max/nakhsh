import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  User,
  browserSessionPersistence,
  getAuth,
  setPersistence,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  FirestoreDataConverter,
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDocFromServer,
  getFirestore,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import {
  CATALOG_ITEMS,
  CatalogItem,
  MOTIF_OPTIONS,
  MotifType,
  PRODUCT_CATEGORIES,
  extractYouTubeId,
  isValidYouTubeId,
  sanitizeSafeImageUrl,
} from './data/catalog';

export const OWNER_EMAIL = 'palyanveronika59@gmail.com';

const app = initializeApp(firebaseConfig);
const configuredDatabaseId = (
  firebaseConfig as { firestoreDatabaseId?: string }
).firestoreDatabaseId;
export const db = configuredDatabaseId
  ? getFirestore(app, configuredDatabaseId)
  : getFirestore(app);
export const auth = getAuth(app);
void setPersistence(auth, browserSessionPersistence).catch(() => {
  // Fallback safely if browser blocks sessionStorage persistence
});

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes('the client is offline')
    ) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

export function isVerifiedOwner(user: User | null): boolean {
  if (!user) return false;
  return (
    user.emailVerified === true &&
    (user.email ?? '').toLowerCase() === OWNER_EMAIL.toLowerCase()
  );
}

export async function signInWithGoogleOwner(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutAdmin(): Promise<void> {
  await signOut(auth);
}

interface FirestoreCatalogDoc {
  code: string;
  name: string;
  category: CatalogItem['category'];
  price: number;
  image: string;
  material: string;
  colorTone: string;
  sizes: string[];
  tag?: string;
  description: string;
  origin: CatalogItem['origin'];
  melody: CatalogItem['melody'];
  updatedBy: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

function clampStr(val: string, max: number, fallback = ''): string {
  const trimmed = val.trim();
  if (!trimmed) return fallback;
  return trimmed.slice(0, max);
}

function sanitizeForFirestore(
  item: CatalogItem,
  uid: string,
  existingCreatedAt?: Timestamp | null
) {
  const safeCode = clampStr(item.code.toUpperCase(), 24, 'NKH-900').replace(
    /[^A-Z0-9-]/g,
    '-'
  );
  const safeCategory = PRODUCT_CATEGORIES.includes(item.category)
    ? item.category
    : PRODUCT_CATEGORIES[0];
  const safeMotifId = MOTIF_OPTIONS.some((m) => m.id === item.origin.motifId)
    ? item.origin.motifId
    : 'arevagorg';
  const safePrice =
    Number.isFinite(item.price) && item.price >= 100
      ? Math.min(Math.round(item.price), 100000000)
      : 100000;
  const safeSizes = (item.sizes.length > 0 ? item.sizes : ['M'])
    .slice(0, 12)
    .map((s) => clampStr(s, 60, 'M'));
  const safeImage = sanitizeSafeImageUrl(item.image);
  const extractedYt = extractYouTubeId(item.melody.youtubeId);
  const safeYoutubeId = isValidYouTubeId(extractedYt)
    ? extractedYt
    : 'jrRcZkTvlcQ';

  const payload: Record<string, unknown> = {
    code: safeCode,
    name: clampStr(item.name, 120, safeCode),
    category: safeCategory,
    price: safePrice,
    image: safeImage,
    material: clampStr(item.material, 200, 'Բնական բուրդ և մետաքս'),
    colorTone: clampStr(item.colorTone, 160, 'Բուրգունդի և սև'),
    sizes: safeSizes,
    description: clampStr(
      item.description,
      1500,
      'Ձեռագործ նմուշ՝ հայկական ավանդական նախշերով։'
    ),
    origin: {
      motifId: safeMotifId,
      motifName: clampStr(item.origin.motifName, 160, safeMotifId),
      armenianName: clampStr(item.origin.armenianName, 100, safeMotifId),
      region: clampStr(item.origin.region, 160, 'Հայաստան'),
      era: clampStr(item.origin.era, 100, 'XVIII–XIX դարեր'),
      dyeOrigin: clampStr(item.origin.dyeOrigin, 300, 'Բնական ներկանյութեր'),
      symbolism: clampStr(
        item.origin.symbolism,
        1000,
        'Հայկական ազգային նախշի խորհրդանշական մեկնաբանություն։'
      ),
      history: clampStr(
        item.origin.history,
        1200,
        'Ստեղծված է հայկական պատմական գորգագործական դպրոցների արխիվային նմուշների հիման վրա։'
      ),
      weavingTechnique: clampStr(
        item.origin.weavingTechnique,
        300,
        'Հայկական ավանդական գործվածք'
      ),
    },
    melody: {
      youtubeId: safeYoutubeId,
      title: clampStr(item.melody.title, 200, 'Կարին համույթի կատարում'),
      channelName: clampStr(
        item.melody.channelName,
        160,
        'KARIN Folk Dance and Song Group'
      ),
      region: clampStr(item.melody.region, 160, 'Հայաստան'),
    },
    updatedBy: uid,
    createdAt: existingCreatedAt ?? serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const trimmedTag = item.tag?.trim();
  if (trimmedTag) {
    payload.tag = trimmedTag.slice(0, 80);
  }

  return { docId: safeCode, payload };
}

export interface CatalogSnapshotState {
  items: CatalogItem[];
  fromFirestore: boolean;
  createdAtMap: Record<string, Timestamp>;
}

const catalogConverter: FirestoreDataConverter<FirestoreCatalogDoc> = {
  toFirestore: (data) => data,
  fromFirestore: (snapshot) => snapshot.data() as FirestoreCatalogDoc,
};

function resolveCatalogItemImage(code: string, storedImage: string): string {
  const builtIn = CATALOG_ITEMS.find((d) => d.code === code);
  if (
    builtIn &&
    (storedImage.includes('/src/assets/images/') ||
      storedImage.includes('/assets/product_'))
  ) {
    return builtIn.image;
  }
  return storedImage;
}

export function subscribeToCatalog(
  onData: (state: CatalogSnapshotState) => void,
  onError: (error: Error) => void
): () => void {
  const path = 'catalogItems';
  const colRef = collection(db, path).withConverter(catalogConverter);

  return onSnapshot(
    colRef,
    (snapshot) => {
      if (snapshot.empty) {
        onData({
          items: CATALOG_ITEMS,
          fromFirestore: false,
          createdAtMap: {},
        });
        return;
      }

      const createdAtMap: Record<string, Timestamp> = {};
      const loaded: CatalogItem[] = snapshot.docs.map((d) => {
        const data = d.data();
        if (data.createdAt) {
          createdAtMap[d.id] = data.createdAt;
        }
        return {
          code: data.code,
          name: data.name,
          category: data.category,
          price: data.price,
          image: sanitizeSafeImageUrl(
            resolveCatalogItemImage(data.code, data.image)
          ),
          material: data.material,
          colorTone: data.colorTone,
          sizes: data.sizes,
          tag: data.tag,
          description: data.description,
          origin: data.origin,
          melody: {
            ...data.melody,
            youtubeId: isValidYouTubeId(data.melody.youtubeId)
              ? data.melody.youtubeId
              : 'jrRcZkTvlcQ',
          },
        };
      });

      const hasCurrentMotifs = loaded.some((item) =>
        MOTIF_OPTIONS.some((m) => m.id === item.origin.motifId)
      );
      if (!hasCurrentMotifs) {
        onData({
          items: CATALOG_ITEMS,
          fromFirestore: false,
          createdAtMap: {},
        });
        return;
      }

      loaded.sort((a, b) => a.code.localeCompare(b.code));
      onData({ items: loaded, fromFirestore: true, createdAtMap });
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function seedDefaultCatalogToFirestore(uid: string): Promise<void> {
  const path = 'catalogItems';
  try {
    const batch = writeBatch(db);
    for (const item of CATALOG_ITEMS) {
      const { docId, payload } = sanitizeForFirestore(item, uid, null);
      batch.set(doc(db, path, docId), payload);
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveCatalogItemToFirestore(
  item: CatalogItem,
  uid: string,
  options: {
    originalCode?: string;
    existingCreatedAt?: Timestamp | null;
    needsInitialSeed?: boolean;
    currentItems?: CatalogItem[];
  }
): Promise<void> {
  const path = `catalogItems/${item.code}`;
  try {
    if (options.needsInitialSeed) {
      const batch = writeBatch(db);
      const baseList = options.currentItems ?? CATALOG_ITEMS;
      for (const base of baseList) {
        if (options.originalCode && base.code === options.originalCode) continue;
        if (base.code === item.code) continue;
        const { docId, payload } = sanitizeForFirestore(base, uid, null);
        batch.set(doc(db, 'catalogItems', docId), payload);
      }
      const { docId, payload } = sanitizeForFirestore(
        item,
        uid,
        options.existingCreatedAt ?? null
      );
      batch.set(doc(db, 'catalogItems', docId), payload);
      await batch.commit();
      return;
    }

    const { docId, payload } = sanitizeForFirestore(
      item,
      uid,
      options.existingCreatedAt ?? null
    );

    if (options.originalCode && options.originalCode !== docId) {
      const batch = writeBatch(db);
      batch.delete(doc(db, 'catalogItems', options.originalCode));
      batch.set(doc(db, 'catalogItems', docId), payload);
      await batch.commit();
      return;
    }

    await setDoc(doc(db, 'catalogItems', docId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteCatalogItemFromFirestore(
  code: string,
  uid: string,
  options: {
    needsInitialSeed?: boolean;
    currentItems?: CatalogItem[];
  }
): Promise<void> {
  const path = `catalogItems/${code}`;
  try {
    if (options.needsInitialSeed) {
      const batch = writeBatch(db);
      const baseList = options.currentItems ?? CATALOG_ITEMS;
      for (const base of baseList) {
        if (base.code === code) continue;
        const { docId, payload } = sanitizeForFirestore(base, uid, null);
        batch.set(doc(db, 'catalogItems', docId), payload);
      }
      await batch.commit();
      return;
    }
    await deleteDoc(doc(db, 'catalogItems', code));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function resetCatalogInFirestore(
  uid: string,
  currentCodes: string[]
): Promise<void> {
  const path = 'catalogItems';
  try {
    const batch = writeBatch(db);
    const defaultCodes = new Set(CATALOG_ITEMS.map((i) => i.code));
    for (const existingCode of currentCodes) {
      if (!defaultCodes.has(existingCode)) {
        batch.delete(doc(db, path, existingCode));
      }
    }
    for (const item of CATALOG_ITEMS) {
      const { docId, payload } = sanitizeForFirestore(item, uid, null);
      batch.set(doc(db, path, docId), payload);
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export type SketchItemType = 'Պայուսակ' | 'Գլխարկ' | 'Շոր' | 'Շալ';

export const SKETCH_ITEM_TYPES: SketchItemType[] = [
  'Պայուսակ',
  'Գլխարկ',
  'Շոր',
  'Շալ',
];

export interface CustomSketchRecord {
  sketchId: string;
  itemType: SketchItemType;
  motifId: MotifType;
  motifName: string;
  customerName: string;
  customerContact: string;
  note: string;
  sketchImage: string;
  deliveryChannel: 'studio' | 'gmail_api';
  status: 'new' | 'reviewed';
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

function generateSketchId(): string {
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `SK-${Date.now().toString(36).toUpperCase()}-${rand}`;
}

export function isValidSketchImageDataUrl(raw: string): boolean {
  return (
    typeof raw === 'string' &&
    raw.length >= 40 &&
    raw.length <= 350000 &&
    /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(raw)
  );
}

export async function submitCustomSketchToFirestore(input: {
  itemType: SketchItemType;
  motifId: MotifType;
  motifName: string;
  customerName: string;
  customerContact: string;
  note: string;
  sketchImage: string;
  deliveryChannel: 'studio' | 'gmail_api';
}): Promise<CustomSketchRecord> {
  const sketchId = generateSketchId();
  const path = `customSketches/${sketchId}`;

  const safeItemType: SketchItemType = SKETCH_ITEM_TYPES.includes(input.itemType)
    ? input.itemType
    : 'Պայուսակ';
  const safeMotifId: MotifType = MOTIF_OPTIONS.some((m) => m.id === input.motifId)
    ? input.motifId
    : 'arevagorg';

  if (!isValidSketchImageDataUrl(input.sketchImage)) {
    throw new Error('Նկարված էսքիզի պատկերը վավեր չէ կամ չափազանց մեծ է։');
  }

  const payload = {
    sketchId,
    itemType: safeItemType,
    motifId: safeMotifId,
    motifName: clampStr(input.motifName, 160, safeMotifId),
    customerName: clampStr(input.customerName, 120, 'Այցելու'),
    customerContact: clampStr(input.customerContact, 160, 'Նշված չէ'),
    note: input.note.trim().slice(0, 800),
    sketchImage: input.sketchImage,
    deliveryChannel: input.deliveryChannel,
    status: 'new' as const,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'customSketches', sketchId), payload);
    return {
      ...payload,
      createdAt: null,
      updatedAt: null,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeToCustomSketches(
  onData: (sketches: CustomSketchRecord[]) => void,
  onError: (error: Error) => void
): () => void {
  const path = 'customSketches';
  const q = query(collection(db, path), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snapshot) => {
      const records: CustomSketchRecord[] = snapshot.docs.map((d) => {
        const data = d.data() as Record<string, unknown>;
        return {
          sketchId: String(data.sketchId ?? d.id),
          itemType: (SKETCH_ITEM_TYPES.includes(data.itemType as SketchItemType)
            ? data.itemType
            : 'Պայուսակ') as SketchItemType,
          motifId: (MOTIF_OPTIONS.some((m) => m.id === data.motifId)
            ? data.motifId
            : 'arevagorg') as MotifType,
          motifName: String(data.motifName ?? ''),
          customerName: String(data.customerName ?? ''),
          customerContact: String(data.customerContact ?? ''),
          note: String(data.note ?? ''),
          sketchImage: isValidSketchImageDataUrl(String(data.sketchImage ?? ''))
            ? String(data.sketchImage)
            : '',
          deliveryChannel:
            data.deliveryChannel === 'gmail_api' ? 'gmail_api' : 'studio',
          status: data.status === 'reviewed' ? 'reviewed' : 'new',
          createdAt: (data.createdAt as Timestamp | undefined) ?? null,
          updatedAt: (data.updatedAt as Timestamp | undefined) ?? null,
        };
      });
      onData(records);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function updateCustomSketchStatus(
  sketchId: string,
  status: 'new' | 'reviewed',
  deliveryChannel?: 'studio' | 'gmail_api'
): Promise<void> {
  const path = `customSketches/${sketchId}`;
  try {
    const patch: Record<string, unknown> = {
      status,
      updatedAt: serverTimestamp(),
    };
    if (deliveryChannel) {
      patch.deliveryChannel = deliveryChannel;
    }
    await updateDoc(doc(db, 'customSketches', sketchId), patch);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCustomSketch(sketchId: string): Promise<void> {
  const path = `customSketches/${sketchId}`;
  try {
    await deleteDoc(doc(db, 'customSketches', sketchId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export interface CartOrderItem {
  code: string;
  name: string;
  size: string;
  quantity: number;
  price: number;
  image: string;
}

export interface CartOrderRecord {
  orderId: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  items: CartOrderItem[];
  totalAmount: number;
  status: 'new' | 'reviewed';
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

function generateCartOrderId(): string {
  const randomBuf = new Uint32Array(1);
  window.crypto.getRandomValues(randomBuf);
  const num = 1000 + (randomBuf[0] % 9000);
  const suffix = Date.now().toString(36).slice(-4).toUpperCase();
  return `NKH-${num}-${suffix}`;
}

function clampSafeOrderImage(raw: string): string {
  const safe = sanitizeSafeImageUrl(raw);
  if (!safe || safe.length > 450000) return '';
  if (
    /^\/[a-zA-Z0-9._/-]+$/.test(safe) &&
    !safe.includes('..')
  ) {
    return safe;
  }
  if (/^https:\/\/[^\s"'<>]+$/.test(safe)) {
    return safe;
  }
  if (/^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(safe)) {
    return safe;
  }
  return '';
}

export async function submitCartOrderToFirestore(input: {
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  items: CartOrderItem[];
}): Promise<CartOrderRecord> {
  const orderId = generateCartOrderId();
  const path = `cartOrders/${orderId}`;

  const cleanName = clampStr(input.customerName, 80, '');
  if (cleanName.length < 2) {
    throw new Error('Մուտքագրեք ձեր անունը (2–80 նիշ)։');
  }

  const cleanPhone = clampStr(input.customerPhone, 24, '');
  if (!/^[+0-9\s()-]{6,24}$/.test(cleanPhone)) {
    throw new Error('Մուտքագրեք վավեր հեռախոսահամար (օրինակ՝ +374 99 000000)։');
  }

  const cleanAddress = input.customerAddress.trim().slice(0, 200);

  const sanitizedItems: CartOrderItem[] = input.items.slice(0, 20).map((item) => {
    const code = clampStr(item.code.toUpperCase(), 24, 'NKH-900').replace(
      /[^A-Z0-9-]/g,
      '-'
    );
    const safeCode = code.length >= 2 ? code : 'NKH-900';
    const quantity = Number.isFinite(item.quantity)
      ? Math.min(Math.max(Math.round(item.quantity), 1), 99)
      : 1;
    const price = Number.isFinite(item.price)
      ? Math.min(Math.max(Math.round(item.price), 100), 100000000)
      : 100000;
    return {
      code: safeCode,
      name: clampStr(item.name, 120, safeCode),
      size: clampStr(item.size, 60, 'M'),
      quantity,
      price,
      image: clampSafeOrderImage(item.image ?? ''),
    };
  });

  if (sanitizedItems.length === 0) {
    throw new Error('Զամբյուղը դատարկ է։');
  }

  const totalAmount = Math.min(
    Math.max(
      sanitizedItems.reduce((sum, item) => sum + item.price * item.quantity, 0),
      100
    ),
    2000000000
  );

  const payload = {
    orderId,
    customerName: cleanName,
    customerPhone: cleanPhone,
    customerAddress: cleanAddress,
    items: sanitizedItems,
    totalAmount,
    status: 'new' as const,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'cartOrders', orderId), payload);
    return {
      ...payload,
      createdAt: null,
      updatedAt: null,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeToCartOrders(
  onData: (orders: CartOrderRecord[]) => void,
  onError: (error: Error) => void
): () => void {
  const path = 'cartOrders';
  const q = query(collection(db, path), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snapshot) => {
      const records: CartOrderRecord[] = snapshot.docs.map((d) => {
        const data = d.data() as Record<string, unknown>;
        const rawItems = Array.isArray(data.items) ? data.items : [];
        const items: CartOrderItem[] = rawItems.map((entry) => {
          const obj = (entry && typeof entry === 'object' ? entry : {}) as Record<
            string,
            unknown
          >;
          return {
            code: String(obj.code ?? ''),
            name: String(obj.name ?? ''),
            size: String(obj.size ?? ''),
            quantity: Number(obj.quantity ?? 1),
            price: Number(obj.price ?? 0),
            image: sanitizeSafeImageUrl(String(obj.image ?? '')),
          };
        });
        return {
          orderId: String(data.orderId ?? d.id),
          customerName: String(data.customerName ?? ''),
          customerPhone: String(data.customerPhone ?? ''),
          customerAddress: String(data.customerAddress ?? ''),
          items,
          totalAmount: Number(data.totalAmount ?? 0),
          status: data.status === 'reviewed' ? 'reviewed' : 'new',
          createdAt: (data.createdAt as Timestamp | undefined) ?? null,
          updatedAt: (data.updatedAt as Timestamp | undefined) ?? null,
        };
      });
      onData(records);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function updateCartOrderStatus(
  orderId: string,
  status: 'new' | 'reviewed'
): Promise<void> {
  const path = `cartOrders/${orderId}`;
  try {
    await updateDoc(doc(db, 'cartOrders', orderId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCartOrder(orderId: string): Promise<void> {
  const path = `cartOrders/${orderId}`;
  try {
    await deleteDoc(doc(db, 'cartOrders', orderId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
