const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');

const buildUserPayload = (body) => {
  const payload = {};

  if (body.name !== undefined) payload.name = body.name;
  if (body.email !== undefined) payload.email = body.email;
  if (body.password !== undefined) payload.password = body.password;
  if (body.role !== undefined) payload.role = body.role;
  if (body.status !== undefined) payload.status = body.status;

  return payload;
};

const createUser = asyncHandler(async (req, res) => {
  const user = await User.create(buildUserPayload(req.body));

  res.status(201).json({
    success: true,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status
    }
  });
});

const getUsers = asyncHandler(async (req, res) => {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 100);
  const skip = (page - 1) * limit;
  const filter = {};

  if (req.query.role) filter.role = req.query.role;
  if (req.query.status) filter.status = req.query.status;
  if (req.query.search) {
    filter.$or = [
      { name: new RegExp(req.query.search, 'i') },
      { email: new RegExp(req.query.search, 'i') }
    ];
  }

  const [users, total] = await Promise.all([
    User.find(filter).select('-password').skip(skip).limit(limit).sort({ createdAt: -1 }),
    User.countDocuments(filter)
  ]);

  res.status(200).json({
    success: true,
    count: users.length,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1
    },
    users
  });
});

const getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select('-password');

  if (!user) {
    throw new AppError('User not found', 404);
  }

  res.status(200).json({
    success: true,
    user
  });
});

const updateUser = asyncHandler(async (req, res) => {
  const payload = buildUserPayload(req.body);

  const user = await User.findById(req.params.id).select('+password');

  if (!user) {
    throw new AppError('User not found', 404);
  }

  Object.assign(user, payload);
  await user.save();

  user.password = undefined;

  res.status(200).json({
    success: true,
    user
  });
});

const updateUserStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;

  const user = await User.findById(req.params.id).select('-password');

  if (!user) {
    throw new AppError('User not found', 404);
  }

  user.status = status;
  await user.save();

  res.status(200).json({
    success: true,
    user
  });
});

module.exports = {
  createUser,
  getUsers,
  getUserById,
  updateUser,
  updateUserStatus
};