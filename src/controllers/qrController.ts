import { Request, Response } from 'express';
import { RiddleService } from '../services/riddleService';

export class QRController {

  static scan(req: Request, res: Response): void {
    const riddleId = req.query.id as string | undefined;

    // If no riddle ID provided, show landing page
    if (!riddleId && !req.session.game) {
      res.send(`
        <!DOCTYPE html>
        <html lang="en">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Secret Santa Treasure Hunt 2025</title>
          <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
          <style>
            * { box-sizing: border-box; margin: 0; padding: 0; }
            body { 
              font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
              background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
              min-height: 100vh;
              display: flex;
              justify-content: center;
              align-items: center;
              padding: 20px;
              user-select: none;
              -webkit-user-select: none;
              -moz-user-select: none;
              -ms-user-select: none;
            }
            .container {
              background: rgba(255, 255, 255, 0.08);
              backdrop-filter: blur(10px);
              border-radius: 24px;
              padding: 48px 40px;
              max-width: 520px;
              width: 100%;
              box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
              border: 1px solid rgba(255, 255, 255, 0.1);
            }
            .header {
              text-align: center;
              margin-bottom: 32px;
            }
            .santa-icon {
              font-size: 3.5rem;
              margin-bottom: 16px;
            }
            h1 { 
              font-family: 'Playfair Display', Georgia, serif;
              color: #ffd700;
              font-size: 2rem;
              font-weight: 700;
              line-height: 1.2;
              margin-bottom: 8px;
            }
            .date {
              color: #c9a227;
              font-size: 1rem;
              font-weight: 500;
              letter-spacing: 0.5px;
            }
            .divider {
              height: 1px;
              background: linear-gradient(90deg, transparent, rgba(255, 215, 0, 0.3), transparent);
              margin: 28px 0;
            }
            h2 {
              color: #fff;
              font-size: 1.1rem;
              font-weight: 600;
              margin-bottom: 20px;
              text-align: center;
            }
            .rules {
              list-style: none;
              padding: 0;
            }
            .rules li {
              color: rgba(255, 255, 255, 0.9);
              font-size: 0.95rem;
              line-height: 1.6;
              padding: 12px 0;
              padding-left: 36px;
              position: relative;
              border-bottom: 1px solid rgba(255, 255, 255, 0.06);
            }
            .rules li:last-child {
              border-bottom: none;
            }
            .rules li::before {
              content: attr(data-step);
              position: absolute;
              left: 0;
              top: 12px;
              width: 24px;
              height: 24px;
              background: linear-gradient(135deg, #ffd700, #c9a227);
              color: #1a1a2e;
              border-radius: 50%;
              display: flex;
              align-items: center;
              justify-content: center;
              font-size: 0.75rem;
              font-weight: 600;
            }
            .cta-box {
              background: rgba(255, 215, 0, 0.1);
              border: 1px solid rgba(255, 215, 0, 0.2);
              border-radius: 12px;
              padding: 24px;
              margin-top: 28px;
              text-align: center;
            }
            .cta-box p {
              color: #ffd700;
              font-size: 1rem;
              font-weight: 500;
            }
            .qr-icon {
              font-size: 2.5rem;
              margin-bottom: 12px;
            }
            .footer {
              text-align: center;
              margin-top: 24px;
              color: rgba(255, 255, 255, 0.4);
              font-size: 0.8rem;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <div class="santa-icon">🎅</div>
              <h1>Secret Santa<br>Treasure Hunt</h1>
              <p class="date">December 24, 2025</p>
            </div>
            
            <div class="divider"></div>
            
            <h2>How to Play</h2>
            <ol class="rules">
              <li data-step="1">Find and scan the QR code provided to you by your host</li>
              <li data-step="2">Solve the riddle to discover the answer word</li>
              <li data-step="3">Enter the word from the previous riddle to unlock the next riddle</li>
              <li data-step="4">Complete all 3 riddles to reveal your secret word</li>
              <li data-step="5">Say the secret word to the host to claim your treasure!</li>
            </ol>
            
            <div class="cta-box">
              <div class="qr-icon">📱</div>
              <p>Use your phone's camera to scan the QR code.</p>
            </div>
            
            <p class="footer">Made with love ❤️ by Maitri Clubs</p>
          </div>
        </body>
        </html>
      `);
      return;
    }

    // Initialize session with the riddle ID
    if (riddleId) {
      req.session.game = RiddleService.initializeSession(riddleId);
    } else if (!req.session.game) {
      // Redirect to landing if somehow got here without ID or session
      res.redirect('/qr/scan');
      return;
    }

    const { game } = req.session;
    const currentRiddle = RiddleService.getRiddleById(game.currentStep);
    const stepNumber = RiddleService.getStepNumber(game.currentStep);

    // If riddle is not unlocked, ask for previous word first
    if (!game.unlocked) {
      res.send(`
        <!DOCTYPE html>
        <html lang="en">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Secret Santa Treasure Hunt - Unlock Step ${stepNumber}</title>
          <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
          <style>
            * { box-sizing: border-box; margin: 0; padding: 0; }
            body { 
              font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
              background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
              min-height: 100vh;
              display: flex;
              justify-content: center;
              align-items: center;
              padding: 20px;
            }
            .container {
              background: rgba(255, 255, 255, 0.08);
              backdrop-filter: blur(10px);
              border-radius: 24px;
              padding: 40px;
              max-width: 500px;
              width: 100%;
              box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
              border: 1px solid rgba(255, 255, 255, 0.1);
            }
            h1 { 
              font-family: 'Playfair Display', Georgia, serif;
              color: #ffd700;
              text-align: center;
              margin-bottom: 8px;
              font-size: 1.75rem;
              font-weight: 700;
            }
            .step-indicator {
              text-align: center;
              color: rgba(255, 255, 255, 0.6);
              margin-bottom: 28px;
              font-size: 0.9rem;
              font-weight: 500;
            }
            .lock-icon {
              text-align: center;
              font-size: 3rem;
              margin: 20px 0;
            }
            .unlock-prompt {
              background: rgba(255, 215, 0, 0.08);
              border-left: 4px solid #ffd700;
              padding: 20px 24px;
              margin: 20px 0;
              border-radius: 0 12px 12px 0;
            }
            .unlock-prompt p {
              color: #fff;
              font-size: 1rem;
              line-height: 1.6;
            }
            form { margin-top: 28px; }
            .input-group {
              position: relative;
              margin-bottom: 16px;
            }
            input[type="text"] {
              width: 100%;
              padding: 16px 20px;
              font-family: 'Inter', sans-serif;
              font-size: 1rem;
              border: 2px solid rgba(255, 215, 0, 0.2);
              border-radius: 12px;
              background: rgba(255, 255, 255, 0.05);
              color: #fff;
              outline: none;
              transition: border-color 0.3s, background 0.3s;
            }
            input[type="text"]:focus {
              border-color: #ffd700;
              background: rgba(255, 255, 255, 0.08);
            }
            input[type="text"]::placeholder {
              color: rgba(255, 255, 255, 0.4);
            }
            button {
              width: 100%;
              padding: 16px;
              font-family: 'Inter', sans-serif;
              font-size: 1rem;
              font-weight: 600;
              background: linear-gradient(135deg, #ffd700, #c9a227);
              color: #1a1a2e;
              border: none;
              border-radius: 12px;
              cursor: pointer;
              transition: transform 0.2s, box-shadow 0.2s;
            }
            button:hover {
              transform: translateY(-2px);
              box-shadow: 0 6px 24px rgba(255, 215, 0, 0.3);
            }
            .error {
              background: rgba(255, 0, 0, 0.15);
              border: 1px solid rgba(255, 68, 68, 0.3);
              color: #ff6b6b;
              padding: 12px 16px;
              border-radius: 10px;
              margin-bottom: 20px;
              text-align: center;
              font-size: 0.9rem;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <h1>🎅 Secret Santa Treasure Hunt</h1>
            <div class="step-indicator">
              Step ${stepNumber} of 3
            </div>
            
            <div class="lock-icon">🔒</div>
            
            <div class="unlock-prompt">
              <p>${stepNumber === 1
          ? 'To begin your treasure hunt, enter the <strong>starting word</strong> given by your host.'
          : 'To unlock this riddle, enter the <strong>answer word</strong> from the previous riddle.'}</p>
            </div>

            <form action="/qr/unlock" method="POST">
              <div class="input-group">
                <input type="text" name="word" placeholder="${stepNumber === 1 ? 'Enter starting word...' : 'Enter word from previous riddle...'}" required autocomplete="off">
              </div>
              <button type="submit">🔓 Unlock Riddle</button>
            </form>
          </div>
        </body>
        </html>
      `);
      return;
    }

    // Riddle is unlocked - show the riddle
    res.send(`
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Secret Santa Treasure Hunt - Step ${stepNumber}</title>
        <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
        <style>
          * { box-sizing: border-box; margin: 0; padding: 0; }
          body { 
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
            background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
            min-height: 100vh;
            display: flex;
            justify-content: center;
            align-items: center;
            padding: 20px;            user-select: none;
            -webkit-user-select: none;
            -moz-user-select: none;
            -ms-user-select: none;            user-select: none;
            -webkit-user-select: none;
            -moz-user-select: none;
            -ms-user-select: none;
          }
          .container {
            background: rgba(255, 255, 255, 0.08);
            backdrop-filter: blur(10px);
            border-radius: 24px;
            padding: 40px;
            max-width: 500px;
            width: 100%;
            box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
            border: 1px solid rgba(255, 255, 255, 0.1);
          }
          h1 { 
            font-family: 'Playfair Display', Georgia, serif;
            color: #ffd700;
            text-align: center;
            margin-bottom: 8px;
            font-size: 1.75rem;
            font-weight: 700;
          }
          .step-indicator {
            text-align: center;
            color: rgba(255, 255, 255, 0.6);
            margin-bottom: 28px;
            font-size: 0.9rem;
            font-weight: 500;
          }

          .riddle-box {
            background: rgba(255, 215, 0, 0.08);
            border-left: 4px solid #ffd700;
            padding: 24px;
            margin: 20px 0;
            border-radius: 0 12px 12px 0;
          }
          .riddle-text {
            color: #fff;
            font-size: 1.15rem;
            line-height: 1.7;
            font-style: italic;
            user-select: none;
            -webkit-user-select: none;
            -moz-user-select: none;
            -ms-user-select: none;
          }
          form { margin-top: 28px; }
          .input-group {
            position: relative;
            margin-bottom: 16px;
          }
          input[type="text"] {
            width: 100%;
            padding: 16px 20px;
            font-family: 'Inter', sans-serif;
            font-size: 1rem;
            border: 2px solid rgba(255, 215, 0, 0.2);
            border-radius: 12px;
            background: rgba(255, 255, 255, 0.05);
            color: #fff;
            outline: none;
            transition: border-color 0.3s, background 0.3s;
          }
          input[type="text"]:focus {
            border-color: #ffd700;
            background: rgba(255, 255, 255, 0.08);
          }
          input[type="text"]::placeholder {
            color: rgba(255, 255, 255, 0.4);
          }
          button {
            width: 100%;
            padding: 16px;
            font-family: 'Inter', sans-serif;
            font-size: 1rem;
            font-weight: 600;
            background: linear-gradient(135deg, #ffd700, #c9a227);
            color: #1a1a2e;
            border: none;
            border-radius: 12px;
            cursor: pointer;
            transition: transform 0.2s, box-shadow 0.2s;
          }
          button:hover {
            transform: translateY(-2px);
            box-shadow: 0 6px 24px rgba(255, 215, 0, 0.3);
          }
          .error {
            background: rgba(255, 0, 0, 0.15);
            border: 1px solid rgba(255, 68, 68, 0.3);
            color: #ff6b6b;
            padding: 12px 16px;
            border-radius: 10px;
            margin-bottom: 20px;
            text-align: center;
            font-size: 0.9rem;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <h1>🎅 Secret Santa Treasure Hunt</h1>
          <div class="step-indicator">
            Step ${stepNumber} of 3
          </div>
          
          <div class="riddle-box">
            <p class="riddle-text">"${currentRiddle?.riddle}"</p>
          </div>

          <form action="/qr/verify" method="POST">
            <div class="input-group">
              <input type="text" name="password" placeholder="Enter your answer..." required autocomplete="off">
            </div>
            <button type="submit">Submit Answer</button>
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

    const result = RiddleService.validateAnswer(game.currentStep, password);

    if (result.valid) {
      if (result.isFinal && result.secretWord) {
        // Game completed - show final answer
        req.session.destroy(() => { });
        res.send(`
          <!DOCTYPE html>
          <html lang="en">
          <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>🎉 Treasure Found!</title>
            <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
            <style>
              * { box-sizing: border-box; margin: 0; padding: 0; }
              body { 
                font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
                background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
                min-height: 100vh;
                display: flex;
                justify-content: center;
                align-items: center;
                padding: 20px;
                user-select: none;
                -webkit-user-select: none;
                -moz-user-select: none;
                -ms-user-select: none;
              }
              .container {
                background: rgba(255, 255, 255, 0.08);
                backdrop-filter: blur(10px);
                border-radius: 24px;
                padding: 48px 40px;
                max-width: 500px;
                width: 100%;
                box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
                border: 1px solid rgba(255, 255, 255, 0.1);
                text-align: center;
              }
              h1 { 
                font-family: 'Playfair Display', Georgia, serif;
                color: #ffd700; 
                font-size: 2rem; 
                font-weight: 700;
                margin-bottom: 16px; 
              }
              .trophy { font-size: 4rem; margin: 20px 0; }
              .subtitle {
                color: rgba(255, 255, 255, 0.6);
                font-size: 1rem;
                margin-bottom: 24px;
              }
              .secret-word {
                background: linear-gradient(135deg, #ffd700, #c9a227);
                color: #1a1a2e;
                padding: 20px 40px;
                border-radius: 16px;
                font-size: 2rem;
                font-weight: 700;
                margin: 24px 0;
                display: inline-block;
                letter-spacing: 2px;
              }
              .instruction {
                color: #fff;
                font-size: 1rem;
                line-height: 1.6;
                margin-top: 16px;
              }
              .restart {
                margin-top: 32px;
              }
              .restart a {
                color: #ffd700;
                text-decoration: none;
                font-size: 0.9rem;
                font-weight: 500;
              }
              .restart a:hover {
                text-decoration: underline;
              }
            </style>
          </head>
          <body>
            <div class="container">
              <h1>🎉 Congratulations!</h1>
              <div class="trophy">🎁</div>
              <p class="subtitle">You've solved all the riddles!</p>
              <div class="secret-word">${result.secretWord}</div>
              <p class="instruction">Say this word to your Secret Santa to claim your treasure!</p>
              <div class="restart">
                <a href="/qr/scan">← Back to Home</a>
              </div>
            </div>
          </body>
          </html>
        `);
      } else if (result.nextRiddle) {
        // Correct answer - reveal the word, don't auto-advance
        const currentRiddle = RiddleService.getRiddleById(game.currentStep);
        const stepNumber = RiddleService.getStepNumber(game.currentStep);

        // Update session for when they scan the next QR
        game.completedSteps.push(game.currentStep);
        game.currentStep = result.nextRiddle.id;
        req.session.game = game;

        res.send(`
          <!DOCTYPE html>
          <html lang="en">
          <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>✓ Correct!</title>
            <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
            <style>
              * { box-sizing: border-box; margin: 0; padding: 0; }
              body { 
                font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
                background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
                min-height: 100vh;
                display: flex;
                justify-content: center;
                align-items: center;
                padding: 20px;
                user-select: none;
                -webkit-user-select: none;
                -moz-user-select: none;
                -ms-user-select: none;
              }
              .container {
                background: rgba(255, 255, 255, 0.08);
                backdrop-filter: blur(10px);
                border-radius: 24px;
                padding: 48px 40px;
                max-width: 500px;
                width: 100%;
                box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
                border: 1px solid rgba(255, 255, 255, 0.1);
                text-align: center;
              }
              h1 { 
                font-family: 'Playfair Display', Georgia, serif;
                color: #4ade80; 
                font-size: 2rem; 
                font-weight: 700;
                margin-bottom: 16px; 
              }
              .check-icon { font-size: 4rem; margin: 20px 0; }
              .subtitle {
                color: rgba(255, 255, 255, 0.6);
                font-size: 1rem;
                margin-bottom: 24px;
              }
              .revealed-word {
                background: linear-gradient(135deg, #4ade80, #22c55e);
                color: #1a1a2e;
                padding: 20px 40px;
                border-radius: 16px;
                font-size: 1.75rem;
                font-weight: 700;
                margin: 24px 0;
                display: inline-block;
                letter-spacing: 2px;
              }
              .next-hint {
                background: rgba(255, 215, 0, 0.1);
                border: 1px solid rgba(255, 215, 0, 0.3);
                border-radius: 12px;
                padding: 20px;
                margin-top: 24px;
              }
              .next-hint-label {
                color: #ffd700;
                font-size: 0.85rem;
                font-weight: 600;
                text-transform: uppercase;
                letter-spacing: 1px;
                margin-bottom: 8px;
              }
              .next-hint-text {
                color: #fff;
                font-size: 1rem;
                line-height: 1.5;
              }
              .progress {
                color: rgba(255, 255, 255, 0.5);
                font-size: 0.9rem;
                margin-top: 24px;
              }
            </style>
          </head>
          <body>
            <div class="container">
              <h1>✓ Correct!</h1>
              <div class="check-icon">🎯</div>
              <p class="subtitle">You solved riddle ${stepNumber}!</p>
              <div class="revealed-word">${currentRiddle?.word}</div>
              <div class="next-hint">
                <p class="next-hint-label">⚠️ Remember This Word!</p>
                <p class="next-hint-text">You'll need to enter <strong>${currentRiddle?.word}</strong> to unlock the next riddle. Find and scan the next QR code to continue your hunt!</p>
              </div>
              <p class="progress">Step ${stepNumber} of 3 complete</p>
            </div>
          </body>
          </html>
        `);
      }
    } else {
      // Wrong password
      const currentRiddle = RiddleService.getRiddleById(game.currentStep);
      const stepNumber = RiddleService.getStepNumber(game.currentStep);

      res.send(`
        <!DOCTYPE html>
        <html lang="en">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Secret Santa Treasure Hunt - Step ${stepNumber}</title>
          <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
          <style>
            * { box-sizing: border-box; margin: 0; padding: 0; }
            body { 
              font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
              background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
              min-height: 100vh;
              display: flex;
              justify-content: center;
              align-items: center;
              padding: 20px;
              user-select: none;
              -webkit-user-select: none;
              -moz-user-select: none;
              -ms-user-select: none;
            }
            .container {
              background: rgba(255, 255, 255, 0.08);
              backdrop-filter: blur(10px);
              border-radius: 24px;
              padding: 40px;
              max-width: 500px;
              width: 100%;
              box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
              border: 1px solid rgba(255, 255, 255, 0.1);
            }
            h1 { 
              font-family: 'Playfair Display', Georgia, serif;
              color: #ffd700; 
              text-align: center; 
              margin-bottom: 8px; 
              font-size: 1.75rem;
              font-weight: 700;
            }
            .step-indicator { text-align: center; color: rgba(255, 255, 255, 0.6); margin-bottom: 28px; font-size: 0.9rem; font-weight: 500; }
            .riddle-box { background: rgba(255, 215, 0, 0.08); border-left: 4px solid #ffd700; padding: 24px; margin: 20px 0; border-radius: 0 12px 12px 0; }
            .riddle-text { color: #fff; font-size: 1.15rem; line-height: 1.7; font-style: italic; user-select: none; -webkit-user-select: none; -moz-user-select: none; -ms-user-select: none; }
            form { margin-top: 28px; }
            input[type="text"] { width: 100%; padding: 16px 20px; font-family: 'Inter', sans-serif; font-size: 1rem; border: 2px solid rgba(255, 215, 0, 0.2); border-radius: 12px; background: rgba(255, 255, 255, 0.05); color: #fff; outline: none; margin-bottom: 16px; }
            input[type="text"]:focus { border-color: #ffd700; background: rgba(255, 255, 255, 0.08); }
            input[type="text"]::placeholder { color: rgba(255, 255, 255, 0.4); }
            button { width: 100%; padding: 16px; font-family: 'Inter', sans-serif; font-size: 1rem; font-weight: 600; background: linear-gradient(135deg, #ffd700, #c9a227); color: #1a1a2e; border: none; border-radius: 12px; cursor: pointer; }
            button:hover { transform: translateY(-2px); box-shadow: 0 6px 24px rgba(255, 215, 0, 0.3); }
            .error { background: rgba(255, 0, 0, 0.15); border: 1px solid rgba(255, 68, 68, 0.3); color: #ff6b6b; padding: 12px 16px; border-radius: 10px; margin-bottom: 20px; text-align: center; font-size: 0.9rem; }
          </style>
        </head>
        <body>
          <div class="container">
            <h1>🎅 Secret Santa Treasure Hunt</h1>
            <div class="step-indicator">Step ${stepNumber} of 3</div>
            <div class="error">Incorrect answer. Try again!</div>
            <div class="riddle-box">
              <p class="riddle-text">"${currentRiddle?.riddle}"</p>
            </div>
            <form action="/qr/verify" method="POST">
              <input type="text" name="password" placeholder="Enter your answer..." required autocomplete="off">
              <button type="submit">Submit Answer</button>
            </form>
          </div>
        </body>
        </html>
      `);
    }
  }

  static unlock(req: Request, res: Response): void {
    const { word } = req.body;
    const { game } = req.session;

    if (!game) {
      res.redirect('/qr/scan');
      return;
    }

    const stepNumber = RiddleService.getStepNumber(game.currentStep);

    // Validate the unlock word (start word for step 1, previous answer for others)
    if (RiddleService.validateUnlockWord(game.currentStep, word)) {
      // Unlock the riddle
      game.unlocked = true;
      req.session.game = game;
      res.redirect('/qr/scan');
    } else {
      // Wrong word - show error
      res.send(`
        <!DOCTYPE html>
        <html lang="en">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Secret Santa Treasure Hunt - Unlock Step ${stepNumber}</title>
          <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
          <style>
            * { box-sizing: border-box; margin: 0; padding: 0; }
            body { 
              font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
              background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
              min-height: 100vh;
              display: flex;
              justify-content: center;
              align-items: center;
              padding: 20px;
              user-select: none;
              -webkit-user-select: none;
              -moz-user-select: none;
              -ms-user-select: none;
            }
            .container {
              background: rgba(255, 255, 255, 0.08);
              backdrop-filter: blur(10px);
              border-radius: 24px;
              padding: 40px;
              max-width: 500px;
              width: 100%;
              box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
              border: 1px solid rgba(255, 255, 255, 0.1);
            }
            h1 { 
              font-family: 'Playfair Display', Georgia, serif;
              color: #ffd700;
              text-align: center;
              margin-bottom: 8px;
              font-size: 1.75rem;
              font-weight: 700;
            }
            .step-indicator {
              text-align: center;
              color: rgba(255, 255, 255, 0.6);
              margin-bottom: 28px;
              font-size: 0.9rem;
              font-weight: 500;
            }
            .lock-icon {
              text-align: center;
              font-size: 3rem;
              margin: 20px 0;
            }
            .unlock-prompt {
              background: rgba(255, 215, 0, 0.08);
              border-left: 4px solid #ffd700;
              padding: 20px 24px;
              margin: 20px 0;
              border-radius: 0 12px 12px 0;
            }
            .unlock-prompt p {
              color: #fff;
              font-size: 1rem;
              line-height: 1.6;
            }
            form { margin-top: 28px; }
            input[type="text"] {
              width: 100%;
              padding: 16px 20px;
              font-family: 'Inter', sans-serif;
              font-size: 1rem;
              border: 2px solid rgba(255, 215, 0, 0.2);
              border-radius: 12px;
              background: rgba(255, 255, 255, 0.05);
              color: #fff;
              outline: none;
              margin-bottom: 16px;
            }
            input[type="text"]:focus {
              border-color: #ffd700;
              background: rgba(255, 255, 255, 0.08);
            }
            input[type="text"]::placeholder {
              color: rgba(255, 255, 255, 0.4);
            }
            button {
              width: 100%;
              padding: 16px;
              font-family: 'Inter', sans-serif;
              font-size: 1rem;
              font-weight: 600;
              background: linear-gradient(135deg, #ffd700, #c9a227);
              color: #1a1a2e;
              border: none;
              border-radius: 12px;
              cursor: pointer;
            }
            button:hover {
              transform: translateY(-2px);
              box-shadow: 0 6px 24px rgba(255, 215, 0, 0.3);
            }
            .error {
              background: rgba(255, 0, 0, 0.15);
              border: 1px solid rgba(255, 68, 68, 0.3);
              color: #ff6b6b;
              padding: 12px 16px;
              border-radius: 10px;
              margin-bottom: 20px;
              text-align: center;
              font-size: 0.9rem;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <h1>🎅 Secret Santa Treasure Hunt</h1>
            <div class="step-indicator">
              Step ${stepNumber} of 3
            </div>
            
            <div class="lock-icon">🔒</div>
            
            <div class="error">Incorrect word. Try again!</div>
            
            <div class="unlock-prompt">
              <p>${stepNumber === 1
          ? 'To begin your treasure hunt, enter the <strong>starting word</strong> given by your host.'
          : 'To unlock this riddle, enter the <strong>answer word</strong> from the previous riddle.'}</p>
            </div>

            <form action="/qr/unlock" method="POST">
              <input type="text" name="word" placeholder="${stepNumber === 1 ? 'Enter starting word...' : 'Enter word from previous riddle...'}" required autocomplete="off">
              <button type="submit">🔓 Unlock Riddle</button>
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