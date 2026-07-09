import { apiFetch } from "@/lib/api";
import { ProfileResponse, ProfileUpdateResponse, PasswordUpdateResponse } from "@/types/profile";

export const ProfileService = {
  getProfile: async (): Promise<ProfileResponse> => {
    return await apiFetch("/profile", {
      method: "GET",
    });
  },


  updateDetails: async (name: string, email: string): Promise<ProfileUpdateResponse> => {
    return await apiFetch("/profile/details", {
      method: "PUT",
      body: JSON.stringify({ name, email }),
    });
  },


  updatePassword: async (data: any): Promise<PasswordUpdateResponse> => {
    return await apiFetch("/profile/password", {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },
};