import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ElectoralFormComponent } from './components/electoral-form/electoral-form.component';


@Component({
  selector: 'app-root',
  imports: [ElectoralFormComponent],
  standalone: true,
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',

})
export class AppComponent {
  title = 'Sistema de Conteo Electoral';
}
