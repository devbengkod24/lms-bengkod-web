import Axios from "axios";

export const MAINTENANCE_RETURN_KEY = "maintenance:return_to";
export const MAINTENANCE_PENDING_SUBMIT_KEY = "maintenance:pending_submit";

const MAINTENANCE_PATH = "/maintenance";
const WRITING_METHODS = ["post", "put", "patch", "delete"];

let installed = false;

const mockMaintenance = process.env.NEXT_PUBLIC_MOCK_MAINTENANCE === "1";

function goMaintenance() {
  if (typeof window === "undefined") return;
  if (window.location.pathname === MAINTENANCE_PATH) return;

  try {
    if (!sessionStorage.getItem(MAINTENANCE_RETURN_KEY)) {
      sessionStorage.setItem(
        MAINTENANCE_RETURN_KEY,
        window.location.pathname + window.location.search + window.location.hash
      );
    }
  } catch {}

  window.location.href = MAINTENANCE_PATH;
}

export function installMaintenanceInterceptor() {
  if (installed || typeof window === "undefined") return;
  installed = true;

  Axios.interceptors.response.use(
    (response) => {
      if (mockMaintenance) goMaintenance();
      return response;
    },
    (error) => {
      const status = error?.response?.status;

      if ((status === 503 && !error?.config?.handleMaintenanceLocally) || (mockMaintenance && error?.config)) {
        try {
          const method = (error?.config?.method || "").toLowerCase();
          if (WRITING_METHODS.includes(method)) {
            sessionStorage.setItem(MAINTENANCE_PENDING_SUBMIT_KEY, "1");
          }
        } catch {}
        goMaintenance();
      }

      return Promise.reject(error);
    }
  );
}
