const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, unique: true, required: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['parent','child'], required: true },
  parent: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null }, // for child
  balance: { type: Number, default: 0 }, // for child
  monthlyBudget: { type: Number, default: 0 }, // for child
  linkCode: { type: String } // for parent
}, { timestamps: true });

UserSchema.pre('save', async function(next){
  if(!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);

  if(this.role === 'parent' && !this.linkCode){
    this.linkCode = Math.random().toString(36).substr(2,6).toUpperCase(); // 6-char code
  }
  next();
});

UserSchema.methods.comparePassword = function(password){
  return bcrypt.compare(password, this.password);
};

module.exports = mongoose.model('User', UserSchema);