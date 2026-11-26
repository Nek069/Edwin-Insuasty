from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, field_validator
from dotenv import load_dotenv
import mysql.connector
import bcrypt
import os
import re

load_dotenv()

app = FastAPI()


app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:4200"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def conectar():
    return mysql.connector.connect(
        host=os.getenv("MYSQL_HOST"),
        port=int(os.getenv("MYSQL_PORT")),
        user=os.getenv("MYSQL_USER"),
        password=os.getenv("MYSQL_PASSWORD"),
        database=os.getenv("MYSQL_DATABASE")
    )


class UsuarioRegistro(BaseModel):
    identificacion: str
    nombre: str
    apellido: str
    email: str
    cargo: str
    telefono: str
    nombre_usuario: str
    contrasena: str

    @field_validator("identificacion")
    @classmethod
    def validar_identificacion(cls, v):
        if not v.isdigit():
            raise ValueError("La identificación solo puede contener dígitos")
        return v

    @field_validator("telefono")
    @classmethod
    def validar_telefono(cls, v):
        if not v.isdigit():
            raise ValueError("El teléfono solo puede contener dígitos")
        return v

    @field_validator("nombre")
    @classmethod
    def validar_nombre(cls, v):
        if not v.strip():
            raise ValueError("El nombre es obligatorio")
        return v.strip()

    @field_validator("apellido")
    @classmethod
    def validar_apellido(cls, v):
        if not v.strip():
            raise ValueError("El apellido es obligatorio")
        return v.strip()

    @field_validator("nombre_usuario")
    @classmethod
    def validar_nombre_usuario(cls, v):
        if not v.strip():
            raise ValueError("El nombre de usuario es obligatorio")
        return v.strip()

    @field_validator("email")
    @classmethod
    def validar_email(cls, v):
        patron = r"^[^@\s]+@[^@\s]+\.[^@\s]+$"

        if not re.match(patron, v):
            raise ValueError("El correo electrónico no es válido")

        return v

    @field_validator("cargo")
    @classmethod
    def validar_cargo(cls, v):
        cargos_validos = ["Doctor", "Especialista", "Administrativo"]

        if v not in cargos_validos:
            raise ValueError(
                "El cargo debe ser Doctor, Especialista o Administrativo"
            )

        return v

    @field_validator("contrasena")
    @classmethod
    def validar_contrasena(cls, v):
        if len(v) < 6:
            raise ValueError(
                "La contraseña debe tener mínimo 6 caracteres"
            )

        return v


class UsuarioActualizar(BaseModel):
    identificacion: str
    nombre: str
    apellido: str
    email: str
    cargo: str
    telefono: str
    nombre_usuario: str
    contrasena: str | None = None

    @field_validator("identificacion")
    @classmethod
    def validar_identificacion(cls, v):
        if not v.isdigit():
            raise ValueError("La identificación solo puede contener dígitos")
        return v

    @field_validator("telefono")
    @classmethod
    def validar_telefono(cls, v):
        if not v.isdigit():
            raise ValueError("El teléfono solo puede contener dígitos")
        return v

    @field_validator("nombre")
    @classmethod
    def validar_nombre(cls, v):
        if not v.strip():
            raise ValueError("El nombre es obligatorio")
        return v.strip()

    @field_validator("apellido")
    @classmethod
    def validar_apellido(cls, v):
        if not v.strip():
            raise ValueError("El apellido es obligatorio")
        return v.strip()

    @field_validator("nombre_usuario")
    @classmethod
    def validar_nombre_usuario(cls, v):
        if not v.strip():
            raise ValueError("El nombre de usuario es obligatorio")
        return v.strip()

    @field_validator("email")
    @classmethod
    def validar_email(cls, v):
        patron = r"^[^@\s]+@[^@\s]+\.[^@\s]+$"

        if not re.match(patron, v):
            raise ValueError("El correo electrónico no es válido")

        return v

    @field_validator("cargo")
    @classmethod
    def validar_cargo(cls, v):
        cargos_validos = ["Doctor", "Especialista", "Administrativo"]

        if v not in cargos_validos:
            raise ValueError(
                "El cargo debe ser Doctor, Especialista o Administrativo"
            )

        return v

    @field_validator("contrasena")
    @classmethod
    def validar_contrasena(cls, v):
        if v is not None and v != "" and len(v) < 6:
            raise ValueError(
                "La contraseña debe tener mínimo 6 caracteres"
            )

        return v


class LoginRequest(BaseModel):
    identificacion: str
    contrasena: str

    @field_validator("identificacion")
    @classmethod
    def validar_identificacion(cls, v):
        if not v.isdigit():
            raise ValueError("La identificación solo puede contener dígitos")
        return v

    @field_validator("contrasena")
    @classmethod
    def validar_contrasena(cls, v):
        if not v.strip():
            raise ValueError("La contraseña es obligatoria")
        return v


@app.get("/")
def inicio():
    return {"mensaje": "API Hospital funcionando correctamente"}


@app.post("/registro")
def registrar_usuario(usuario: UsuarioRegistro):

    conexion = conectar()
    cursor = conexion.cursor(dictionary=True)

    try:

        cursor.execute(
            "SELECT id FROM usuarios WHERE identificacion = %s",
            (usuario.identificacion,)
        )

        if cursor.fetchone():
            raise HTTPException(
                status_code=400,
                detail="La identificación ya está registrada"
            )

        cursor.execute(
            "SELECT id FROM usuarios WHERE email = %s",
            (usuario.email,)
        )

        if cursor.fetchone():
            raise HTTPException(
                status_code=400,
                detail="El correo electrónico ya está registrado"
            )

        cursor.execute(
            "SELECT id FROM usuarios WHERE nombre_usuario = %s",
            (usuario.nombre_usuario,)
        )

        if cursor.fetchone():
            raise HTTPException(
                status_code=400,
                detail="El nombre de usuario ya está registrado"
            )

        password_hash = bcrypt.hashpw(
            usuario.contrasena.encode("utf-8"),
            bcrypt.gensalt()
        ).decode("utf-8")

        sql = """
        INSERT INTO usuarios
        (
            identificacion,
            nombre,
            apellido,
            email,
            cargo,
            telefono,
            nombre_usuario,
            contrasena,
            estado
        )
        VALUES
        (
            %s, %s, %s, %s, %s, %s, %s, %s, 'Activado'
        )
        """

        valores = (
            usuario.identificacion,
            usuario.nombre,
            usuario.apellido,
            usuario.email,
            usuario.cargo,
            usuario.telefono,
            usuario.nombre_usuario,
            password_hash
        )

        cursor.execute(sql, valores)
        conexion.commit()

        return {
            "mensaje": "Usuario registrado exitosamente"
        }

    finally:
        cursor.close()
        conexion.close()


@app.post("/login")
def iniciar_sesion(datos: LoginRequest):

    conexion = conectar()
    cursor = conexion.cursor(dictionary=True)

    try:

        cursor.execute(
            """
            SELECT
                id,
                identificacion,
                nombre,
                apellido,
                email,
                cargo,
                telefono,
                nombre_usuario,
                contrasena,
                estado
            FROM usuarios
            WHERE identificacion = %s
            """,
            (datos.identificacion,)
        )

        usuario = cursor.fetchone()

        if not usuario:
            raise HTTPException(
                status_code=401,
                detail="Usuario o contraseña inválidos"
            )

        password_valida = bcrypt.checkpw(
            datos.contrasena.encode("utf-8"),
            usuario["contrasena"].encode("utf-8")
        )

        if not password_valida:
            raise HTTPException(
                status_code=401,
                detail="Usuario o contraseña inválidos"
            )

        if usuario["estado"] == "Desactivado":
            raise HTTPException(
                status_code=403,
                detail="Este usuario está desactivado, contacte al administrador"
            )

        usuario.pop("contrasena", None)

        return {
            "mensaje": "Inicio de sesión exitoso",
            "usuario": usuario
        }

    finally:
        cursor.close()
        conexion.close()


@app.get("/usuarios")
def listar_usuarios():

    conexion = conectar()
    cursor = conexion.cursor(dictionary=True)

    try:

        cursor.execute("""
            SELECT
                id,
                identificacion,
                nombre,
                apellido,
                email,
                cargo,
                telefono,
                nombre_usuario,
                estado
            FROM usuarios
            ORDER BY id ASC
        """)

        return cursor.fetchall()

    finally:
        cursor.close()
        conexion.close()


@app.get("/usuarios/{id}")
def obtener_usuario(id: int):

    conexion = conectar()
    cursor = conexion.cursor(dictionary=True)

    try:

        cursor.execute("""
            SELECT
                id,
                identificacion,
                nombre,
                apellido,
                email,
                cargo,
                telefono,
                nombre_usuario,
                estado
            FROM usuarios
            WHERE id = %s
        """, (id,))

        usuario = cursor.fetchone()

        if not usuario:
            raise HTTPException(
                status_code=404,
                detail="Usuario no encontrado"
            )

        return usuario

    finally:
        cursor.close()
        conexion.close()


@app.put("/usuarios/{id}")
def actualizar_usuario(id: int, datos: UsuarioActualizar):

    conexion = conectar()
    cursor = conexion.cursor(dictionary=True)

    try:

        cursor.execute(
            "SELECT * FROM usuarios WHERE id = %s",
            (id,)
        )

        usuario_actual = cursor.fetchone()

        if not usuario_actual:
            raise HTTPException(
                status_code=404,
                detail="Usuario no encontrado"
            )

        cursor.execute(
            """
            SELECT id
            FROM usuarios
            WHERE identificacion = %s
            AND id <> %s
            """,
            (datos.identificacion, id)
        )

        if cursor.fetchone():
            raise HTTPException(
                status_code=400,
                detail="La identificación ya está registrada"
            )

        cursor.execute(
            """
            SELECT id
            FROM usuarios
            WHERE email = %s
            AND id <> %s
            """,
            (datos.email, id)
        )

        if cursor.fetchone():
            raise HTTPException(
                status_code=400,
                detail="El correo electrónico ya está registrado"
            )

        cursor.execute(
            """
            SELECT id
            FROM usuarios
            WHERE nombre_usuario = %s
            AND id <> %s
            """,
            (datos.nombre_usuario, id)
        )

        if cursor.fetchone():
            raise HTTPException(
                status_code=400,
                detail="El nombre de usuario ya está registrado"
            )

        if datos.contrasena and datos.contrasena.strip():

            password_hash = bcrypt.hashpw(
                datos.contrasena.encode("utf-8"),
                bcrypt.gensalt()
            ).decode("utf-8")

        else:

            password_hash = usuario_actual["contrasena"]

        cursor.execute(
            """
            UPDATE usuarios
            SET
                identificacion = %s,
                nombre = %s,
                apellido = %s,
                email = %s,
                cargo = %s,
                telefono = %s,
                nombre_usuario = %s,
                contrasena = %s
            WHERE id = %s
            """,
            (
                datos.identificacion,
                datos.nombre,
                datos.apellido,
                datos.email,
                datos.cargo,
                datos.telefono,
                datos.nombre_usuario,
                password_hash,
                id
            )
        )

        conexion.commit()

        return {
            "mensaje": "Usuario actualizado exitosamente"
        }

    finally:
        cursor.close()
        conexion.close()


@app.delete("/usuarios/{id}")
def eliminar_usuario(id: int):

    conexion = conectar()
    cursor = conexion.cursor(dictionary=True)

    try:

        cursor.execute(
            "SELECT id FROM usuarios WHERE id = %s",
            (id,)
        )

        if not cursor.fetchone():
            raise HTTPException(
                status_code=404,
                detail="Usuario no encontrado"
            )

        cursor.execute(
            "DELETE FROM usuarios WHERE id = %s",
            (id,)
        )

        conexion.commit()

        return {
            "mensaje": "Usuario eliminado exitosamente"
        }

    finally:
        cursor.close()
        conexion.close()


@app.patch("/usuarios/{id}/estado")
def cambiar_estado_usuario(id: int):

    conexion = conectar()
    cursor = conexion.cursor(dictionary=True)

    try:

        cursor.execute(
            """
            SELECT id, estado
            FROM usuarios
            WHERE id = %s
            """,
            (id,)
        )

        usuario = cursor.fetchone()

        if not usuario:
            raise HTTPException(
                status_code=404,
                detail="Usuario no encontrado"
            )

        nuevo_estado = (
            "Desactivado"
            if usuario["estado"] == "Activado"
            else "Activado"
        )

        cursor.execute(
            """
            UPDATE usuarios
            SET estado = %s
            WHERE id = %s
            """,
            (nuevo_estado, id)
        )

        conexion.commit()

        return {
            "mensaje": "Estado actualizado correctamente",
            "estado": nuevo_estado
        }

    finally:
        cursor.close()
        conexion.close()