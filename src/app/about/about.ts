import { Component, AfterViewInit, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-about',
  imports: [CommonModule],
  templateUrl: './about.html',
  styleUrl: './about.css',
})
export class About implements AfterViewInit {
  activeIdx: number = 0;
  readonly totalSegments: number = 4;

  constructor(private el: ElementRef) {}

  ngAfterViewInit(): void {
    const observerOptions = {
      root: null,
      threshold: 0.1, // Triggers when 10% of the element is visible
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
        }
      });
    }, observerOptions);

    const revealElements = this.el.nativeElement.querySelectorAll('.reveal');
    revealElements.forEach((el: HTMLElement) => observer.observe(el));
  }

  changeCert(dir: number): void {
    this.activeIdx = (this.activeIdx + dir + this.totalSegments) % this.totalSegments;
  }
}