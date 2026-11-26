import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { Router, RouterModule } from '@angular/router';

import { finalize } from 'rxjs';

import { AuthService } from '../../services/auth.service';

import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { MessageModule } from 'primeng/message';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    InputTextModule,
    PasswordModule,
    ButtonModule,
    CardModule,
    MessageModule
  ],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {

  formulario: FormGroup;

  cargando = false;

  errorServidor = '';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private messageService: MessageService
  ) {
    this.formulario = this.fb.group({
      identificacion: [
        '',
        [
          Validators.required,
          Validators.pattern('^[0-9]+$')
        ]
      ],
      contrasena: [
        '',
        [
          Validators.required
        ]
      ]
    });
  }

  get identificacion() {
    return this.formulario.get('identificacion');
  }

  get contrasena() {
    return this.formulario.get('contrasena');
  }

  soloNumeros(event: KeyboardEvent): void {

    const permitidos = [
      'Backspace',
      'Delete',
      'ArrowLeft',
      'ArrowRight',
      'Tab'
    ];

    if (
      permitidos.includes(event.key)
    ) {
      return;
    }

    if (!/^\d$/.test(event.key)) {
      event.preventDefault();
    }
  }

  iniciarSesion(): void {

    this.errorServidor = '';

    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    this.cargando = true;

    this.authService
      .login(this.formulario.value)
      .pipe(
        finalize(() => {
          this.cargando = false;
        })
      )
      .subscribe({
        next: (response) => {

          this.messageService.add({
            severity: 'success',
            summary: 'Correcto',
            detail:
              response?.mensaje ||
              'Inicio de sesión exitoso'
          });

          this.router.navigate(['/gestion']);
        },

        error: (error) => {

          if (
            error?.error?.detail &&
            typeof error.error.detail === 'string'
          ) {
            this.errorServidor = error.error.detail;
          } else {
            this.errorServidor =
              'No fue posible iniciar sesión. Verifique la conexión con el servidor.';
          }
        }
      });
  }
}