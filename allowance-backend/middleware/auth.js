const jwt = require('jsonwebtoken');
const User = require('../models/User');

module.exports = (role) => async (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ','');
  if(!token) return res.status(401).json({msg:'No token'});

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    if(!user) return res.status(401).json({msg:'Invalid token'});

    if(role && user.role !== role) return res.status(403).json({msg:'Unauthorized'});
    req.user = user;
    next();
  } catch(err) {
    res.status(401).json({msg:'Invalid token'});
  }
};
