import { TestBed } from '@angular/core/testing';

import { ChildNotificationService } from './child-notification-service';

describe('ChildNotificationService', () => {
  let service: ChildNotificationService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ChildNotificationService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
