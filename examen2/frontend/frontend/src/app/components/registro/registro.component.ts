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
import { DropdownModule } from 'primeng/dropdown';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-registro',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    InputTextModule,
    PasswordModule,
    ButtonModule,
    CardModule,
    MessageModule,
    DropdownModule
  ],
  templateUrl: './registro.component.html',
  styleUrl: './registro.component.css'
})
export class RegistroComponent {

  formulario: FormGroup;

  cargando = false;

  errorServidor = '';

  cargos = [
    {
      label: 'Doctor',
      value: 'Doctor'
    },
    {
      label: 'Especialista',
      value: 'Especialista'
    },
    {
      label: 'Administrativo',
      value: 'Administrativo'
    }
  ];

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

      nombre: [
        '',
        [
          Validators.required
        ]
      ],

      apellido: [
        '',
        [
          Validators.required
        ]
      ],

      email: [
        '',
        [
          Validators.required,
          Validators.email
        ]
      ],

      cargo: [
        null,
        [
          Validators.required
        ]
      ],

      telefono: [
        '',
        [
          Validators.required,
          Validators.pattern('^[0-9]+$')
        ]
      ],

      nombre_usuario: [
        '',
        [
          Validators.required
        ]
      ],

      contrasena: [
        '',
        [
          Validators.required,
          Validators.minLength(6)
        ]
      ]
    });
  }

  get f() {
    return this.formulario.controls;
  }

  soloNumeros(event: KeyboardEvent): void {

    const teclasPermitidas = [
      'Backspace',
      'Delete',
      'ArrowLeft',
      'ArrowRight',
      'Tab'
    ];

    if (
      teclasPermitidas.includes(event.key)
    ) {
      return;
    }

    if (!/^\d$/.test(event.key)) {
      event.preventDefault();
    }
  }

  registrar(): void {

    this.errorServidor = '';

    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    this.cargando = true;

    this.authService
      .registrar(this.formulario.value)
      .pipe(
        finalize(() => {
          this.cargando = false;
        })
      )
      .subscribe({
        next: (response) => {

          this.messageService.add({
            severity: 'success',
            summary: 'Registro exitoso',
            detail:
              response?.mensaje ||
              'Usuario registrado correctamente'
          });

          this.router.navigate(['/login']);
        },

        error: (error) => {

          if (
            error?.error?.detail &&
            typeof error.error.detail === 'string'
          ) {
            this.errorServidor =
              error.error.detail;
          } else {
            this.errorServidor =
              'No fue posible completar el registro. Verifique la conexión con el servidor.';
          }
        }
      });
  }
}