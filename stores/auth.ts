import { defineStore } from "pinia";

export interface AuthState {
  user: any | null;
}

export const useAuthStore = defineStore("auth", {
  state: (): AuthState => ({
    user: null,
  }),

  actions: {
    setUser(user: any) {
      this.user = user;
    },

    clear() {
      this.user = null;
    },
  },
});