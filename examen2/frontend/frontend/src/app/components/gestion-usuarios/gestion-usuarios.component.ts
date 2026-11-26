import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import { Usuario } from '../../models/usuario.model';
import { UsuarioService } from '../../services/usuario.service';
import { AuthService } from '../../services/auth.service';

import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { DropdownModule } from 'primeng/dropdown';
import { MessageModule } from 'primeng/message';

import {
  ConfirmationService,
  MessageService
} from 'primeng/api';

@Component({
  selector: 'app-gestion-usuarios',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TableModule,
    ButtonModule,
    CardModule,
    TagModule,
    TooltipModule,
    ConfirmDialogModule,
    ProgressSpinnerModule,
    DialogModule,
    InputTextModule,
    PasswordModule,
    DropdownModule,
    MessageModule
  ],
  templateUrl: './gestion-usuarios.component.html',
  styleUrl: './gestion-usuarios.component.css'
})
export class GestionUsuariosComponent implements OnInit {

  usuarios: Usuario[] = [];

  cargando = false;

  guardando = false;

  usuarioSesion: any = null;

  mostrarDialogo = false;

  modoEdicion = false;

  usuarioEditandoId: number | null = null;

  errorFormulario = '';

  formulario: FormGroup;

  cargos = [
    { label: 'Doctor', value: 'Doctor' },
    { label: 'Especialista', value: 'Especialista' },
    { label: 'Administrativo', value: 'Administrativo' }
  ];

  constructor(
    private usuarioService: UsuarioService,
    private authService: AuthService,
    private confirmationService: ConfirmationService,
    private messageService: MessageService,
    private router: Router,
    private fb: FormBuilder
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
      contrasena: ['']
    });
  }

  ngOnInit(): void {

    this.usuarioSesion =
      this.authService.obtenerSesion();

    this.cargarUsuarios();
  }

  get f() {
    return this.formulario.controls;
  }

  cargarUsuarios(): void {

    this.cargando = true;

    this.usuarioService
      .listar()
      .subscribe({
        next: (response) => {
          this.usuarios = response;
          this.cargando = false;
        },

        error: (error) => {

          this.cargando = false;

          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail:
              error?.error?.detail ||
              'No fue posible cargar los usuarios'
          });
        }
      });
  }

  cerrarSesion(): void {

    this.authService.cerrarSesion();

    this.router.navigate(['/login']);
  }

  abrirNuevoUsuario(): void {

    this.modoEdicion = false;
    this.usuarioEditandoId = null;
    this.errorFormulario = '';

    this.formulario.reset();

    this.formulario
      .get('contrasena')
      ?.setValidators([
        Validators.required,
        Validators.minLength(6)
      ]);

    this.formulario
      .get('contrasena')
      ?.updateValueAndValidity();

    this.mostrarDialogo = true;
  }

  abrirEditar(usuario: Usuario): void {

    this.modoEdicion = true;
    this.usuarioEditandoId = usuario.id;
    this.errorFormulario = '';

    this.formulario.reset();

    this.formulario.patchValue({
      identificacion: usuario.identificacion,
      nombre: usuario.nombre,
      apellido: usuario.apellido,
      email: usuario.email,
      cargo: usuario.cargo,
      telefono: usuario.telefono,
      nombre_usuario: usuario.nombre_usuario,
      contrasena: ''
    });

    this.formulario
      .get('contrasena')
      ?.setValidators([
        Validators.minLength(6)
      ]);

    this.formulario
      .get('contrasena')
      ?.updateValueAndValidity();

    this.mostrarDialogo = true;
  }

  cerrarDialogo(): void {

    this.mostrarDialogo = false;
    this.errorFormulario = '';
    this.usuarioEditandoId = null;

    this.formulario.reset();
  }

  guardar(): void {

    this.errorFormulario = '';

    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    this.guardando = true;

    if (!this.modoEdicion) {

      this.usuarioService
        .crear(this.formulario.value)
        .subscribe({
          next: (response) => {

            this.guardando = false;

            this.messageService.add({
              severity: 'success',
              summary: 'Correcto',
              detail:
                response?.mensaje ||
                'Usuario registrado correctamente'
            });

            this.cerrarDialogo();
            this.cargarUsuarios();
          },

          error: (error) => {

            this.guardando = false;

            this.errorFormulario =
              error?.error?.detail ||
              'No fue posible registrar el usuario';
          }
        });

      return;
    }

    this.usuarioService
      .actualizar(
        this.usuarioEditandoId!,
        this.formulario.value
      )
      .subscribe({
        next: (response) => {

          this.guardando = false;

          this.messageService.add({
            severity: 'success',
            summary: 'Correcto',
            detail:
              response?.mensaje ||
              'Usuario actualizado correctamente'
          });

          this.cerrarDialogo();
          this.cargarUsuarios();
        },

        error: (error) => {

          this.guardando = false;

          this.errorFormulario =
            error?.error?.detail ||
            'No fue posible actualizar el usuario';
        }
      });
  }

  confirmarEliminar(usuario: Usuario): void {

    this.confirmationService.confirm({

      header: 'Confirmar eliminación',

      message:
        `¿Desea eliminar el usuario ${usuario.nombre} ${usuario.apellido}?`,

      icon: 'pi pi-exclamation-triangle',

      acceptLabel: 'Eliminar',

      rejectLabel: 'Cancelar',

      accept: () => {
        this.eliminarUsuario(usuario.id);
      }
    });
  }

  eliminarUsuario(id: number): void {

    this.usuarioService
      .eliminar(id)
      .subscribe({
        next: (response) => {

          this.messageService.add({
            severity: 'success',
            summary: 'Correcto',
            detail:
              response?.mensaje ||
              'Usuario eliminado correctamente'
          });

          this.cargarUsuarios();
        },

        error: (error) => {

          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail:
              error?.error?.detail ||
              'No fue posible eliminar el usuario'
          });
        }
      });
  }

  cambiarEstado(usuario: Usuario): void {

    this.usuarioService
      .cambiarEstado(usuario.id)
      .subscribe({
        next: (response) => {

          this.messageService.add({
            severity: 'success',
            summary: 'Correcto',
            detail:
              response?.mensaje ||
              'Estado actualizado correctamente'
          });

          this.cargarUsuarios();
        },

        error: (error) => {

          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail:
              error?.error?.detail ||
              'No fue posible actualizar el estado'
          });
        }
      });
  }

  soloNumeros(event: KeyboardEvent): void {

    const permitidas = [
      'Backspace',
      'Delete',
      'ArrowLeft',
      'ArrowRight',
      'Tab'
    ];

    if (permitidas.includes(event.key)) {
      return;
    }

    if (!/^\d$/.test(event.key)) {
      event.preventDefault();
    }
  }

  obtenerSeveridad(
    estado: string
  ): 'success' | 'danger' {

    return estado === 'Activado'
      ? 'success'
      : 'danger';
  }
}