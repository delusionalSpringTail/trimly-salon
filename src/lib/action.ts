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

export const createService = async (
  data: ServicePayload,
): Promise<ApiResponse<Service>> => {
  const res = await fetch(`${BASE_URL}/services`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    throw new Error("Failed to create service");
  }

  return res.json();
};

export const updateService = async (
  serviceId: string,
  data: Partial<ServicePayload>,
): Promise<ApiResponse<Service>> => {
  const res = await fetch(`${BASE_URL}/services/${serviceId}`, {
    method: "PATCH",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    throw new Error("Failed to update service");
  }

  return res.json();
};

export const deleteService = async (
  serviceId: string,
): Promise<ApiResponse> => {
  const res = await fetch(`${BASE_URL}/services/${serviceId}`, {
    method: "DELETE",
  });

  if (!res.ok) {
    throw new Error("Failed to delete service");
  }

  return res.json();
};

export const createBooking = async (
  data: BookingPayload,
): Promise<ApiResponse<Booking>> => {
  const res = await fetch(`${BASE_URL}/bookings`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    const errBody = await res.json().catch(() => null);
    throw new Error(errBody?.message || "Failed to create booking");
  }

  return res.json();
};

export const getBookingsByUserId = async (
  userId: string,
): Promise<Booking[]> => {
  const params = new URLSearchParams({ userId });
  const res = await fetch(`${BASE_URL}/bookings?${params.toString()}`, {
    cache: "no-store",
  });

  if (!res.ok) {
    const errBody = await res.json().catch(() => null);
    throw new Error(errBody?.message || "Failed to fetch appointments");
  }

  return res.json();
};

export const getBookingById = async (id: string): Promise<Booking | null> => {
  const res = await fetch(`${BASE_URL}/bookings/${encodeURIComponent(id)}`, {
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

export const cancelBooking = async (
  bookingId: string,
  userId: string,
): Promise<ApiResponse<Booking>> => {
  const res = await fetch(
    `${BASE_URL}/bookings/${encodeURIComponent(bookingId)}`,
    {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        appointmentStatus: "canceled",
        userId,
      }),
    },
  );

  if (!res.ok) {
    const errBody = await res.json().catch(() => null);
    throw new Error(errBody?.message || "Failed to cancel appointment");
  }

  return res.json();
};

export const checkoutVerify = async (
  sessionId: string,
  userId: string,
): Promise<CheckoutVerifyResponse> => {
  const res = await fetch(`${BASE_URL}/payments/checkout-verify`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ sessionId, userId }),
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

export const getUsers = async (): Promise<AppUser[]> => {
  const res = await fetch(`${BASE_URL}/users`, {
    cache: "no-store",
  });

  if (!res.ok) {
    const errBody = await res.json().catch(() => null);
    throw new Error(errBody?.message || "Failed to fetch users");
  }

  return res.json();
};

export const deleteUser = async (
  userId: string,
  currentUserId?: string,
): Promise<ApiResponse> => {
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
  });

  if (!res.ok) {
    const errBody = await res.json().catch(() => null);
    throw new Error(errBody?.message || "Failed to delete user");
  }

  return res.json();
};

export const getPayments = async (): Promise<PaymentRecord[]> => {
  const res = await fetch(`${BASE_URL}/payments`, {
    cache: "no-store",
  });

  if (!res.ok) {
    const errBody = await res.json().catch(() => null);
    throw new Error(errBody?.message || "Failed to fetch transactions");
  }

  return res.json();
};

export const getAllBookings = async (): Promise<Booking[]> => {
  const res = await fetch(`${BASE_URL}/bookings`, {
    cache: "no-store",
  });

  if (!res.ok) {
    const errBody = await res.json().catch(() => null);
    throw new Error(errBody?.message || "Failed to fetch appointments");
  }

  return res.json();
};

export const updateBookingStatus = async (
  bookingId: string,
  updates: {
    paymentStatus?: PaymentStatus;
    appointmentStatus?: AppointmentStatus;
  },
): Promise<ApiResponse<Booking>> => {
  const res = await fetch(
    `${BASE_URL}/bookings/${encodeURIComponent(bookingId)}`,
    {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(updates),
    },
  );

  if (!res.ok) {
    const errBody = await res.json().catch(() => null);
    throw new Error(errBody?.message || "Failed to update booking status");
  }

  return res.json();
};
