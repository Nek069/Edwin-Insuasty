export interface Usuario {
  id: number;
  identificacion: string;
  nombre: string;
  apellido: string;
  email: string;
  cargo: 'Doctor' | 'Especialista' | 'Administrativo';
  telefono: string;
  nombre_usuario: string;
  estado: 'Activado' | 'Desactivado';
}

export interface LoginRequest {
  identificacion: string;
  contrasena: string;
}

export interface RegistroRequest {
  identificacion: string;
  nombre: string;
  apellido: string;
  email: string;
  cargo: 'Doctor' | 'Especialista' | 'Administrativo';
  telefono: string;
  nombre_usuario: string;
  contrasena: string;
}