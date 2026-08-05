const BASE = "/api";

async function request(path, options = {}) {
  const res = await fetch(BASE + path, {
    headers: { "Content-Type": "application/json" },
    ...options,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
}

export const api = {
  getRooms: (params = {}) => { const qs = new URLSearchParams(params).toString(); return request("/rooms" + (qs ? "?" + qs : "")); },
  updateRoomStatus: (id, status) => request(`/rooms/${id}/status`, { method: "PATCH", body: { status } }),
  getCustomers: () => request("/customers"),
  getCustomer: (id) => request(`/customers/${id}`),
  createCustomer: (data) => request("/customers", { method: "POST", body: data }),
  updateCustomer: (id, data) => request(`/customers/${id}`, { method: "PUT", body: data }),
  deleteCustomer: (id) => request(`/customers/${id}`, { method: "DELETE" }),
  updatePoints: (id, delta) => request(`/customers/${id}/points`, { method: "PATCH", body: { delta } }),
  getBookings: () => request("/bookings"),
  getMyBookings: (customerId) => request(`/bookings/customer/${customerId}`),
  createBooking: (data) => request("/bookings", { method: "POST", body: data }),
  checkoutBooking: (id) => request(`/bookings/${id}/checkout`, { method: "POST" }),
  addMeals: (data) => request("/meals", { method: "POST", body: data }),
  getStaff: () => request("/housekeeping/staff"),
  getTasks: () => request("/housekeeping/tasks"),
  markCleaned: (roomId, staff_id) => request(`/housekeeping/clean/${roomId}`, { method: "POST", body: { staff_id } }),
  getDashboard: () => request("/analytics/dashboard"),
  getRevenue: () => request("/analytics/revenue"),
  getMaintenance: () => request("/maintenance"),
  createMaintenance: (data) => request("/maintenance", { method: "POST", body: data }),
  resolveMaintenance: (id) => request(`/maintenance/${id}/resolve`, { method: "PATCH" }),
};
