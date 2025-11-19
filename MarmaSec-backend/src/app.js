const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const ROUTES = require('./routes/index');

const app = express();

app.use(cors());

// Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Dynamically Register Routes
ROUTES.forEach(({ routeName, middlewareFun, routerModule }) => {
  if (middlewareFun.length > 0) {
      app.use(routeName, ...middlewareFun, routerModule);
  } else {
      app.use(routeName, routerModule);
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).send({ error: 'Something went wrong!' });
});

module.exports = app;