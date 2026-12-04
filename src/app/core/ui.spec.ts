import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Avatar, ErrorBox, Icon, Pager, Skel } from './ui';

const el = (f: ComponentFixture<unknown>) => f.nativeElement as HTMLElement;
function make<T>(cmp: new () => T, inputs: Record<string, unknown>) {
  const f = TestBed.createComponent(cmp);
  for (const [k, v] of Object.entries(inputs)) f.componentRef.setInput(k, v);
  f.detectChanges();
  return f;
}
const buttons = (f: ComponentFixture<unknown>) => el(f).querySelectorAll<HTMLButtonElement>('button');

describe('Pager', () => {
  it('computes page count, rounding up', () => {
    expect(make(Pager, { total: 25, size: 10 }).componentInstance.pages()).toBe(3);
    expect(make(Pager, { total: 20, size: 10 }).componentInstance.pages()).toBe(2);
  });

  it('has one page and shows 0-0 when empty', () => {
    const f = make(Pager, { total: 0 });
    expect(f.componentInstance.pages()).toBe(1);
    expect(el(f).querySelector('.pg-info')?.textContent).toBe('0-0 of 0');
  });

  it('shows the item range for the current page, clamped on the last page', () => {
    const f = make(Pager, { total: 25, size: 10 });
    expect(el(f).querySelector('.pg-info')?.textContent).toBe('1-10 of 25');
    f.componentInstance.page.set(3);
    f.detectChanges();
    expect(el(f).querySelector('.pg-info')?.textContent).toBe('21-25 of 25');
    expect(el(f).querySelector('.pg-num')?.textContent).toBe('Page 3 / 3');
  });

  it('disables Previous on the first page and Next on the last', () => {
    const f = make(Pager, { total: 25, size: 10 });
    expect(buttons(f)[0].disabled).toBeTrue();
    expect(buttons(f)[1].disabled).toBeFalse();
    f.componentInstance.page.set(3);
    f.detectChanges();
    expect(buttons(f)[0].disabled).toBeFalse();
    expect(buttons(f)[1].disabled).toBeTrue();
  });

  it('moves the page model when the buttons are clicked', () => {
    const f = make(Pager, { total: 25, size: 10 });
    buttons(f)[1].click();
    f.detectChanges();
    expect(f.componentInstance.page()).toBe(2);
    buttons(f)[0].click();
    f.detectChanges();
    expect(f.componentInstance.page()).toBe(1);
  });

  it('respects a custom page size', () => {
    const f = make(Pager, { total: 100, size: 25 });
    expect(f.componentInstance.pages()).toBe(4);
    expect(f.componentInstance.to()).toBe(25);
  });
});

describe('ErrorBox', () => {
  it('shows the message and announces itself as an alert', () => {
    const f = make(ErrorBox, { msg: 'Nope' });
    expect(el(f).querySelector('[role="alert"]')).not.toBeNull();
    expect(el(f).textContent).toContain('Nope');
  });

  it('emits retry when the button is clicked', () => {
    const f = make(ErrorBox, {});
    let n = 0;
    f.componentInstance.retry.subscribe(() => n++);
    buttons(f)[0].click();
    expect(n).toBe(1);
  });
});

describe('Avatar', () => {
  it('builds up to two uppercase initials from the name', () => {
    expect(make(Avatar, { name: 'ada lovelace byron' }).componentInstance.initials()).toBe('AL');
    expect(make(Avatar, { name: 'Cher' }).componentInstance.initials()).toBe('C');
    expect(make(Avatar, { name: '' }).componentInstance.initials()).toBe('?');
  });

  it('shows the image when a src is given and falls back to initials when it fails', () => {
    const f = make(Avatar, { name: 'Ada Lovelace', src: 'https://example.invalid/a.png' });
    expect(el(f).querySelector('img')).not.toBeNull();
    f.componentInstance.failed.set(true);
    f.detectChanges();
    expect(el(f).querySelector('img')).toBeNull();
    expect(el(f).textContent).toContain('AL');
  });

  it('shows initials straight away when there is no src', () => {
    const f = make(Avatar, { name: 'Ada Lovelace' });
    expect(el(f).querySelector('img')).toBeNull();
    expect(el(f).textContent).toContain('AL');
  });
});

describe('Icon and Skel', () => {
  it('draws the path for a known icon and nothing for an unknown one', () => {
    expect(make(Icon, { name: 'users' }).componentInstance.d().length).toBeGreaterThan(5);
    expect(make(Icon, { name: 'does-not-exist' }).componentInstance.d()).toBe('');
  });

  it('exposes a loading status role with the requested size', () => {
    const f = make(Skel, { h: '3rem', w: '50%' });
    const host = el(f);
    expect(host.getAttribute('role')).toBe('status');
    expect(host.style.height).toBe('3rem');
    expect(host.style.width).toBe('50%');
  });
});
