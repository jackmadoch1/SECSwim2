import { create } from "zustand";
import type { Gender, TeamId } from "@/lib/meet";

type Tab = "scores" | "results" | "cuts" | "trends";

type MeetState = {
  gender: Gender;
  night: number;
  tab: Tab;
  selectedTeam: TeamId | null;
  selectedEvent: string | null;
  setGender: (g: Gender) => void;
  setNight: (n: number) => void;
  setTab: (t: Tab) => void;
  openTeam: (id: TeamId | null) => void;
  openEvent: (id: string | null) => void;
};

export const useMeetStore = create<MeetState>()((set) => ({
  gender: "women",
  night: 5,
  tab: "scores",
  selectedTeam: null,
  selectedEvent: null,
  setGender: (gender) => set({ gender, selectedTeam: null, selectedEvent: null }),
  setNight: (night) => set({ night }),
  setTab: (tab) => set({ tab }),
  openTeam: (selectedTeam) => set({ selectedTeam }),
  openEvent: (selectedEvent) => set({ selectedEvent }),
}));
