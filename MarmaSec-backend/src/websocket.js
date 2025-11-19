const activeConnections = new Map();
const handleConnection = (ws) => {
    console.log('New WebSocket connection established.');

    // Handle incoming messages
    ws.on('message', (message) => handleMessage(ws, message));
    // Handle connection close
    ws.on('close', () => {
        console.log('WebSocket connection closed.');

        // Find and remove the guid associated with this WebSocket
        for (const [guid, socket] of activeConnections.entries()) {
            if (socket === ws) {
                activeConnections.delete(guid);
                console.log(`Connection with GUID: ${guid} removed.`);
                break;
            }
        }
    });
};

const handleMessage = (ws, message) => {
    try {
        console.log(`Received message: ${message}`);
        const data = JSON.parse(message);

        // Example switch based on "type"
        switch (data.type) {
            case 'ping':
                if (data.agentId) {
                    console.log(`Ping message received from Agent ID: ${data.agentId}`);
                    // Store the guid and WebSocket connection
                    activeConnections.set(data.agentId, ws);
                    // ws.send(JSON.stringify({ type: 'pong', message: 'Pong from server!' }));
                } else {
                    ws.send(JSON.stringify({ type: 'error', message: 'Agent ID is missing in ping message.' }));
                }
                break;
            default:
                ws.send(JSON.stringify({ type: 'error', message: 'Unknown message type.' }));
        }

    } catch (err) {
        console.error('Invalid JSON:', err.message);
        ws.send(JSON.stringify({ type: 'error', message: 'Invalid JSON format.' }));
    }
};

/**
 * Sends a message to the WebSocket connection associated with the given agentId.
 * @param {string} agentId - The unique identifier for the agent.
 * @param {object} message - The message to send.
 * @returns {boolean} - Returns true if the message was sent successfully, false otherwise.
 */
const sendMessageToAgent = (agentId, message) => {
    const ws = activeConnections.get(agentId);
    if (ws) {
        try {
            ws.send(JSON.stringify(message));
            console.log(`Message sent to Agent ID: ${agentId}`);
            return true;
        } catch (error) {
            console.error(`Failed to send message to Agent ID: ${agentId}`, error);
            return false;
        }
    } else {
        console.error(`No active connection found for Agent ID: ${agentId}`);
        return false;
    }
};

const startPongInterval = () => {
    setInterval(() => {
        for (const [agentId, ws] of activeConnections.entries()) {
            try {
                ws.send(JSON.stringify({ type: 'pong', message: `Pong from server to Agent ID: ${agentId}` }));
                console.log(`Pong message sent to Agent ID: ${agentId}`);
            } catch (error) {
                console.error(`Failed to send pong message to Agent ID: ${agentId}`, error);
            }
        }
    }, 10000); // 10 seconds
};

module.exports = {
    handleConnection,
    sendMessageToAgent,
    startPongInterval
};