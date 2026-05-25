import app from './app';

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`[SERVER] Running on http://localhost:${PORT}`);
  console.log('[SERVER] Reload is enabled when using npm run dev or npm run reload');
});
