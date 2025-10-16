import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SetAllowancePage } from './set-allowance.page';

describe('SetAllowancePage', () => {
  let component: SetAllowancePage;
  let fixture: ComponentFixture<SetAllowancePage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(SetAllowancePage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
