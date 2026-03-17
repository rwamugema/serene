export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

export function authFetch(
  url: string,
  token: string,
  options?: RequestInit,
): Promise<Response> {
  return fetch(`${API_URL}${url}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...(options?.headers ?? {}),
    },
  });
}

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  image: string;
  description: string;
  vendorName: string;
  hasVariants: boolean;
  variants: string[];
  requiresMeasurements: boolean;
  measurementLabels: string[];
  allowCustomRequests: boolean;
}

interface ApiProduct {
  id: string;
  name: string;
  description: string | null;
  price: string | null;
  imageUrls: string[];
  hasVariants: boolean;
  variants: string[];
  requiresMeasurements: boolean;
  measurementLabels: string[];
  allowCustomRequests: boolean;
  service: { id: string; name: string };
  vendor?: { businessName?: string; user?: { name?: string } };
}

function mapProduct(p: ApiProduct): Product {
  return {
    id: p.id,
    name: p.name,
    category: p.service.name,
    price: p.price ? parseFloat(p.price) : 0,
    image: p.imageUrls[0] ?? '',
    description: p.description ?? '',
    vendorName: p.vendor?.businessName ?? p.vendor?.user?.name ?? '',
    hasVariants: p.hasVariants ?? false,
    variants: p.variants ?? [],
    requiresMeasurements: p.requiresMeasurements ?? false,
    measurementLabels: p.measurementLabels ?? [],
    allowCustomRequests: p.allowCustomRequests ?? false,
  };
}

export async function getPublicProducts(): Promise<Product[]> {
  try {
    const res = await fetch(`${API_URL}/api/product/public`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return [];
    const data: ApiProduct[] = await res.json();
    return data.map(mapProduct);
  } catch {
    return [];
  }
}

// ── Funeral Case types & functions ────────────────────────────────────────────

export interface CaseItemBody {
  productId: string;
  selectedVariant?: string;
  measurements?: Record<string, string>;
  customRequest?: string;
}

export interface GuestCaseBody {
  guestName: string;
  guestEmail: string;
  guestPhone?: string;
  deceasedName: string;
  dateOfPassing: string;
  funeralDate: string;
  funeralTime?: string;
  location: string;
  notes?: string;
  items: CaseItemBody[];
}

export interface CreatedFuneralCase {
  id: string;
  status: string;
  deceasedName: string;
  trackingToken: string;
}

export interface TrackingCase {
  id: string;
  trackingToken: string;
  status: string;
  deceasedName: string;
  dateOfPassing: string;
  funeralDate: string;
  funeralTime?: string | null;
  location: string;
  notes?: string | null;
  guestName?: string | null;
  guestEmail?: string | null;
  guestPhone?: string | null;
  createdAt: string;
  items: TrackingItem[];
}

export interface TrackingItem {
  id: string;
  selectedVariant?: string | null;
  measurements?: Record<string, string> | null;
  customRequest?: string | null;
  vendorStatus: string;
  rejectionReason?: string | null;
  product: {
    id: string;
    name: string;
    price?: string | null;
    imageUrls: string[];
    service: { name: string };
  };
  vendor: { id: string; businessName: string };
}

export async function createGuestFuneralCase(body: GuestCaseBody): Promise<CreatedFuneralCase> {
  const res = await fetch(`${API_URL}/api/funeral-case/guest`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const data: { message?: string | string[] } = await res.json().catch(() => ({}));
    const msg = Array.isArray(data.message) ? data.message[0] : (data.message ?? 'Failed to create funeral case');
    throw new Error(msg);
  }
  return res.json() as Promise<CreatedFuneralCase>;
}

export async function getTrackingCase(token: string): Promise<TrackingCase> {
  const res = await fetch(`${API_URL}/api/funeral-case/track/${token}`, {
    cache: 'no-store',
  });
  if (!res.ok) {
    if (res.status === 404) throw new Error('Tracking link not found');
    throw new Error('Failed to load case');
  }
  return res.json() as Promise<TrackingCase>;
}

// Legacy authenticated helpers (kept for dashboard use)
export interface FuneralCaseBody {
  deceasedName: string;
  dateOfPassing: string;
  funeralDate: string;
  funeralTime?: string;
  location: string;
  notes?: string;
}

export async function createFuneralCase(
  token: string,
  body: FuneralCaseBody,
): Promise<CreatedFuneralCase> {
  const res = await authFetch('/api/funeral-case', token, {
    method: 'POST',
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const data: { message?: string | string[] } = await res.json().catch(() => ({}));
    const msg = Array.isArray(data.message) ? data.message[0] : (data.message ?? 'Failed to create funeral case');
    throw new Error(msg);
  }
  return res.json() as Promise<CreatedFuneralCase>;
}

export async function addItemToCase(
  token: string,
  caseId: string,
  body: CaseItemBody,
): Promise<{ id: string }> {
  const res = await authFetch(`/api/funeral-case/${caseId}/items`, token, {
    method: 'POST',
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const data: { message?: string | string[] } = await res.json().catch(() => ({}));
    const msg = Array.isArray(data.message) ? data.message[0] : (data.message ?? 'Failed to add item to case');
    throw new Error(msg);
  }
  return res.json() as Promise<{ id: string }>;
}

export async function getMyFuneralCases(token: string): Promise<CreatedFuneralCase[]> {
  const res = await authFetch('/api/funeral-case', token);
  if (!res.ok) throw new Error('Failed to fetch funeral cases');
  return res.json() as Promise<CreatedFuneralCase[]>;
}

export async function getPublicProductById(id: string): Promise<Product | null> {
  try {
    const res = await fetch(`${API_URL}/api/product/public/${id}`, {
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const data: ApiProduct = await res.json();
    return mapProduct(data);
  } catch {
    return null;
  }
}

// ── Dashboard types ───────────────────────────────────────────────────────────

export interface AdminMetrics {
  totalUsers: number;
  pendingVendors: number;
  pendingProducts: number;
  activeCases: number;
}

export interface VendorMetrics {
  totalProducts: number;
  pendingProducts: number;
  activeCases: number;
  deliveredItems: number;
  pendingItems: number;
}

export interface PendingVendorRow {
  id: string;
  name: string;
  contact: string;
  submitted: string;
  services: string;
}

export interface PendingProductRow {
  id: string;
  name: string;
  vendor: string;
  category: string;
  price: string;
  submitted: string;
}

export interface VendorProductRow {
  id: string;
  name: string;
  category: string;
  price: string;
  status: string;
  lastUpdated: string;
}

export interface AdminProductRow {
  id: string;
  name: string;
  vendor: string;
  category: string;
  price: string;
  status: string;
  rejectionReason: string | null;
  createdAt: string;
}

export interface CaseItemRow {
  id: string;
  caseName: string;
  product: string;
  quantity: number;
  status: string;
  dueDate: string;
  customer: string;
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatDate(iso: string | null | undefined): string {
  if (!iso) return '—';
  return iso.slice(0, 10);
}

function formatPrice(price: string | number | null | undefined): string {
  if (price == null || price === '') return '—';
  return `RWF ${Number(price).toLocaleString()}`;
}

// ── Dashboard fetch functions ─────────────────────────────────────────────────

export async function getAdminMetrics(token: string): Promise<AdminMetrics> {
  const res = await authFetch('/api/metrics/admin', token);
  if (!res.ok) throw new Error('Failed to fetch admin metrics');
  return res.json() as Promise<AdminMetrics>;
}

export async function getVendorMetrics(token: string): Promise<VendorMetrics> {
  const res = await authFetch('/api/metrics/vendor', token);
  if (!res.ok) throw new Error('Failed to fetch vendor metrics');
  return res.json() as Promise<VendorMetrics>;
}

export async function getAdminPendingVendors(token: string): Promise<PendingVendorRow[]> {
  const res = await authFetch('/api/user/vendors/pending', token);
  if (!res.ok) throw new Error('Failed to fetch pending vendors');
  const data: Array<{
    id: string;
    name: string;
    email: string;
    createdAt: string;
    vendor?: { businessName?: string; serviceCategories?: string[] } | null;
  }> = await res.json();
  return data.map((u) => ({
    id: u.id,
    name: u.vendor?.businessName ?? u.name,
    contact: u.email,
    submitted: formatDate(u.createdAt),
    services: u.vendor?.serviceCategories?.join(', ') ?? '—',
  }));
}

export async function getAdminPendingProducts(token: string): Promise<PendingProductRow[]> {
  const res = await authFetch('/api/product/admin/pending', token);
  if (!res.ok) throw new Error('Failed to fetch pending products');
  const data: Array<{
    id: string;
    name: string;
    price: string | null;
    createdAt: string;
    service?: { name?: string } | null;
    vendor?: { businessName?: string; user?: { name?: string } } | null;
  }> = await res.json();
  return data.map((p) => ({
    id: p.id,
    name: p.name,
    vendor: p.vendor?.businessName ?? p.vendor?.user?.name ?? '—',
    category: p.service?.name ?? '—',
    price: formatPrice(p.price),
    submitted: formatDate(p.createdAt),
  }));
}

export async function getVendorProducts(token: string): Promise<VendorProductRow[]> {
  const res = await authFetch('/api/product', token);
  if (!res.ok) throw new Error('Failed to fetch vendor products');
  const data: Array<{
    id: string;
    name: string;
    price: string | null;
    status: string;
    updatedAt: string;
    service?: { name?: string } | null;
  }> = await res.json();
  return data.map((p) => ({
    id: p.id,
    name: p.name,
    category: p.service?.name ?? '—',
    price: formatPrice(p.price),
    status: p.status,
    lastUpdated: formatDate(p.updatedAt),
  }));
}

export async function getAdminAllProducts(token: string): Promise<AdminProductRow[]> {
  const res = await authFetch('/api/product', token);
  if (!res.ok) throw new Error('Failed to fetch products');
  const data: Array<{
    id: string;
    name: string;
    price: string | null;
    status: string;
    rejectionReason: string | null;
    createdAt: string;
    service?: { name?: string } | null;
    vendor?: { businessName?: string; user?: { name?: string } } | null;
  }> = await res.json();
  return data.map((p) => ({
    id: p.id,
    name: p.name,
    vendor: p.vendor?.businessName ?? p.vendor?.user?.name ?? '—',
    category: p.service?.name ?? '—',
    price: formatPrice(p.price),
    status: p.status,
    rejectionReason: p.rejectionReason ?? null,
    createdAt: formatDate(p.createdAt),
  }));
}

// ── Admin extended types ───────────────────────────────────────────────────────

export interface VendorRow {
  id: string;
  name: string;
  email: string;
  status: string;
  businessName: string;
  serviceCategories: string;
  createdAt: string;
}

export interface AdminUserRow {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  status: string;
  createdAt: string;
}

export interface AdminCaseRow {
  id: string;
  deceasedName: string;
  customerName: string;
  location: string;
  funeralDate: string;
  status: string;
  itemCount: number;
  createdAt: string;
}

export interface ServiceRow {
  id: string;
  name: string;
  description: string;
  isActive: boolean;
  createdAt: string;
}

export async function getAdminAllUsers(token: string): Promise<AdminUserRow[]> {
  const res = await authFetch('/api/user', token);
  if (!res.ok) throw new Error('Failed to fetch users');
  const data: Array<{
    id: string;
    name: string;
    email: string;
    phone?: string | null;
    role: string;
    status: string;
    createdAt: string;
  }> = await res.json();
  return data.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    phone: u.phone ?? '—',
    role: u.role,
    status: u.status,
    createdAt: formatDate(u.createdAt),
  }));
}

export async function getAdminAllVendors(token: string): Promise<VendorRow[]> {
  const res = await authFetch('/api/user', token);
  if (!res.ok) throw new Error('Failed to fetch vendors');
  const data: Array<{
    id: string;
    name: string;
    email: string;
    role: string;
    status: string;
    createdAt: string;
    vendor?: { businessName?: string; serviceCategories?: string[] } | null;
  }> = await res.json();
  return data
    .filter((u) => u.role === 'VENDOR')
    .map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      status: u.status,
      businessName: u.vendor?.businessName ?? u.name,
      serviceCategories: u.vendor?.serviceCategories?.join(', ') ?? '—',
      createdAt: formatDate(u.createdAt),
    }));
}

export async function getAdminAllCases(token: string): Promise<AdminCaseRow[]> {
  const res = await authFetch('/api/funeral-case/admin', token);
  if (!res.ok) throw new Error('Failed to fetch cases');
  const data: Array<{
    id: string;
    deceasedName?: string | null;
    location?: string | null;
    funeralDate?: string | null;
    status: string;
    createdAt: string;
    customer?: { name?: string } | null;
    _count?: { items?: number } | null;
  }> = await res.json();
  return data.map((c) => ({
    id: c.id,
    deceasedName: c.deceasedName ?? 'Unknown',
    customerName: c.customer?.name ?? '—',
    location: c.location ?? '—',
    funeralDate: formatDate(c.funeralDate),
    status: c.status,
    itemCount: c._count?.items ?? 0,
    createdAt: formatDate(c.createdAt),
  }));
}

export async function getAdminAllServices(token: string): Promise<ServiceRow[]> {
  const res = await authFetch('/api/service', token);
  if (!res.ok) throw new Error('Failed to fetch services');
  const data: Array<{
    id: string;
    name: string;
    description?: string | null;
    isActive: boolean;
    createdAt: string;
  }> = await res.json();
  return data.map((s) => ({
    id: s.id,
    name: s.name,
    description: s.description ?? '—',
    isActive: s.isActive,
    createdAt: formatDate(s.createdAt),
  }));
}

export async function createService(token: string, name: string, description: string): Promise<ServiceRow> {
  const res = await authFetch('/api/service', token, {
    method: 'POST',
    body: JSON.stringify({ name, description }),
  });
  if (!res.ok) throw new Error('Failed to create service');
  const s: { id: string; name: string; description?: string | null; isActive: boolean; createdAt: string } = await res.json();
  return { id: s.id, name: s.name, description: s.description ?? '—', isActive: s.isActive, createdAt: formatDate(s.createdAt) };
}

export async function activateService(token: string, id: string): Promise<void> {
  const res = await authFetch(`/api/service/activate/${id}`, token, { method: 'PATCH' });
  if (!res.ok) throw new Error('Failed to activate service');
}

export async function deactivateService(token: string, id: string): Promise<void> {
  const res = await authFetch(`/api/service/deactivate/${id}`, token, { method: 'PATCH' });
  if (!res.ok) throw new Error('Failed to deactivate service');
}

export async function uploadImages(token: string, files: File[]): Promise<string[]> {
  const formData = new FormData();
  for (const file of files) formData.append('images', file);
  const res = await fetch(`${API_URL}/api/upload/images`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });
  if (!res.ok) {
    const data: { message?: string } = await res.json().catch(() => ({}));
    throw new Error(data.message ?? 'Image upload failed');
  }
  const json: { urls: string[] } = await res.json();
  return json.urls;
}

export async function createProduct(token: string, body: {
  name: string;
  serviceId: string;
  description?: string;
  price?: number;
  imageUrls?: string[];
  hasVariants?: boolean;
  variants?: string[];
  requiresMeasurements?: boolean;
  measurementLabels?: string[];
  allowCustomRequests?: boolean;
}): Promise<{ id: string }> {
  const res = await authFetch('/api/product', token, {
    method: 'POST',
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error('Failed to create product');
  return res.json() as Promise<{ id: string }>;
}

export async function getVendorCaseItems(token: string): Promise<CaseItemRow[]> {
  const res = await authFetch('/api/vendor/cases', token);
  if (!res.ok) throw new Error('Failed to fetch case items');
  const data: Array<{
    id: string;
    quantity: number;
    vendorStatus: string;
    product?: { name?: string } | null;
    funeralCase?: {
      deceasedName?: string | null;
      funeralDate?: string | null;
      customer?: { name?: string } | null;
    } | null;
  }> = await res.json();
  return data.map((item) => ({
    id: item.id,
    caseName: item.funeralCase?.deceasedName ?? 'Unknown',
    product: item.product?.name ?? '—',
    quantity: item.quantity,
    status: item.vendorStatus,
    dueDate: formatDate(item.funeralCase?.funeralDate),
    customer: item.funeralCase?.customer?.name ?? '—',
  }));
}
