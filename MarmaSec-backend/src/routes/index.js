const authRoutes = require('./authRoutes');
const licenseRoutes = require('./licenseRoutes');
const userRoutes = require('./userRoutes');
const dnsRoutes = require('./dnsRoutes');
const agentRoutes = require('./agentRoutes');
const authenticate = require('../middleware/authenticate');

const ROUTES = [
    {
        routeName: '/api/auth',
        middlewareFun: [],
        routerModule: authRoutes
    },
    {
        routeName: '/api/licenses',
        middlewareFun: [authenticate],
        routerModule: licenseRoutes
    },
    {
        routeName: '/api/users',
        middlewareFun: [authenticate],
        routerModule: userRoutes
    },
    {
        routeName: '/api/dns',
        middlewareFun: [authenticate],
        routerModule: dnsRoutes
    },
    {
        routeName: '/api/agent',
        middlewareFun: [authenticate],
        routerModule: agentRoutes
    }
];

module.exports = ROUTES;