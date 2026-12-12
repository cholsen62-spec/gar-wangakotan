const express = require('express');
const cors = require('cors');
const crypto = require('crypto');
const app = express();

app.use(cors());
app.use(express.json());

// Endpoint officiel de paiement Wave Business (Payout API)
app.post('/api/wave/payout', async (req, res) => {
  const { amount, mobile, name } = req.body;
  if (!amount || amount < 500 || !mobile) {
    return res.status(400).json({ error: 'Montant (min 500 FCFA) ou numéro invalide.' });
  }

  try {
    const response = await fetch('https://api.wave.com/v1/payout', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.WAVE_API_KEY}`,
        'Content-Type': 'application/json',
        'Idempotency-Key': crypto.randomUUID()
      },
      body: JSON.stringify({
        currency: 'XOF',
        receive_amount: String(amount),
        mobile: mobile, // Format international ex: +221770000000
        name: name || 'Artiste GAR'
      })
    });

    const data = await response.json();
    if (!response.ok) return res.status(response.status).json(data);
    res.json({ status: 'success', transaction: data });
  } catch (err) {
    res.status(500).json({ error: 'Erreur de connexion à Wave API.' });
  }
});

app.listen(3000, () => console.log('Serveur GAR · Wave API actif sur le port 3000'));
