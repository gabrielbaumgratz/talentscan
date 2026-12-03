// Autenticacao por JWT (token assinado enviado no header Authorization: Bearer <token>).
const jwt = require("jsonwebtoken");

const EXPIRES_IN = "7d";

// A chave de assinatura vem do .env. Sem ela nada funciona, entao falha alto.
function getSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("Defina JWT_SECRET no arquivo .env");
  return secret;
}

// Gera o token de login. Guarda so o id do usuario (sub) e expira em 7 dias.
function signToken(userId) {
  return jwt.sign({ sub: String(userId) }, getSecret(), { algorithm: "HS256", expiresIn: EXPIRES_IN });
}

// Exige "Authorization: Bearer <token>" e preenche req.userId
function requireAuth(req, res, next) {
  const [scheme, token] = (req.headers.authorization || "").split(" ");

  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ erro: "Faça login para continuar." });
  }

  try {
    req.userId = jwt.verify(token, getSecret(), { algorithms: ["HS256"] }).sub;
    next();
  } catch {
    res.status(401).json({ erro: "Sessão expirada. Entre novamente." });
  }
}

// Rotas com :param de usuario so podem ser acessadas pelo proprio dono
const onlyOwner = (param = "userId") => (req, res, next) => {
  if (req.params[param] !== req.userId) {
    return res.status(403).json({ erro: "Você não tem acesso a esses dados." });
  }
  next();
};

module.exports = { signToken, requireAuth, onlyOwner };
