import { Component, AfterViewInit, ViewChild, ElementRef, Renderer2 } from '@angular/core';
import { RouterLink } from "@angular/router";

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home implements AfterViewInit {
  @ViewChild('star1') star1!: ElementRef;
  @ViewChild('star2') star2!: ElementRef;
  @ViewChild('star3') star3!: ElementRef;

  constructor(private renderer: Renderer2, private el: ElementRef) {}

  ngAfterViewInit() {
    // --- Existing Star Logic ---
    this.randomizeAndAnimate(this.star1.nativeElement);
    setTimeout(() => this.randomizeAndAnimate(this.star2.nativeElement), 1500);
    setTimeout(() => this.randomizeAndAnimate(this.star3.nativeElement), 3000);

    [this.star1, this.star2, this.star3].forEach(star => {
      this.renderer.listen(star.nativeElement, 'animationend', () => {
        this.randomizeAndAnimate(star.nativeElement);
      });
    });

    // --- Existing Reveal-on-Scroll Logic ---
    this.initScrollReveal();

    // --- NEW: Shooting Stars ---
    this.initBodyShootingStars();
  }

  private initScrollReveal() {
    const observerOptions = { threshold: 0.15 };
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          this.renderer.addClass(entry.target, 'reveal-visible');
          observer.unobserve(entry.target);
        }
      });
    }, observerOptions);

    const revealElements = this.el.nativeElement.querySelectorAll('.reveal');
    revealElements.forEach((el: HTMLElement) => observer.observe(el));
  }

  private initBodyShootingStars(): void {
    const wrapper = document.getElementById('body-canvas-wrapper') as HTMLElement;
    const canvas  = document.getElementById('bodyShootingStars') as HTMLCanvasElement;
    if (!wrapper || !canvas) return;

    const ctx = canvas.getContext('2d')!;

    const resize = () => {
      const mainContent    = document.getElementById('main-content');
      const projectSection = document.querySelector('.project-section') as HTMLElement;
      if (!mainContent || !projectSection) return;
      const totalHeight = mainContent.offsetHeight + projectSection.offsetHeight;
      wrapper.style.height = totalHeight + 'px';
      canvas.width  = window.innerWidth;
      canvas.height = totalHeight;
    };

    resize();
    window.addEventListener('resize', resize);

    interface Shoot {
      x: number; y: number; len: number; speed: number;
      angle: number; life: number; decay: number; width: number;
    }

    const shoots: Shoot[] = [];

    const spawn = () => {
      shoots.push({
        x:     Math.random() * canvas.width,
        y:     Math.random() * canvas.height * 0.6,
        len:   100 + Math.random() * 140,
        speed: 12  + Math.random() * 8,
        angle: Math.PI / 5 + (Math.random() - 0.5) * 0.25,
        life:  1,
        decay: 0.022 + Math.random() * 0.015,
        width: 0.6 + Math.random() * 0.8,
      });
    };

    setTimeout(spawn, 600);
    const scheduleNext = () => {
      const gap = 2500 + Math.random() * 3000;
      setTimeout(() => { spawn(); scheduleNext(); }, gap);
    };
    scheduleNext();

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let i = shoots.length - 1; i >= 0; i--) {
        const s = shoots[i];
        const tx = Math.cos(s.angle) * s.len * s.life;
        const ty = Math.sin(s.angle) * s.len * s.life;

        const grad = ctx.createLinearGradient(s.x, s.y, s.x - tx, s.y - ty);
        grad.addColorStop(0,   `rgba(255,255,255,${s.life * 0.85})`);
        grad.addColorStop(0.4, `rgba(220,230,255,${s.life * 0.3})`);
        grad.addColorStop(1,   'rgba(220,230,255,0)');

        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x - tx, s.y - ty);
        ctx.strokeStyle = grad;
        ctx.lineWidth   = s.width * s.life;
        ctx.lineCap     = 'round';
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(s.x, s.y, 1 * s.life, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${s.life})`;
        ctx.fill();

        s.x    += Math.cos(s.angle) * s.speed;
        s.y    += Math.sin(s.angle) * s.speed;
        s.life -= s.decay;

        if (s.life <= 0) shoots.splice(i, 1);
      }

      requestAnimationFrame(draw);
    };

    draw();
  }

  randomizeAndAnimate(starElement: HTMLElement) {
    this.renderer.removeClass(starElement, 'star-active');
    const randomX = Math.floor(Math.random() * 80) + 10;
    const randomY = Math.floor(Math.random() * 70) + 10;
    this.renderer.setStyle(starElement, 'left', `${randomX}%`);
    this.renderer.setStyle(starElement, 'top', `${randomY}%`);
    void starElement.offsetWidth;
    this.renderer.addClass(starElement, 'star-active');
  }

  onMouseMove(e: MouseEvent) {
    const bg = e.currentTarget as HTMLElement;
    const rect = bg.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    bg.style.setProperty('--mouse-x', `${(x / rect.width) * 100}%`);
    bg.style.setProperty('--mouse-y', `${(y / rect.height) * 100}%`);
  }
}