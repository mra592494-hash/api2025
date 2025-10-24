import { conmysql } from "../db.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs"; // usa bcryptjs para compatibilidad total en Windows
import { JWT_SECRET, JWT_EXPIRES } from "../config.js";

const SALT_ROUNDS = 10;

export const login = async (req, res) => {
  try {
    let { usr_usuario, usr_clave } = req.body;
    if (!usr_usuario || !usr_clave)
      return res.status(400).json({ message: "Usuario y clave son requeridos" });

    usr_usuario = usr_usuario.trim();
    usr_clave = usr_clave.trim();

    // Buscar el usuario (sin comparar aún la contraseña)
    const [rows] = await conmysql.query(
      `SELECT usr_id, usr_usuario, usr_clave, usr_nombre, usr_correo 
       FROM usuarios 
       WHERE usr_usuario = ? AND usr_activo = 1`,
      [usr_usuario]
    );

    if (rows.length === 0)
      return res.status(401).json({ message: "Usuario o contraseña incorrecta" });

    const usuario = rows[0];
    const stored = usuario.usr_clave || "";

    //  Verificar si la clave almacenada ya está en formato bcrypt
    if (stored.startsWith("$2a$") || stored.startsWith("$2b$") || stored.startsWith("$2y$")) {
      const ok = await bcrypt.compare(usr_clave, stored);
      if (!ok)
        return res.status(401).json({ message: "Usuario o contraseña incorrecta" });
    } else {
      //  Si la clave no es bcrypt, verificar con MD5 en MySQL
      const [match] = await conmysql.query(
        `SELECT usr_id 
         FROM usuarios 
         WHERE usr_id = ? AND usr_clave = MD5(?)`,
        [usuario.usr_id, usr_clave]
      );

      if (match.length === 0)
        return res.status(401).json({ message: "Usuario o contraseña incorrecta" });

      // Login exitoso con MD5 → migrar a bcrypt automáticamente
      const newHash = await bcrypt.hash(usr_clave, SALT_ROUNDS);
      await conmysql.query(`UPDATE usuarios SET usr_clave = ? WHERE usr_id = ?`, [
        newHash,
        usuario.usr_id,
      ]);
      console.log(` Usuario ${usuario.usr_usuario} migrado de MD5 → bcrypt`);
    }

    // Generar token JWT
    const token = jwt.sign(
      {
        id: usuario.usr_id,
        usuario: usuario.usr_usuario,
        nombre: usuario.usr_nombre,
      },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES }
    );

    return res.json({
      message: "Inicio de sesión exitoso",
      token,
      usuario: {
        id: usuario.usr_id,
        nombre: usuario.usr_nombre,
        correo: usuario.usr_correo,
      },
    });
  } catch (error) {
    console.error(" Error en login:", error);
    return res.status(500).json({ message: "Error en el servidor" });
  }
};

