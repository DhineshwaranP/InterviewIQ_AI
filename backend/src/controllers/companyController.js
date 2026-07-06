import User from '../models/User.js';
import Notification from '../models/Notification.js';
import { generateCompanyPrep } from '../services/aiService.js';

// @desc    Generate company specific preparation data
// @route   POST /api/company/prep
// @access  Private
export const getCompanyPrepData = async (req, res) => {
  const { company, role } = req.body;

  if (!company || !role) {
    return res.status(400).json({ success: false, message: 'Please provide both company and role' });
  }

  try {
    const prepData = await generateCompanyPrep(company, role);
    res.json({ success: true, data: prepData });
  } catch (error) {
    console.error('Company Prep Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Bookmark/Save a company and role prep config
// @route   POST /api/company/save
// @access  Private
export const saveCompanyPrep = async (req, res) => {
  const { company, role } = req.body;

  if (!company || !role) {
    return res.status(400).json({ success: false, message: 'Please provide both company and role' });
  }

  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Check if already bookmarked
    const alreadySaved = user.savedCompanies.some(
      (c) => c.company.toLowerCase() === company.toLowerCase() && c.role.toLowerCase() === role.toLowerCase()
    );

    if (alreadySaved) {
      return res.status(400).json({ success: false, message: 'Company prep configuration already saved' });
    }

    user.savedCompanies.push({ company, role });
    await user.save();

    await Notification.create({
      userId: req.user._id,
      title: 'Company Prep Saved',
      message: `Successfully bookmarked ${company} - ${role} preparation path.`,
      type: 'info',
    });

    res.json({ success: true, message: 'Company prep saved successfully', data: user.savedCompanies });
  } catch (error) {
    console.error('Save Company Prep Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Remove saved company and role prep config
// @route   DELETE /api/company/save
// @access  Private
export const removeCompanyPrep = async (req, res) => {
  const { company, role } = req.body;

  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    user.savedCompanies = user.savedCompanies.filter(
      (c) => !(c.company.toLowerCase() === company.toLowerCase() && c.role.toLowerCase() === role.toLowerCase())
    );
    
    await user.save();
    res.json({ success: true, message: 'Saved prep removed successfully', data: user.savedCompanies });
  } catch (error) {
    console.error('Remove Saved Company Prep Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all saved company prep configs
// @route   GET /api/company/saved
// @access  Private
export const getSavedCompanies = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    res.json({ success: true, data: user.savedCompanies });
  } catch (error) {
    console.error('Get Saved Companies Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};
