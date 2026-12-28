import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ToastContainerComponent } from './shared/toast-container.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, ToastContainerComponent],
  template: `
    <!-- Ambient Liquid Background Orbs (fixed behind the entire app) -->
    <div class="liquid-orb liquid-orb-indigo"></div>
    <div class="liquid-orb liquid-orb-cyan"></div>
    <div class="liquid-orb liquid-orb-violet"></div>
    <div class="obsidian-grid"></div>

    <!-- Main App Outlet -->
    <div class="relative z-10 min-h-screen">
      <router-outlet />
    </div>

    <!-- Global Toast Notifications -->
    <app-toast-container />
  `,
})
export class AppComponent {}
