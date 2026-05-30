const { validationResult } = require('express-validator');
const Contact = require('../models/Contact');

const submitContact = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map(e => ({ field: e.path, message: e.msg }))
    });
  }

  try {
    const { name, email, message } = req.body;
    const ipAddress = req.ip || req.connection.remoteAddress;

    const contact = await Contact.create({ name, email, message, ipAddress });

    res.status(201).json({
      success: true,
      message: 'Form Submitted Successfully! We\'ll get back to you soon. 🌸',
      data: { id: contact._id, name: contact.name, submittedAt: contact.createdAt }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to submit form. Please try again.' });
  }
};

module.exports = { submitContact };
