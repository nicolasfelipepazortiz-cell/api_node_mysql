const express = require("express");
const router = express.Router();

const {
  register,
  login,
  listar,
  listarUno,
  borrar,
  actualizar,
} = require("../controllers/userController");

router.post("/", register);
router.post("/login", login);
router.get("/", listar);
router.get("/:id", listarUno);
router.delete("/:id", borrar);
router.put("/:id", actualizar);

module.exports = router;