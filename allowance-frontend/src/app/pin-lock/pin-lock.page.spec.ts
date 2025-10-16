import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PinLockPage } from './pin-lock.page';

describe('PinLockPage', () => {
  let component: PinLockPage;
  let fixture: ComponentFixture<PinLockPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(PinLockPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
