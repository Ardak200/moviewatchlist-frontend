import { atom } from "jotai";
import type { PublicUser } from "moviewatchlist-shared";

export const userAtom = atom<PublicUser | null>(null);
