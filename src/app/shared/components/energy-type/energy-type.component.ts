import { Component, input, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'app-energy-type',
  imports: [],
  templateUrl: './energy-type.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './energy-type.component.css',
})
export class EnergyTypeComponent {
  type = input.required<string>();
}
