import { Component } from '@angular/core';
import { RecetteListComponent } from './components/recette-list/recette-list.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RecetteListComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {}
