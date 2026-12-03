const mongoose = require("mongoose");

// Conecta no MongoDB. A URI vem do .env; aceita o nome antigo MONGO_URI por compatibilidade.
// O timeout curto faz o erro aparecer rapido (em vez de ficar pendurado) quando o banco esta fora.
const connectDB = async (uri = process.env.MONGODB_URI || process.env.MONGO_URI) => {
  if (!uri) {
    throw new Error("Defina MONGODB_URI no arquivo .env");
  }

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });
  } catch (erro) {
    throw new Error(`Não consegui conectar no MongoDB (${erro.message.slice(0, 100)}). Rode npm run doctor para diagnosticar.`);
  }
  console.log("MongoDB conectado");
};

module.exports = connectDB;
