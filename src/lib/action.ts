const BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";

export type ServiceStatus = "active" | "inactive" | "draft";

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
