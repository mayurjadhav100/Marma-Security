const express = require('express');
const { connectToDatabase } = require('./config/database');
const app = require('./app');
const WebSocket = require('ws');
const https = require('https');
// const http = require('http');
const websocketRoutes = require('./websocket');
const fs = require('fs');

const sslOptions = {
    key: fs.readFileSync('./src/cert/private.key'), // Replace with the path to your private key
    cert: fs.readFileSync('./src/cert/certificate.crt') // Replace with the path to your certificate
};
const PORT = process.env.PORT || 3000;

const server = https.createServer(sslOptions, app);
// const server = http.createServer(app);
// const wss = new WebSocket.Server({ server });
const wss = new WebSocket.Server({ server: server, path: '/wsserver' });
wss.on('connection', websocketRoutes.handleConnection);
websocketRoutes.startPongInterval();
const startServer = async () => {
    try {
        await connectToDatabase();
        server.listen(PORT, () => {
            console.log(`Server is running on https://localhost:${PORT}`);
        });
    } catch (error) {
        console.error('Error connecting to the database:', error);
        process.exit(1);
    }
};

startServer();