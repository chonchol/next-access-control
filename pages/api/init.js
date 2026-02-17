import { initializeDatabase } from '../../lib/initDB';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const result = await initializeDatabase();
    if (result.success) {
      return res.status(200).json({ message: 'Database initialized successfully' });
    } else {
      return res.status(500).json({ error: result.error });
    }
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
