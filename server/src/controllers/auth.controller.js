import User from '../models/User.js';
import { signToken } from '../utils/token.js';

function authResponse(user, token) {
  return {
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      heightCm: user.heightCm,
      weightKg: user.weightKg,
      dailyCalorieTarget: user.dailyCalorieTarget,
      weeklyWorkoutTarget: user.weeklyWorkoutTarget
    }
  };
}

export async function register(req, res, next) {
  try {
    const { name, email, password, heightCm, weightKg } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }

    const exists = await User.exists({ email });
    if (exists) {
      return res.status(409).json({ message: 'Email is already registered' });
    }

    const user = await User.create({ name, email, password, heightCm, weightKg });
    res.status(201).json(authResponse(user, signToken(user._id)));
  } catch (error) {
    next(error);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+password');

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    res.json(authResponse(user, signToken(user._id)));
  } catch (error) {
    next(error);
  }
}

export async function me(req, res) {
  res.json({ user: req.user });
}
