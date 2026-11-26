import express, { Request, Response, NextFunction } from 'express';
import { User } from '../../modules/auth/user.model.js';
import bcrypt from 'bcrypt';
import { requireAuth, requireRole } from '../../middleware/auth.js';

const router = express.Router();

router.use(requireAuth);
router.use(requireRole('SUPER_ADMIN'));

// Get all users
router.get('/', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const users = await User.find().select('-passwordHash').sort({ createdAt: 1 }).lean();
    res.json({ success: true, data: users });
  } catch (err) {
    next(err);
  }
});

// Create a new admin user
router.post('/', async (req: Request, res: Response, next: NextFunction) => {
  const { username, email, password, role } = req.body;
  if (!username || !email || !password || !role) {
    return res.status(400).json({ success: false, message: 'All fields (username, email, password, role) are required' });
  }

  // Validate allowed roles
  if (!['SUPER_ADMIN', 'ADMIN', 'EDITOR'].includes(role)) {
    return res.status(400).json({ success: false, message: 'Invalid role specified' });
  }

  try {
    const existing = await User.findOne({ $or: [{ email: email.toLowerCase() }, { username }] });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Username or email already in use' });
    }

    const hash = await bcrypt.hash(password, 12);
    const user = await User.create({
      username: username.trim(),
      email: email.toLowerCase().trim(),
      passwordHash: hash,
      role,
    });
    const { passwordHash, ...rest } = user.toObject();
    res.status(201).json({ success: true, data: rest });
  } catch (err) {
    next(err);
  }
});

// Update user role with Requirement 17 SUPER_ADMIN protections
router.put('/:id', async (req: Request, res: Response, next: NextFunction) => {
  const { role } = req.body;
  if (!role) return res.status(400).json({ success: false, message: 'Role is required' });

  if (!['SUPER_ADMIN', 'ADMIN', 'EDITOR'].includes(role)) {
    return res.status(400).json({ success: false, message: 'Invalid target role' });
  }

  try {
    const targetUser = await User.findById(req.params.id);
    if (!targetUser) return res.status(404).json({ success: false, message: 'User not found' });

    // Requirement 17: SUPER_ADMIN must always remain SUPER_ADMIN.
    // Backend must reject any attempt to demote or change a SUPER_ADMIN role.
    if (targetUser.role === 'SUPER_ADMIN' && role !== 'SUPER_ADMIN') {
      return res.status(403).json({
        success: false,
        message: 'Security policy violation: Protected SUPER_ADMIN accounts cannot be demoted or changed.',
      });
    }

    targetUser.role = role;
    await targetUser.save();

    const userObj = targetUser.toObject();
    delete (userObj as any).passwordHash;

    res.json({ success: true, data: userObj });
  } catch (err) {
    next(err);
  }
});

// Delete user with Requirement 17 SUPER_ADMIN protections
router.delete('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const targetUser = await User.findById(req.params.id);
    if (!targetUser) return res.status(404).json({ success: false, message: 'User not found' });

    // Requirement 17: Do not allow deleting the protected super admin
    if (targetUser.role === 'SUPER_ADMIN') {
      return res.status(403).json({
        success: false,
        message: 'Security policy violation: Protected SUPER_ADMIN accounts cannot be deleted.',
      });
    }

    await User.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'User removed successfully' });
  } catch (err) {
    next(err);
  }
});

export default router;
