const express = require('express');
const cors = require('cors');
const { validate } = require('deep-email-validator');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Single email verification
app.get('/verify', async (req, res) => {
  const { email } = req.query;
  if (!email) return res.status(400).json({ error: 'Email is required' });

  try {
    const result = await validate({
      email,
      sender: 'https://email-verifier-54x9.onrender.com',     // optional: use a real domain you own
      validateRegex: true,
      validateMx: true,
      validateTypo: true,
      validateDisposable: true,
      validateSMTP: true,                  // this is the deliverability check
    });

    res.json({
      email: email,
      valid: result.valid,
      reason: result.reason,
      validators: {
        regex: result.validators.regex?.valid,
        typo: result.validators.typo?.valid,
        disposable: result.validators.disposable?.valid,
        mx: result.validators.mx?.valid,
        smtp: result.validators.smtp?.valid,
      },
      // Additional useful info
      domain: result.domain,
      disposable: result.validators.disposable?.valid ? false : true,
      free: result.validators.free?.valid,
      role: result.validators.role?.valid,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Health check
app.get('/', (req, res) => {
  res.json({ status: 'Email verifier running', usage: 'GET /verify?email=test@example.com' });
});

app.listen(PORT, () => {
  console.log(`Email verification server listening on port ${PORT}`);
});
