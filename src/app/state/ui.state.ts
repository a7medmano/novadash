import { inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { createActionGroup, createFeature, createReducer, emptyProps, on } from '@ngrx/store';
import { map, switchMap, tap, timer } from 'rxjs';
import { Api } from '../core/api';

export interface UiState { menuOpen: boolean; refreshing: boolean; status: string; }
export const initialUi: UiState = { menuOpen: false, refreshing: false, status: '' };

export const UiActions = createActionGroup({
  source: 'Shell',
  events: {
    'Toggle Menu': emptyProps(),
    'Close Menu': emptyProps(),
    'Refresh Requested': emptyProps(),
    'Refresh Finished': emptyProps(),
  },
});

export const uiFeature = createFeature({
  name: 'ui',
  reducer: createReducer(
    initialUi,
    on(UiActions.toggleMenu, s => ({ ...s, menuOpen: !s.menuOpen })),
    on(UiActions.closeMenu, s => (s.menuOpen ? { ...s, menuOpen: false } : s)),
    // A second request while one is running is ignored, so the status message cannot get stuck.
    on(UiActions.refreshRequested, s => (s.refreshing ? s : { ...s, refreshing: true, status: 'Refreshing data' })),
    on(UiActions.refreshFinished, s => ({ ...s, refreshing: false, status: 'Data refreshed from the API' })),
  ),
});

export const REFRESH_MS = 900;

/** Drops the API cache, which re-runs every live query, then reports back after a short beat. */
export const runRefresh = createEffect(
  (actions$ = inject(Actions), api = inject(Api)) =>
    actions$.pipe(
      ofType(UiActions.refreshRequested),
      tap(() => api.refresh()),
      switchMap(() => timer(REFRESH_MS)),
      map(() => UiActions.refreshFinished()),
    ),
  { functional: true },
);
