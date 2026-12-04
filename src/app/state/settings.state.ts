import { inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { createActionGroup, createFeature, createReducer, createSelector, emptyProps, on, props } from '@ngrx/store';
import { Store } from '@ngrx/store';
import { tap, withLatestFrom } from 'rxjs';

export const STORAGE_KEY = 'nd-settings';
export type SettingKey = 'email' | 'push' | 'reports';
export type SettingsMap = Record<SettingKey, boolean>;
export const DEFAULT_SETTINGS: SettingsMap = { email: true, push: false, reports: true };

export interface SettingsState { prefs: SettingsMap; }

/** Reads the saved switches, ignoring unknown keys and non-boolean values. */
export function readSaved(storage: Pick<Storage, 'getItem'> = localStorage): SettingsMap {
  try {
    const raw = JSON.parse(storage.getItem(STORAGE_KEY) ?? '{}') as Record<string, unknown>;
    const out = { ...DEFAULT_SETTINGS };
    for (const k of Object.keys(DEFAULT_SETTINGS) as SettingKey[]) if (typeof raw[k] === 'boolean') out[k] = raw[k] as boolean;
    return out;
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export const SettingsActions = createActionGroup({
  source: 'Settings',
  events: {
    Toggle: props<{ key: SettingKey }>(),
    Reset: emptyProps(),
  },
});

export const settingsFeature = createFeature({
  name: 'settings',
  reducer: createReducer<SettingsState>(
    { prefs: readSaved() },
    on(SettingsActions.toggle, (s, { key }) => ({ prefs: { ...s.prefs, [key]: !s.prefs[key] } })),
    on(SettingsActions.reset, () => ({ prefs: { ...DEFAULT_SETTINGS } })),
  ),
  extraSelectors: ({ selectPrefs }) => ({
    selectActiveCount: createSelector(selectPrefs, p => Object.values(p).filter(Boolean).length),
  }),
});

/** Saves the switches in this browser whenever they change. Nothing leaves the device. */
export const persistSettings = createEffect(
  (actions$ = inject(Actions), store = inject(Store)) =>
    actions$.pipe(
      ofType(SettingsActions.toggle, SettingsActions.reset),
      withLatestFrom(store.select(settingsFeature.selectPrefs)),
      tap(([, prefs]) => localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs))),
    ),
  { functional: true, dispatch: false },
);
