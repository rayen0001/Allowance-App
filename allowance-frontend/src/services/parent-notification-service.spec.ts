import { TestBed } from '@angular/core/testing';

import { ParentNotificationService } from './parent-notification-service';

describe('ParentNotificationService', () => {
  let service: ParentNotificationService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ParentNotificationService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
