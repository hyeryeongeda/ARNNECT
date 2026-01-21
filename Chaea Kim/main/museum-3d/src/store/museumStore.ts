import { create } from "zustand";

export type StandId =
  | "youth"
  | "war"
  | "beginning"
  | "chairman"
  | "firstSecretary"
  | "diplomat"
  | "seventyA"
  | "seventyB"
  | "eighties"
  | "modernity";

type MuseumState = {
  selected: StandId | null;
  menuOpen: boolean;
  introDone: boolean;
  select: (id: StandId | null) => void;
  setMenuOpen: (v: boolean) => void;
  setIntroDone: (v: boolean) => void;
};

export const useMuseumStore = create<MuseumState>((set) => ({
  selected: null,
  menuOpen: false,
  introDone: false,
  select: (id) => set({ selected: id }),
  setMenuOpen: (v) => set({ menuOpen: v }),
  setIntroDone: (v) => set({ introDone: v }),
}));
