import {atom} from 'jotai';
import {Habit} from './types';

/**
 * Atom-based state for this app — a deliberate contrast with the other
 * apps in this portfolio (Meridian: reactive database, Frameforge: Redux
 * Toolkit, Kinetiq: Context+useReducer). Habits and their per-habit
 * check-in arrays are independent, granular pieces of state that
 * different screens read/update in isolation (the list screen toggles
 * one habit's check-ins, the stats screen reads derived streak values) —
 * exactly the shape an atom model fits, without needing a single combined
 * reducer for state that doesn't actually interact across habits.
 *
 * Originally built on Recoil, which is what the atom-per-domain shape
 * below is designed around — but Recoil 0.7.7 (its last release, from
 * 2023) crashes under React 19 with "Cannot read property
 * 'ReactCurrentDispatcher' of undefined": it reaches into React's
 * internal secret dispatcher object directly, and React 19 restructured
 * that internal. Confirmed by actually running this on-device (see
 * README §3) — not a hypothetical. Switched to Jotai, which has the same
 * atom-per-domain mental model and is actively maintained/React
 * 19-compatible; this file is otherwise unchanged in spirit. See ADR 0004.
 */
export const habitsState = atom<Habit[]>([]);
