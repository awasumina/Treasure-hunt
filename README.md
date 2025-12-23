# Treasure Hunt App

Welcome to the Treasure Hunt App! This web application is designed to provide an engaging treasure hunt experience through a series of riddles. Users will input passwords to unlock riddles and ultimately discover a final answer.

## Features

- **Riddle Sequence**: Users progress through a series of 15 riddles, each requiring a correct password to unlock the next.
- **Password Input**: The application includes an endpoint `/qr/scan` where users can input passwords.
- **Session Tracking**: User progress is tracked to ensure a smooth experience as they move through the riddles.
- **Final Answer Reveal**: After completing all riddles, users can view the final answer.

## Project Structure

```
treasure-hunt-app
├── src
│   ├── app.ts                # Entry point of the application
│   ├── controllers
│   │   └── qrController.ts   # Handles riddle scanning and final answer retrieval
│   ├── routes
│   │   └── qrRoutes.ts       # Sets up the QR scan route
│   ├── services
│   │   └── riddleService.ts   # Contains logic for riddles and password checking
│   ├── data
│   │   └── riddles.ts        # Contains the riddles and their corresponding passwords
│   ├── middleware
│   │   └── sessionMiddleware.ts # Middleware for tracking user sessions
│   ├── types
│   │   └── index.ts          # Type definitions for riddles and sessions
│   └── views
│       ├── scan.html         # HTML for password input
│       ├── riddle.html       # HTML for displaying riddles
│       └── final.html        # HTML for displaying the final answer
├── public
│   ├── css
│   │   └── styles.css        # CSS styles for the application
│   └── js
│       └── main.js           # JavaScript for client-side interactions
├── package.json              # npm configuration file
├── tsconfig.json             # TypeScript configuration file
└── README.md                 # Project documentation
```

## Installation

1. Clone the repository:
   ```
   git clone <repository-url>
   ```
2. Navigate to the project directory:
   ```
   cd treasure-hunt-app
   ```
3. Install dependencies:
   ```
   npm install
   ```

## Usage

To start the application, run:
```
npm start
```
Visit `http://localhost:3000` in your web browser to begin the treasure hunt!

## Contributing

Contributions are welcome! Please feel free to submit a pull request or open an issue for any suggestions or improvements.

## License

This project is licensed under the MIT License. See the LICENSE file for more details.