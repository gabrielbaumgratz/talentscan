const User = require("../models/User");
const { signToken } = require("../middleware/auth");
const { hashPassword, verifyPassword, isHashed } = require("../utils/password");

/*
REGISTRAR USUÁRIO POST /api/auth/register
Valida nome, email e senha, grava a senha com hash e ja devolve um token (o usuario entra logado).
*/
// Email basico: algo@dominio.ext (a validacao forte e o link de confirmacao ficam fora do escopo)
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Regras da senha: minimo 6 caracteres e pelo menos 1 numero. Devolve a mensagem de erro ou null.
function validarSenha(senha) {
  if (typeof senha !== "string" || senha.length < 6) {
    return "A senha deve ter no mínimo 6 caracteres";
  }
  if (!/\d/.test(senha)) {
    return "A senha deve conter pelo menos 1 número";
  }
  return null;
}

const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Preencha nome, email e senha"
      });
    }

    if (typeof name !== "string" || !name.trim()) {
      return res.status(400).json({ message: "Nome inválido" });
    }

    if (typeof email !== "string" || !EMAIL_RE.test(email.trim())) {
      return res.status(400).json({ message: "Email inválido" });
    }

    const erroSenha = validarSenha(password);
    if (erroSenha) {
      return res.status(400).json({ message: erroSenha });
    }

    // verifica se já existe usuário com esse email
    const existingUser = await User.findOne({ email: email.trim().toLowerCase() });

    if (existingUser) {
      return res.status(400).json({
        message: "Email já cadastrado"
      });
    }

    // cria novo usuário
    const newUser = await User.create({
      name: name.trim(),
      email,
      password: hashPassword(password)
    });

    res.status(201).json({
      message: "Usuário cadastrado com sucesso",
      user: newUser,
      token: signToken(newUser._id)
    });

  } catch (error) {
    res.status(500).json({
      message: "Erro ao cadastrar usuário"
    });
  }
};

/*

LOGIN DE USUÁRIO  POST /api/auth/login
Resposta igual para email inexistente e senha errada (nao revela quais emails existem).
Contas antigas com senha em texto puro sao convertidas para hash no primeiro login.

*/
const login = async (req, res) => {
  try {

    const { email, password } = req.body;

    if (typeof email !== "string" || typeof password !== "string") {
      return res.status(400).json({ message: "Informe email e senha" });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() });

    // mesma resposta para email inexistente e senha errada (nao revela quais emails existem)
    if (!user || !verifyPassword(password, user.password)) {
      return res.status(401).json({ message: "Email ou senha incorretos" });
    }

    if (!isHashed(user.password)) {
      user.password = hashPassword(password);
      await user.save();
    }

    res.json({
      message: "Login realizado com sucesso",
      user,
      token: signToken(user._id)
    });

  } catch (error) {
    res.status(500).json({
      message: "Erro ao realizar login"
    });
  }
};

// GET perfil do usuario logado
const getProfile = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        message: "Usuário não encontrado"
      });
    }

    res.json({ user });
  } catch (error) {
    res.status(500).json({
      message: "Erro ao buscar perfil"
    });
  }
};

// PUT nome, email e telefone (email nao pode repetir o de outra conta)
const updateProfile = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, phone } = req.body;

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        message: "Usuário não encontrado"
      });
    }

    if (!name || !email) {
      return res.status(400).json({
        message: "Nome e email são obrigatórios"
      });
    }

    if (typeof name !== "string" || typeof email !== "string" || (phone !== undefined && typeof phone !== "string")) {
      return res.status(400).json({ message: "Dados inválidos" });
    }

    if (!EMAIL_RE.test(email.trim())) {
      return res.status(400).json({ message: "Email inválido" });
    }

    const existingUser = await User.findOne({ email: email.trim().toLowerCase(), _id: { $ne: id } });

    if (existingUser) {
      return res.status(400).json({
        message: "Email já cadastrado"
      });
    }

    const updatedUser = await User.findByIdAndUpdate(
      id,
      {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone || ""
      },
      {
        returnDocument: "after",
        runValidators: true
      }
    );

    res.json({
      message: "Perfil atualizado com sucesso",
      user: updatedUser
    });
  } catch (error) {
    res.status(500).json({
      message: "Erro ao atualizar perfil"
    });
  }
};

// PUT troca de senha: exige a senha atual e aplica as mesmas regras do cadastro
const updatePassword = async (req, res) => {
  try {
    const { id } = req.params;
    const { currentPassword, newPassword } = req.body;

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        message: "Usuário não encontrado"
      });
    }

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        message: "Preencha a senha atual e a nova senha"
      });
    }

    if (!verifyPassword(currentPassword, user.password)) {
      return res.status(400).json({
        message: "Senha atual incorreta"
      });
    }

    const erroSenha = validarSenha(newPassword);
    if (erroSenha) {
      return res.status(400).json({ message: erroSenha.replace("A senha", "A nova senha") });
    }

    user.password = hashPassword(newPassword);

    await user.save();

    res.json({
      message: "Senha atualizada com sucesso"
    });
  } catch (error) {
    res.status(500).json({
      message: "Erro ao atualizar senha"
    });
  }
};

module.exports = {
  register,
  login,
  getProfile,
  updateProfile,
  updatePassword
};
