import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ChildDashboardPage } from './dashboard.page';

describe('DashboardPage', () => {
  let component: ChildDashboardPage;
  let fixture: ComponentFixture<ChildDashboardPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(ChildDashboardPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
