import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { IonApp, IonRouterOutlet } from '@ionic/angular/standalone';
import { SettingsService } from 'src/services/settings-service';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  imports: [IonApp, IonRouterOutlet],
})
export class AppComponent implements OnInit {
  constructor(
    private settingsService: SettingsService,
    private router: Router
  ) {}

  async ngOnInit() {
    await this.settingsService.loadSettings();    
    if (this.settingsService.isPinEnabled()) {
      this.router.navigate(['/pin-lock']);
    }
  }

}

