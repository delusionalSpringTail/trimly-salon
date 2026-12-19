const BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000";

export type ServiceStatus = "active" | "inactive" | "draft";
export type AppointmentStatus = "pending" | "confirmed" | "canceled";
export type PaymentStatus = "unpaid" | "paid";

export interface ServicePayload {
  serviceName: string;
  category: string;
  durationMinutes: number;
  price: number;
  securityDeposit: number;
  area: string;
  address: string;
  instantBook: boolean;
  status: ServiceStatus;
  images: string[];
  audience: string[];
  accessAndFacilities: string[];
  bookingPerks: string[];
  awards: string[];
  overview: string;
  providerEmail: string;
  providerName: string;
  providerImage: string;
  createdAt: string;
}

export interface Service extends ServicePayload {
  _id: string;
}

export interface BookingPayload {
  serviceId: string;
  serviceName: string;
  category: string;
  durationMinutes: number;
  price: number;
  securityDeposit: number;
  area: string;
  address: string;
  instantBook: boolean;
  serviceImage: string;
  providerName: string;
  providerEmail: string;
  providerImage: string;
  bookingDate: string;
  appointmentStatus: AppointmentStatus;
  paymentStatus: PaymentStatus;
  userId: string;
  userEmail: string;
  userName: string;
  createdAt: string;
}

export interface Booking extends BookingPayload {
  _id: string;
  canceledAt?: string;
  paidAt?: string;
  paymentSessionId?: string;
  updatedAt?: string;
}

export interface PaymentRecord {
  _id?: string;
  sessionId: string;
  bookingId: string;
  serviceId: string;
  serviceName: string;
  amountTotal: number;
  currency: string;
  status: string;
  payment_status: string;
  customer_email: string;
  userId: string;
  payment_intent: string | null;
  payment_date: string;
}

export interface CheckoutVerifyResponse {
  success: boolean;
  alreadyVerified?: boolean;
  message?: string;
  payment?: PaymentRecord;
}

export interface ApiResponse<T = unknown> {
  acknowledged?: boolean;
  insertedId?: string;
  modifiedCount?: number;
  deletedCount?: number;
  message?: string;
  data?: T;
}

export type UserRole = "admin" | "staff" | "user";

export interface AppUser {
  _id: string;
  name?: string;
  email: string;
  image?: string | null;
  role?: UserRole | string;
  emailVerified?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

// ==================== AUTH HELPERS ====================

const getClientToken = async (): Promise<string | null> => {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const res = await fetch("/api/auth/token", {
      credentials: "include",
      cache: "no-store",
    });

    if (!res.ok) return null;

    const data = (await res.json().catch(() => null)) as {
      token?: string;
    } | null;

    return typeof data?.token === "string" && data.token.trim()
      ? data.token.trim()
      : null;
  } catch {
    return null;
  }
};

const getAuthHeaders = async (
  token?: string,
  withJson = false,
): Promise<HeadersInit> => {
  const resolvedToken = token?.trim() || (await getClientToken());

  if (!resolvedToken) {
    throw new Error(
      typeof window === "undefined"
        ? "Missing auth token. Pass the JWT token when calling this from a Server Component."
        : "Unauthorized: Please sign in again.",
    );
  }

  const headers: Record<string, string> = {
    Authorization: `Bearer ${resolvedToken}`,
  };

  if (withJson) {
    headers["content-type"] = "application/json";
  }

  return headers;
};

// ==================== SERVICES ====================

// Public: no token needed
export const getServices = async (query = ""): Promise<Service[]> => {
  const url = query ? `${BASE_URL}/services?${query}` : `${BASE_URL}/services`;
  const res = await fetch(url, {
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error("Failed to fetch services");
  }

  return res.json();
};

// Public: no token needed
export const getServiceById = async (id: string): Promise<Service | null> => {
  const res = await fetch(`${BASE_URL}/services/${encodeURIComponent(id)}`, {
    cache: "no-store",
  });

  if (res.status === 404 || res.status === 400) {
    return null;
  }

  if (!res.ok) {
    throw new Error("Failed to fetch service details");
  }

  return res.json();
};

// Protected (admin): requires Bearer token
export const createService = async (
  data: ServicePayload,
  token?: string,
): Promise<ApiResponse<Service>> => {
  const res = await fetch(`${BASE_URL}/services`, {
    method: "POST",
    headers: await getAuthHeaders(token, true),
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    const errBody = await res.json().catch(() => null);
    throw new Error(errBody?.message || "Failed to create service");
  }

  return res.json();
};

// Protected (admin): requires Bearer token
export const updateService = async (
  serviceId: string,
  data: Partial<ServicePayload>,
  token?: string,
): Promise<ApiResponse<Service>> => {
  const res = await fetch(
    `${BASE_URL}/services/${encodeURIComponent(serviceId)}`,
    {
      method: "PATCH",
      headers: await getAuthHeaders(token, true),
      body: JSON.stringify(data),
    },
  );

  if (!res.ok) {
    const errBody = await res.json().catch(() => null);
    throw new Error(errBody?.message || "Failed to update service");
  }

  return res.json();
};

// Protected (admin): requires Bearer token
export const deleteService = async (
  serviceId: string,
  token?: string,
): Promise<ApiResponse> => {
  const res = await fetch(
    `${BASE_URL}/services/${encodeURIComponent(serviceId)}`,
    {
      method: "DELETE",
      headers: await getAuthHeaders(token),
    },
  );

  if (!res.ok) {
    const errBody = await res.json().catch(() => null);
    throw new Error(errBody?.message || "Failed to delete service");
  }

  return res.json();
};

// ==================== BOOKINGS ====================

// Protected (authenticated user): requires Bearer token
export const createBooking = async (
  data: BookingPayload,
  token?: string,
): Promise<ApiResponse<Booking>> => {
  const res = await fetch(`${BASE_URL}/bookings`, {
    method: "POST",
    headers: await getAuthHeaders(token, true),
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    const errBody = await res.json().catch(() => null);
    throw new Error(errBody?.message || "Failed to create booking");
  }

  return res.json();
};

// Protected (authenticated user): requires Bearer token
export const getBookingsByUserId = async (
  userId: string,
  token?: string,
): Promise<Booking[]> => {
  const params = new URLSearchParams({ userId });
  const res = await fetch(`${BASE_URL}/bookings?${params.toString()}`, {
    headers: await getAuthHeaders(token),
    cache: "no-store",
  });

  if (!res.ok) {
    const errBody = await res.json().catch(() => null);
    throw new Error(errBody?.message || "Failed to fetch appointments");
  }

  return res.json();
};

// Protected (owner, staff, or admin): requires Bearer token
export const getBookingById = async (
  id: string,
  token?: string,
): Promise<Booking | null> => {
  const res = await fetch(`${BASE_URL}/bookings/${encodeURIComponent(id)}`, {
    headers: await getAuthHeaders(token),
    cache: "no-store",
  });

  if (res.status === 404 || res.status === 400) {
    return null;
  }

  if (!res.ok) {
    const errBody = await res.json().catch(() => null);
    throw new Error(errBody?.message || "Failed to fetch booking");
  }

  return res.json();
};

// Protected (owner cancels pending, staff/admin can cancel): requires Bearer token
export const cancelBooking = async (
  bookingId: string,
  userId?: string,
  token?: string,
): Promise<ApiResponse<Booking>> => {
  // Backend ignores body.userId and verifies ownership using req.user.id from the token;
  // parameter kept so existing cancelBooking(bookingId, userId) calls keep compiling.
  const res = await fetch(
    `${BASE_URL}/bookings/${encodeURIComponent(bookingId)}`,
    {
      method: "PATCH",
      headers: await getAuthHeaders(token, true),
      body: JSON.stringify({
        appointmentStatus: "canceled",
        ...(userId ? { userId } : {}),
      }),
    },
  );

  if (!res.ok) {
    const errBody = await res.json().catch(() => null);
    throw new Error(errBody?.message || "Failed to cancel appointment");
  }

  return res.json();
};

// Protected (owner, staff, or admin): requires Bearer token
export const getAllBookings = async (token?: string): Promise<Booking[]> => {
  const res = await fetch(`${BASE_URL}/bookings`, {
    headers: await getAuthHeaders(token),
    cache: "no-store",
  });

  if (!res.ok) {
    const errBody = await res.json().catch(() => null);
    throw new Error(errBody?.message || "Failed to fetch appointments");
  }

  return res.json();
};

// Protected (staff/admin for appointmentStatus; admin only for paymentStatus)
export const updateBookingStatus = async (
  bookingId: string,
  updates: {
    paymentStatus?: PaymentStatus;
    appointmentStatus?: AppointmentStatus;
  },
  token?: string,
): Promise<ApiResponse<Booking>> => {
  const res = await fetch(
    `${BASE_URL}/bookings/${encodeURIComponent(bookingId)}`,
    {
      method: "PATCH",
      headers: await getAuthHeaders(token, true),
      body: JSON.stringify(updates),
    },
  );

  if (!res.ok) {
    const errBody = await res.json().catch(() => null);
    throw new Error(errBody?.message || "Failed to update booking status");
  }

  return res.json();
};

// ==================== PAYMENTS ====================

// Protected (authenticated owner or admin): requires Bearer token
export const checkoutVerify = async (
  sessionId: string,
  userId?: string,
  token?: string,
): Promise<CheckoutVerifyResponse> => {
  let headers: HeadersInit;
  try {
    headers = await getAuthHeaders(token, true);
  } catch (err) {
    return {
      success: false,
      message:
        err instanceof Error
          ? err.message
          : "Unauthorized: Please sign in again.",
    };
  }

  // Backend ignores body.userId and checks metadata.userId against req.user.id from the token;
  // parameter kept for compatibility with existing callers.
  const res = await fetch(`${BASE_URL}/payments/checkout-verify`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      sessionId,
      ...(userId ? { userId } : {}),
    }),
    cache: "no-store",
  });

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    return {
      success: false,
      message: data?.message || "Payment verification failed.",
    };
  }

  return data as CheckoutVerifyResponse;
};

// Protected (admin sees all; regular users see only their own): requires Bearer token
export const getPayments = async (token?: string): Promise<PaymentRecord[]> => {
  const res = await fetch(`${BASE_URL}/payments`, {
    headers: await getAuthHeaders(token),
    cache: "no-store",
  });

  if (!res.ok) {
    const errBody = await res.json().catch(() => null);
    throw new Error(errBody?.message || "Failed to fetch transactions");
  }

  return res.json();
};

// ==================== USERS ====================

// Protected (admin): requires Bearer token
export const getUsers = async (token?: string): Promise<AppUser[]> => {
  const res = await fetch(`${BASE_URL}/users`, {
    headers: await getAuthHeaders(token),
    cache: "no-store",
  });

  if (!res.ok) {
    const errBody = await res.json().catch(() => null);
    throw new Error(errBody?.message || "Failed to fetch users");
  }

  return res.json();
};

// Protected (admin): requires Bearer token
export const deleteUser = async (
  userId: string,
  currentUserId?: string,
  token?: string,
): Promise<ApiResponse> => {
  // Backend ignores currentUserId and prevents self-delete using req.user.id from the token.
  const params = new URLSearchParams();
  if (currentUserId) {
    params.set("currentUserId", currentUserId);
  }
  const query = params.toString();
  const url = `${BASE_URL}/users/${encodeURIComponent(userId)}${
    query ? `?${query}` : ""
  }`;

  const res = await fetch(url, {
    method: "DELETE",
    headers: await getAuthHeaders(token),
  });

  if (!res.ok) {
    const errBody = await res.json().catch(() => null);
    throw new Error(errBody?.message || "Failed to delete user");
  }

  return res.json();
};
