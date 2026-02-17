import mongoose from 'mongoose';

const PermissionSchema = new mongoose.Schema({
  route: {
    type: String,
    required: true,
  },
  methods: [{
    type: String,
    enum: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  }],
  allowed: {
    type: Boolean,
    default: true,
  },
});

const RoleSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
  },
  description: {
    type: String,
  },
  permissions: [PermissionSchema],
  isActive: {
    type: Boolean,
    default: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

RoleSchema.pre('save', function (next) {
  this.updatedAt = Date.now();
  next();
});

export default mongoose.models.Role || mongoose.model('Role', RoleSchema);
