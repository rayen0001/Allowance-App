import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ChildSpendingPage } from './child-spending.page';

describe('ChildSpendingPage', () => {
  let component: ChildSpendingPage;
  let fixture: ComponentFixture<ChildSpendingPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(ChildSpendingPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
