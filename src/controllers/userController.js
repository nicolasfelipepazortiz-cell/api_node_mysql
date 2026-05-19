const pool = require("../config/database");
const bcrypt = require("bcrypt");
const apiResponse = require("../utils/response");

// REGISTRAR USUARIO
const register = async (req, res) => {
  try {
    const { nombre, correo, password } = req.body;

    if (!nombre || !correo || !password) {
      return res.status(400).json(
        apiResponse(false, "Todos los campos son requeridos", null, "MISSING_FIELDS")
      );
    }

    const [usuarioExiste] = await pool.query(
      "SELECT * FROM usuarios WHERE correo = ?", [correo]
    );

    if (usuarioExiste.length > 0) {
      return res.status(400).json(
        apiResponse(false, "Correo ya registrado", null, "DUPLICATE_EMAIL")
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const [resultado] = await pool.query(
      "INSERT INTO usuarios (nombre, correo, password) VALUES (?, ?, ?)",
      [nombre, correo, passwordHash]
    );

    return res.status(201).json(
      apiResponse(true, "Usuario registrado correctamente", {
        id: resultado.insertId, nombre, correo,
      })
    );
  } catch (error) {
    return res.status(500).json(
      apiResponse(false, "Error en el servidor", null, error.message)
    );
  }
};

// LOGIN
const login = async (req, res) => {
  try {
    const { correo, password } = req.body;

    const [usuarios] = await pool.query(
      "SELECT * FROM usuarios WHERE correo = ?", [correo]
    );

    if (usuarios.length === 0) {
      return res.status(404).json(
        apiResponse(false, "Usuario no encontrado", null, "USER_NOT_FOUND")
      );
    }

    const usuario = usuarios[0];
    const passwordCorrecto = await bcrypt.compare(password, usuario.password);

    if (!passwordCorrecto) {
      return res.status(401).json(
        apiResponse(false, "Contraseña incorrecta", null, "INVALID_PASSWORD")
      );
    }

    return res.json(
      apiResponse(true, "Login exitoso", {
        id: usuario.id, nombre: usuario.nombre, correo: usuario.correo,
      })
    );
  } catch (error) {
    return res.status(500).json(
      apiResponse(false, "Error en el servidor", null, error.message)
    );
  }
};

// LISTAR TODOS
const listar = async (req, res) => {
  try {
    const [usuarios] = await pool.query(
      "SELECT id, nombre, correo, created_at FROM usuarios"
    );
    return res.json(apiResponse(true, "Lista de usuarios", usuarios));
  } catch (error) {
    return res.status(500).json(
      apiResponse(false, "Error en el servidor", null, error.message)
    );
  }
};

// LISTAR UNO
const listarUno = async (req, res) => {
  try {
    const { id } = req.params;
    const [usuarios] = await pool.query(
      "SELECT id, nombre, correo, created_at FROM usuarios WHERE id = ?", [id]
    );

    if (usuarios.length === 0) {
      return res.status(404).json(
        apiResponse(false, "Usuario no encontrado", null, "USER_NOT_FOUND")
      );
    }

    return res.json(apiResponse(true, "Usuario encontrado", usuarios[0]));
  } catch (error) {
    return res.status(500).json(
      apiResponse(false, "Error en el servidor", null, error.message)
    );
  }
};

// BORRAR
const borrar = async (req, res) => {
  try {
    const { id } = req.params;

    const [usuarioExiste] = await pool.query(
      "SELECT id FROM usuarios WHERE id = ?", [id]
    );

    if (usuarioExiste.length === 0) {
      return res.status(404).json(
        apiResponse(false, "Usuario no encontrado", null, "USER_NOT_FOUND")
      );
    }

    await pool.query("DELETE FROM usuarios WHERE id = ?", [id]);
    return res.json(apiResponse(true, "Usuario eliminado correctamente"));
  } catch (error) {
    return res.status(500).json(
      apiResponse(false, "Error en el servidor", null, error.message)
    );
  }
};

// ACTUALIZAR
const actualizar = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, correo, password } = req.body;

    const [usuarioExiste] = await pool.query(
      "SELECT * FROM usuarios WHERE id = ?", [id]
    );

    if (usuarioExiste.length === 0) {
      return res.status(404).json(
        apiResponse(false, "Usuario no encontrado", null, "USER_NOT_FOUND")
      );
    }

    let passwordHash = usuarioExiste[0].password;
    if (password) {
      passwordHash = await bcrypt.hash(password, 10);
    }

    const nuevoNombre = nombre || usuarioExiste[0].nombre;
    const nuevoCorreo = correo || usuarioExiste[0].correo;

    await pool.query(
      "UPDATE usuarios SET nombre = ?, correo = ?, password = ? WHERE id = ?",
      [nuevoNombre, nuevoCorreo, passwordHash, id]
    );

    return res.json(
      apiResponse(true, "Usuario actualizado correctamente", {
        id: parseInt(id), nombre: nuevoNombre, correo: nuevoCorreo,
      })
    );
  } catch (error) {
    return res.status(500).json(
      apiResponse(false, "Error en el servidor", null, error.message)
    );
  }
};

module.exports = { register, login, listar, listarUno, borrar, actualizar };