import { TestBed } from '@angular/core/testing';
import { provideStore, Store } from '@ngrx/store';
import { provideEffects } from '@ngrx/effects';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import {
  DEFAULT_SETTINGS, SettingsActions, STORAGE_KEY, persistSettings, readSaved, settingsFeature,
} from './settings.state';
import { REFRESH_MS, UiActions, initialUi, runRefresh, uiFeature } from './ui.state';
import { Api } from '../core/api';

describe('settings state', () => {
  const reduce = settingsFeature.reducer;
  const start = { prefs: { ...DEFAULT_SETTINGS } };

  it('starts with email and reports on, push off', () => {
    expect(DEFAULT_SETTINGS).toEqual({ email: true, push: false, reports: true });
  });

  it('toggle flips only the chosen switch', () => {
    const s = reduce(start, SettingsActions.toggle({ key: 'push' }));
    expect(s.prefs).toEqual({ email: true, push: true, reports: true });
    expect(start.prefs.push).toBeFalse();
  });

  it('toggling twice returns to the original value', () => {
    const s = reduce(reduce(start, SettingsActions.toggle({ key: 'email' })), SettingsActions.toggle({ key: 'email' }));
    expect(s.prefs).toEqual(DEFAULT_SETTINGS);
  });

  it('reset restores the defaults', () => {
    const changed = reduce(start, SettingsActions.toggle({ key: 'reports' }));
    expect(reduce(changed, SettingsActions.reset()).prefs).toEqual(DEFAULT_SETTINGS);
  });

  it('counts the switches that are on', () => {
    expect(settingsFeature.selectActiveCount.projector(DEFAULT_SETTINGS)).toBe(2);
    expect(settingsFeature.selectActiveCount.projector({ email: false, push: false, reports: false })).toBe(0);
  });

  describe('readSaved', () => {
    const store = (v: string | null) => ({ getItem: () => v });
    it('returns defaults when nothing is saved', () => expect(readSaved(store(null))).toEqual(DEFAULT_SETTINGS));
    it('merges saved booleans over the defaults', () => expect(readSaved(store('{"push":true}'))).toEqual({ email: true, push: true, reports: true }));
    it('ignores unknown keys and non-boolean values', () => expect(readSaved(store('{"push":"yes","evil":true}'))).toEqual(DEFAULT_SETTINGS));
    it('survives corrupt JSON', () => expect(readSaved(store('{nope'))).toEqual(DEFAULT_SETTINGS));
  });

  describe('persistence effect', () => {
    beforeEach(() => {
      localStorage.removeItem(STORAGE_KEY);
      TestBed.configureTestingModule({
        providers: [provideStore({ [settingsFeature.name]: settingsFeature.reducer }), provideEffects({ persistSettings })],
      });
    });
    afterEach(() => localStorage.removeItem(STORAGE_KEY));

    it('writes the new switches to localStorage after a toggle', () => {
      const store = TestBed.inject(Store);
      store.dispatch(SettingsActions.toggle({ key: 'push' }));
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)!);
      expect(saved.push).toBe(true);
    });

    it('writes the defaults after a reset', () => {
      const store = TestBed.inject(Store);
      store.dispatch(SettingsActions.toggle({ key: 'email' }));
      store.dispatch(SettingsActions.reset());
      expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!)).toEqual(DEFAULT_SETTINGS);
    });
  });
});

describe('ui state', () => {
  const reduce = uiFeature.reducer;

  it('toggles and closes the mobile menu', () => {
    const open = reduce(initialUi, UiActions.toggleMenu());
    expect(open.menuOpen).toBeTrue();
    expect(reduce(open, UiActions.toggleMenu()).menuOpen).toBeFalse();
    expect(reduce(open, UiActions.closeMenu()).menuOpen).toBeFalse();
  });

  it('closeMenu on a closed menu returns the same state object', () => {
    expect(reduce(initialUi, UiActions.closeMenu())).toBe(initialUi);
  });

  it('refresh request sets busy and a status message; finish clears busy', () => {
    const busy = reduce(initialUi, UiActions.refreshRequested());
    expect(busy.refreshing).toBeTrue();
    expect(busy.status).toBe('Refreshing data');
    const done = reduce(busy, UiActions.refreshFinished());
    expect(done.refreshing).toBeFalse();
    expect(done.status).toBe('Data refreshed from the API');
  });

  it('ignores a second refresh request while one is running', () => {
    const busy = reduce(initialUi, UiActions.refreshRequested());
    expect(reduce(busy, UiActions.refreshRequested())).toBe(busy);
  });

  describe('refresh effect', () => {
    beforeEach(() => {
      jasmine.clock().install();
      TestBed.configureTestingModule({
        providers: [
          provideHttpClient(), provideHttpClientTesting(),
          provideStore({ [uiFeature.name]: uiFeature.reducer }), provideEffects({ runRefresh }),
        ],
      });
    });
    afterEach(() => jasmine.clock().uninstall());

    it('clears the API cache straight away and finishes after the delay', () => {
      const api = TestBed.inject(Api);
      const store = TestBed.inject(Store);
      const before = api.version();
      store.dispatch(UiActions.refreshRequested());
      expect(api.version()).toBe(before + 1);
      let s = (store as unknown as { selectSignal: Store['selectSignal'] }).selectSignal(uiFeature.selectRefreshing);
      expect(s()).toBeTrue();
      jasmine.clock().tick(REFRESH_MS + 5);
      s = store.selectSignal(uiFeature.selectRefreshing);
      expect(s()).toBeFalse();
    });
  });
});
