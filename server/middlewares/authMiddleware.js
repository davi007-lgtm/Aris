const jwt = require('jsonwebtoken');

const verifyToken = (req, res, next) => {
  const token = req.headers['authorization'];
  if (!token) return res.status(403).json({ message: "No se proporcionó token" });

  // Si viene como "Bearer <token>"
  const bearerToken = token.startsWith('Bearer ') ? token.split(' ')[1] : token;

  jwt.verify(bearerToken, process.env.JWT_SECRET, (err, decoded) => {
    if (err) return res.status(401).json({ message: "Token inválido o expirado" });
    req.userId = decoded.id;
    req.userRol = decoded.rol;
    next();
  });
};

const isAdmin = (req, res, next) => {
  if (req.userRol !== 'ADMIN') {
    return res.status(403).json({ message: "Requiere rol de Administrador" });
  }
  next();
};

module.exports = { verifyToken, isAdmin };
