import { Component, AfterViewInit, OnDestroy, NgZone, ElementRef, ViewChild, HostListener } from '@angular/core';
import { Router, NavigationEnd, RouterLink, RouterLinkActive } from "@angular/router";
import { CommonModule } from '@angular/common'; // Required for *ngIf and class bindings
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, CommonModule],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Header implements AfterViewInit, OnDestroy {
  isScrolled = false;
  isMenuOpen = false; // State for the Hamburger Menu

  @ViewChild('navContainer') navContainer!: ElementRef;

  sliderWidth = 0;
  sliderLeft = 0;
  isShining = false;
  private observer: MutationObserver | null = null;

  constructor(private router: Router, private zone: NgZone) {
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe(() => {
      this.syncPill();
    });
  }

  @HostListener('window:scroll', [])
  onWindowScroll() {
    this.isScrolled = window.scrollY > 20;
  }

  @HostListener('window:resize')
  onResize() {
    // If window is resized to desktop width, close the mobile menu
    if (window.innerWidth > 768 && this.isMenuOpen) {
      this.closeMenu();
    }
    this.resetSlider();
  }

  ngAfterViewInit() {
    this.syncPill();

    this.observer = new MutationObserver(() => {
      this.zone.run(() => this.resetSlider());
    });

    if (this.navContainer) {
      this.observer.observe(this.navContainer.nativeElement, {
        attributes: true,
        subtree: true,
        attributeFilter: ['class']
      });
    }
  }

  ngOnDestroy() {
    if (this.observer) this.observer.disconnect();
    // Ensure scroll is re-enabled if component is destroyed while menu is open
    document.body.style.overflow = 'auto';
  }

  /* --- HAMBURGER MENU LOGIC --- */

  toggleMenu() {
    this.isMenuOpen = !this.isMenuOpen;
    // Prevent background scrolling when menu is open
    document.body.style.overflow = this.isMenuOpen ? 'hidden' : 'auto';
  }

  closeMenu() {
    this.isMenuOpen = false;
    document.body.style.overflow = 'auto';
  }

  /* --- SLIDER PILL LOGIC --- */

  updateSlider(element: HTMLElement) {
    if (!element || window.innerWidth <= 768) return; // Don't calculate slider on mobile
    this.sliderWidth = element.offsetWidth;
    this.sliderLeft = element.offsetLeft;
  }

  resetSlider() {
    if (window.innerWidth <= 768) return; // Skip for mobile
    
    const activeElement = this.navContainer.nativeElement.querySelector('a.active') as HTMLElement;
    if (activeElement) {
      this.updateSlider(activeElement);
    }
  }

  private syncPill() {
    setTimeout(() => {
      this.resetSlider();
      this.triggerShine();
    }, 100);
  }

  triggerShine() {
    this.isShining = true;
    setTimeout(() => this.isShining = false, 600);
  }
}