# Node.js Server Project

## Overview
This project is a Node.js server application that provides a Sign-In API and manages license information using PostgreSQL as the database. It is structured to separate concerns into controllers, models, routes, and services for better maintainability and scalability.

## Project Structure
```
node-server-project
├── src
│   ├── controllers
│   │   ├── authController.js
│   │   └── licenseController.js
│   ├── models
│   │   ├── licenseModel.js
│   │   └── userModel.js
│   ├── routes
│   │   ├── authRoutes.js
│   │   └── licenseRoutes.js
│   ├── services
│   │   ├── authService.js
│   │   └── licenseService.js
│   ├── config
│   │   └── database.js
│   ├── app.js
│   └── server.js
├── package.json
├── .env
├── .gitignore
└── README.md
```

## Installation
1. Clone the repository:
   ```
   git clone <repository-url>
   ```
2. Navigate to the project directory:
   ```
   cd node-server-project
   ```
3. Install the dependencies:
   ```
   npm install
   ```

## Environment Variables
Create a `.env` file in the root directory and add the following variables:
```
DATABASE_URL=your_postgresql_connection_string
PORT=your_desired_port
```

## Running the Application
To start the server, run:
```
npm start
```
The server will connect to the PostgreSQL database and listen on the specified port.

## API Endpoints

### Authentication
- **POST /api/auth/signin**: Sign in a user.
- **POST /api/auth/signout**: Sign out a user.

### License Management
- **POST /api/licenses**: Create a new license.
- **GET /api/licenses**: Retrieve all licenses.
- **PUT /api/licenses/:id**: Update a specific license.

## License
This project is licensed under the MIT License. See the LICENSE file for more details.


npx sequelize-cli db:migrate --env development
npx sequelize-cli db:migrate:undo --env development
npx sequelize-cli db:migrate:undo:all --env development
npx sequelize-cli db:seed:all  