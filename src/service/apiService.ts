import api from "../helper/axios";
import type { AdminLoginProps, AdminLoginResponse, Category, CreateMealPayload, DashboardData, MenuItem, MenuResponse, orderData, OverviewResponse } from "../helper/types";

const serializeExtras = (payload: CreateMealPayload) => {
  const groups = payload.extras?.length ? payload.extras : payload.modifierGroups ?? [];
  return JSON.stringify(groups);
};

export const createMartItems = async (
  payload: CreateMealPayload
) => {
  const formData = new FormData();

  const extras = serializeExtras(payload);

  formData.append("name", payload.name);
  formData.append("description", payload.description);
  formData.append("category", payload.category);
  formData.append("price", String(payload.price));
  formData.append(
    "availableForOrder",
    String(payload.availableForOrder)
  );
  formData.append("preparationTime", String(payload.preparationTime ?? ""));
  formData.append("trackInventory", String(payload.trackInventory));
  formData.append("extras", extras);
  formData.append("modifierGroups", extras);
  if (payload.image) {
    formData.append("image", payload.image);
  }

  const response = await api.post("/market/create", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  console.log(response);

  return response.data;
};

export const createMeal = async (
  payload: CreateMealPayload
) => {
  const formData = new FormData();

  const extras = serializeExtras(payload);

  formData.append("name", payload.name);
  formData.append("description", payload.description);
  formData.append("category", payload.category);
  formData.append("price", String(payload.price));
  formData.append(
    "availableForOrder",
    String(payload.availableForOrder)
  );
  formData.append("preparationTime", String(payload.preparationTime ?? ""));
  formData.append("trackInventory", String(payload.trackInventory));
  formData.append("extras", extras);
  formData.append("modifierGroups", extras);
  if (payload.image) {
    formData.append("image", payload.image);
  }

  const response = await api.post("/menu/create", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  console.log(response)

  return response.data;
};

export const getOrders = async (params?: Record<string, unknown>): Promise<orderData[]> => {
  const response = await api.get('/orders', { params });
  return response.data.orders ?? [];
};

export const getMenu = async (): Promise<MenuItem[]> => {
  const response = await api.get('/menu')
  console.log("menu response.data", response.data)
  return response.data.items;
}

export const getMart = async (): Promise<MenuItem[]> => {
  const response = await api.get('/market')
  // console.log("mart response.data", response.data)
  return response.data.items;
}

export const getCategories = async (category: string): Promise<{ data: Category }> => {
  const response = await api.get(`/menu/category/${category}`);
  return response.data;
};

export const loginService = async (values: AdminLoginProps): Promise<AdminLoginResponse> => {
  const response = await api.post("/auth/login", values);
  return response.data;
}

export const updateMenuAvailability = async ({
  id,
  available,
  token
}: {
  id: string | number;
  available: boolean;
  token: string
}) => {
  const response = await api.patch(
    `/menu/${id}/availability`,
    {
      available
    },
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  );

  return response.data;
};

export const getCustomers = async (): Promise<DashboardData> => {
  const response = await api.get("/user/dashboard")
  console.log(response.data)
  return response.data;
}
export const getCustomerDetails = async (customerId: string | number) => {
  const response = await api.get(`/user/${customerId}`);
  return response.data.data;
}

export const deleteCustomer = async (customerId: string | number): Promise<any> => {
  const response = await api.delete(`/user/${customerId}`);
  return response.data;
}

export const getOrderById = async (
  orderId: string
) => {
  const response = await api.get(`/orders/${orderId}`);

  return response.data.order;
};

export const updateOrderTrack = async (orderId: string, status: string) => {
  if (!orderId) {
    throw new Error("Cannot update order status without an order ID");
  }

  const response = await api.patch(`/orders/${orderId}/status`,
    {
      status
    });
    console.log("Response:", response)
  return response.data;
};

export const deleteMeal = async (menuId: string | number): Promise<any> => {
  const response = await api.delete(`/menu/${menuId}`);
  return response.data;
}

export const editMealData = async ({
  menuId,
  payload,
}: {
  menuId: string | number;
  payload: CreateMealPayload;
}): Promise<any> => {
  const formData = new FormData();

  const extras = serializeExtras(payload);

  formData.append("name", payload.name);
  formData.append("description", payload.description);
  formData.append("category", payload.category);
  formData.append("price", String(payload.price));
  formData.append(
    "availableForOrder",
    String(payload.availableForOrder)
  );
  formData.append("preparationTime", String(payload.preparationTime ?? ""));
  formData.append("trackInventory", String(payload.trackInventory));
  formData.append("extras", extras);
  formData.append("modifierGroups", extras);
  if (payload.image) {
    formData.append("image", payload.image);
  }

  const response = await api.put(`/menu/${menuId}`, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return response.data;
}

export const getAverageRating = async () => {
  const response = await api.get('/rating/average')
  return response.data
}

export const getRating = async () => {
  const response = await api.get('/rating')
  const payload = response.data;

  if (Array.isArray(payload)) {
    return payload;
  }

  if (Array.isArray(payload?.ratings)) {
    return payload.ratings;
  }

  if (Array.isArray(payload?.data)) {
    return payload.data;
  }

  return [];
}

export const getPaymenntHistory = async () => {
  const response = await api.get('')
  return response.data
}

export const getOverview = async (): Promise<OverviewResponse> => {
  const response = await api.get('/admin/overview')
  return response.data
}
