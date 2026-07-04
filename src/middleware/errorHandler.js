const errorHandler = (err, req, res, next) => {
  console.error(err.stack || err.message);

  if (err.name === 'ValidationError') {
    return res.status(400).json({ error: err.message });
  }

  if (err.name === 'MongoServerSelectionError') {
    return res.status(503).json({ error: 'Database unavailable' });
  }

  return res.status(500).json({ error: 'Internal server error' });
};

export default errorHandler;
