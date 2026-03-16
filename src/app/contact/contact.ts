import { Component, AfterViewInit, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import emailjs from '@emailjs/browser';

@Component({
  selector: 'app-contact',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './contact.html',
  styleUrl: './contact.css',
})
export class Contact implements AfterViewInit {
  contactForm: FormGroup;
  isAltForm = false;
  isSubmitting = false;
  submitStatus: 'idle' | 'success' | 'error' = 'idle';

  constructor(private fb: FormBuilder, private el: ElementRef) {
    this.contactForm = this.fb.group({
      user_name: ['', Validators.required],
      user_email: ['', [Validators.required, Validators.email]],
      message: ['', Validators.required]
    });
  }

  ngAfterViewInit(): void {
    const observerOptions = {
      root: null,
      threshold: 0.1,
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
        }
      });
    }, observerOptions);

    // Watch the header and the main contact card
    const revealElements = this.el.nativeElement.querySelectorAll('.section-header-container, .contact-section .card');
    revealElements.forEach((el: HTMLElement) => {
      el.classList.add('reveal');
      observer.observe(el);
    });
  }

  toggleForm(status: boolean): void {
    this.isAltForm = status;
    this.submitStatus = 'idle';
  }

  closePopup(): void {
    this.submitStatus = 'idle';
  }

  onSubmit(): void {
    if (this.contactForm.valid && !this.isSubmitting) {
      this.isSubmitting = true;

      const serviceId = 'service_eoqbii6';
      const templateId = 'template_a32armm';
      const publicKey = 'toQI3IN5k8Qmd2rr3';

      const templateParams = {
        user_name: this.contactForm.value.user_name,
        user_email: this.contactForm.value.user_email,
        message: this.contactForm.value.message,
      };

      emailjs.send(serviceId, templateId, templateParams, publicKey)
        .then(() => {
          this.submitStatus = 'success';
          this.contactForm.reset();
          this.isSubmitting = false;
        })
        .catch((error) => {
          console.error('EmailJS Error:', error);
          this.submitStatus = 'error';
          this.isSubmitting = false;
        });
    }
  }
}