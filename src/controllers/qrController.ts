import { Request, Response } from 'express';
import { RiddleService } from '../services/riddleService';

export class QRController {

    static scan(req: Request, res: Response): void {
        // Initialize or get existing session
        if (!req.session.game) {
            req.session.game = RiddleService.initializeSession();
        }

        const { game } = req.session;
        const currentRiddle = RiddleService.getRiddleById(game.currentStep);
        const stepNumber = RiddleService.getStepNumber(game.currentStep, game.category);

        res.send(`
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Treasure Hunt - Step ${stepNumber}</title>
        <style>
          * { box-sizing: border-box; margin: 0; padding: 0; }
          body { 
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
            min-height: 100vh;
            display: flex;
            justify-content: center;
            align-items: center;
            padding: 20px;
          }
          .container {
            background: rgba(255, 255, 255, 0.1);
            backdrop-filter: blur(10px);
            border-radius: 20px;
            padding: 40px;
            max-width: 500px;
            width: 100%;
            box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
            border: 1px solid rgba(255, 255, 255, 0.1);
          }
          h1 { 
            color: #ffd700;
            text-align: center;
            margin-bottom: 10px;
            font-size: 2rem;
          }
          .step-indicator {
            text-align: center;
            color: #aaa;
            margin-bottom: 30px;
            font-size: 0.9rem;
          }
          .category-badge {
            background: #ffd700;
            color: #1a1a2e;
            padding: 5px 15px;
            border-radius: 20px;
            font-size: 0.8rem;
            text-transform: uppercase;
            font-weight: bold;
          }
          .riddle-box {
            background: rgba(255, 215, 0, 0.1);
            border-left: 4px solid #ffd700;
            padding: 20px;
            margin: 20px 0;
            border-radius: 0 10px 10px 0;
          }
          .riddle-text {
            color: #fff;
            font-size: 1.2rem;
            line-height: 1.6;
            font-style: italic;
          }
          form { margin-top: 30px; }
          .input-group {
            position: relative;
            margin-bottom: 20px;
          }
          input[type="text"] {
            width: 100%;
            padding: 15px 20px;
            font-size: 1rem;
            border: 2px solid rgba(255, 215, 0, 0.3);
            border-radius: 10px;
            background: rgba(255, 255, 255, 0.1);
            color: #fff;
            outline: none;
            transition: border-color 0.3s;
          }
          input[type="text"]:focus {
            border-color: #ffd700;
          }
          input[type="text"]::placeholder {
            color: rgba(255, 255, 255, 0.5);
          }
          button {
            width: 100%;
            padding: 15px;
            font-size: 1.1rem;
            font-weight: bold;
            background: linear-gradient(135deg, #ffd700, #ffaa00);
            color: #1a1a2e;
            border: none;
            border-radius: 10px;
            cursor: pointer;
            transition: transform 0.2s, box-shadow 0.2s;
          }
          button:hover {
            transform: translateY(-2px);
            box-shadow: 0 5px 20px rgba(255, 215, 0, 0.4);
          }
          .error {
            background: rgba(255, 0, 0, 0.2);
            border: 1px solid #ff4444;
            color: #ff6666;
            padding: 10px 15px;
            border-radius: 8px;
            margin-bottom: 20px;
            text-align: center;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <h1>🏴‍☠️ Treasure Hunt</h1>
          <div class="step-indicator">
            Step ${stepNumber} of 3 • <span class="category-badge">${game.category}</span>
          </div>
          
          <div class="riddle-box">
            <p class="riddle-text">"${currentRiddle?.riddle}"</p>
          </div>

          <form action="/qr/verify" method="POST">
            <div class="input-group">
              <input type="text" name="password" placeholder="Enter your answer..." required autocomplete="off">
            </div>
            <button type="submit">🔓 Submit Answer</button>
          </form>
        </div>
      </body>
      </html>
    `);
    }

    static verify(req: Request, res: Response): void {
        const { password } = req.body;
        const { game } = req.session;

        if (!game) {
            res.redirect('/qr/scan');
            return;
        }

        const result = RiddleService.validatePassword(game.currentStep, password);

        if (result.valid) {
            if (result.isFinal && result.finalAnswer) {
                // Game completed - show final answer
                req.session.destroy(() => { });
                res.send(`
          <!DOCTYPE html>
          <html lang="en">
          <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>🎉 Treasure Found!</title>
            <style>
              * { box-sizing: border-box; margin: 0; padding: 0; }
              body { 
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
                min-height: 100vh;
                display: flex;
                justify-content: center;
                align-items: center;
                padding: 20px;
              }
              .container {
                background: rgba(255, 255, 255, 0.1);
                backdrop-filter: blur(10px);
                border-radius: 20px;
                padding: 40px;
                max-width: 500px;
                width: 100%;
                box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
                border: 1px solid rgba(255, 255, 255, 0.1);
                text-align: center;
              }
              h1 { color: #ffd700; font-size: 2.5rem; margin-bottom: 20px; }
              .trophy { font-size: 5rem; margin: 20px 0; }
              .secret-word {
                background: linear-gradient(135deg, #ffd700, #ffaa00);
                color: #1a1a2e;
                padding: 20px 40px;
                border-radius: 15px;
                font-size: 2rem;
                font-weight: bold;
                margin: 30px 0;
                display: inline-block;
              }
              .message {
                color: #fff;
                font-size: 1.2rem;
                line-height: 1.6;
                margin-top: 20px;
              }
              .restart {
                margin-top: 30px;
              }
              .restart a {
                color: #ffd700;
                text-decoration: none;
                font-size: 1rem;
              }
              .restart a:hover {
                text-decoration: underline;
              }
            </style>
          </head>
          <body>
            <div class="container">
              <h1>🎉 Congratulations!</h1>
              <div class="trophy">🏆</div>
              <p style="color: #aaa;">You've solved all the riddles!</p>
              <div class="secret-word">${result.finalAnswer.secretWord}</div>
              <p class="message">${result.finalAnswer.message}</p>
              <div class="restart">
                <a href="/qr/scan">🔄 Start a new hunt</a>
              </div>
            </div>
          </body>
          </html>
        `);
            } else if (result.nextRiddle) {
                // Move to next step
                game.completedSteps.push(game.currentStep);
                game.currentStep = result.nextRiddle.id;
                req.session.game = game;
                res.redirect('/qr/scan');
            }
        } else {
            // Wrong password
            const currentRiddle = RiddleService.getRiddleById(game.currentStep);
            const stepNumber = RiddleService.getStepNumber(game.currentStep, game.category);

            res.send(`
        <!DOCTYPE html>
        <html lang="en">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Treasure Hunt - Step ${stepNumber}</title>
          <style>
            * { box-sizing: border-box; margin: 0; padding: 0; }
            body { 
              font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
              background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
              min-height: 100vh;
              display: flex;
              justify-content: center;
              align-items: center;
              padding: 20px;
            }
            .container {
              background: rgba(255, 255, 255, 0.1);
              backdrop-filter: blur(10px);
              border-radius: 20px;
              padding: 40px;
              max-width: 500px;
              width: 100%;
              box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
              border: 1px solid rgba(255, 255, 255, 0.1);
            }
            h1 { color: #ffd700; text-align: center; margin-bottom: 10px; font-size: 2rem; }
            .step-indicator { text-align: center; color: #aaa; margin-bottom: 30px; font-size: 0.9rem; }
            .category-badge { background: #ffd700; color: #1a1a2e; padding: 5px 15px; border-radius: 20px; font-size: 0.8rem; text-transform: uppercase; font-weight: bold; }
            .riddle-box { background: rgba(255, 215, 0, 0.1); border-left: 4px solid #ffd700; padding: 20px; margin: 20px 0; border-radius: 0 10px 10px 0; }
            .riddle-text { color: #fff; font-size: 1.2rem; line-height: 1.6; font-style: italic; }
            form { margin-top: 30px; }
            input[type="text"] { width: 100%; padding: 15px 20px; font-size: 1rem; border: 2px solid rgba(255, 215, 0, 0.3); border-radius: 10px; background: rgba(255, 255, 255, 0.1); color: #fff; outline: none; margin-bottom: 20px; }
            input[type="text"]:focus { border-color: #ffd700; }
            input[type="text"]::placeholder { color: rgba(255, 255, 255, 0.5); }
            button { width: 100%; padding: 15px; font-size: 1.1rem; font-weight: bold; background: linear-gradient(135deg, #ffd700, #ffaa00); color: #1a1a2e; border: none; border-radius: 10px; cursor: pointer; }
            .error { background: rgba(255, 0, 0, 0.2); border: 1px solid #ff4444; color: #ff6666; padding: 10px 15px; border-radius: 8px; margin-bottom: 20px; text-align: center; }
          </style>
        </head>
        <body>
          <div class="container">
            <h1>🏴‍☠️ Treasure Hunt</h1>
            <div class="step-indicator">Step ${stepNumber} of 3 • <span class="category-badge">${game.category}</span></div>
            <div class="error">❌ Wrong answer! Try again.</div>
            <div class="riddle-box">
              <p class="riddle-text">"${currentRiddle?.riddle}"</p>
            </div>
            <form action="/qr/verify" method="POST">
              <input type="text" name="password" placeholder="Enter your answer..." required autocomplete="off">
              <button type="submit">🔓 Submit Answer</button>
            </form>
          </div>
        </body>
        </html>
      `);
        }
    }

    static reset(req: Request, res: Response): void {
        req.session.destroy(() => {
            res.redirect('/qr/scan');
        });
    }
}