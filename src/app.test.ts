import request from 'supertest';
import { createApp } from './app';
import { Express } from 'express';

describe('Treasure Hunt Game Flow', () => {
  let app: Express;

  beforeEach(() => {
    app = createApp();
  });

  describe('Landing Page', () => {
    it('should show landing page when no ID is provided', async () => {
      const res = await request(app).get('/qr/scan');

      expect(res.status).toBe(200);
      expect(res.text).toContain('Secret Santa');
      expect(res.text).toContain('Treasure Hunt');
      expect(res.text).toContain('How to Play');
    });

    it('should redirect from home to /qr/scan', async () => {
      const res = await request(app).get('/');

      expect(res.status).toBe(302);
      expect(res.headers.location).toBe('/qr/scan');
    });
  });

  describe('Step 1 - Initial QR Scan', () => {
    it('should show unlock page when scanning QR with valid ID', async () => {
      const res = await request(app).get('/qr/scan?id=path1_step1');

      expect(res.status).toBe(200);
      expect(res.text).toContain('Step 1 of 4');
      expect(res.text).toContain('🔒');
      expect(res.text).toContain('starting word');
    });

    it('should show error and stay on page with wrong start word', async () => {
      const agent = request.agent(app);

      // First scan to create session
      await agent.get('/qr/scan?id=path1_step1');

      // Submit wrong word
      const res = await agent
        .post('/qr/unlock')
        .send('word=WRONGWORD')
        .type('form');

      expect(res.status).toBe(200);
      expect(res.text).toContain('Incorrect word');
      expect(res.text).toContain('Step 1 of 4');
      expect(res.text).toContain('🔒');
    });

    it('should unlock and show riddle with correct start word (Submarine)', async () => {
      const agent = request.agent(app);

      // Scan QR
      await agent.get('/qr/scan?id=path1_step1');

      // Submit correct start word
      const unlockRes = await agent
        .post('/qr/unlock')
        .send('word=Submarine')
        .type('form');

      expect(unlockRes.status).toBe(302);
      expect(unlockRes.headers.location).toBe('/qr/scan');

      // Follow redirect to see riddle
      const riddleRes = await agent.get('/qr/scan');

      expect(riddleRes.status).toBe(200);
      expect(riddleRes.text).toContain('Step 1 of 4');
      expect(riddleRes.text).toContain('beneath your daily path'); // riddle text
      expect(riddleRes.text).toContain('BENEATH'); // answer word
      expect(riddleRes.text).toContain('Remember This Word');
    });

    it('should be case-insensitive for start word', async () => {
      const agent = request.agent(app);

      await agent.get('/qr/scan?id=path1_step1');

      const res = await agent
        .post('/qr/unlock')
        .send('word=submarine') // lowercase
        .type('form');

      expect(res.status).toBe(302); // success redirect
    });
  });

  describe('Step 2 - Second QR Scan', () => {
    it('should require step 1 answer word to unlock step 2', async () => {
      const agent = request.agent(app);

      // Scan step 2 QR directly
      await agent.get('/qr/scan?id=path1_step2');

      // Try wrong word
      const wrongRes = await agent
        .post('/qr/unlock')
        .send('word=WRONGWORD')
        .type('form');

      expect(wrongRes.status).toBe(200);
      expect(wrongRes.text).toContain('Incorrect word');
      expect(wrongRes.text).toContain('previous riddle');
    });

    it('should unlock step 2 with step 1 answer (BENEATH)', async () => {
      const agent = request.agent(app);

      await agent.get('/qr/scan?id=path1_step2');

      const res = await agent
        .post('/qr/unlock')
        .send('word=BENEATH')
        .type('form');

      expect(res.status).toBe(302); // success redirect

      const riddleRes = await agent.get('/qr/scan');
      expect(riddleRes.text).toContain('Step 2 of 4');
      expect(riddleRes.text).toContain('LIFE'); // answer word
    });
  });

  describe('Step 3 - Third QR Scan', () => {
    it('should unlock step 3 with step 2 answer (LIFE)', async () => {
      const agent = request.agent(app);

      await agent.get('/qr/scan?id=path1_step3');

      const res = await agent
        .post('/qr/unlock')
        .send('word=LIFE')
        .type('form');

      expect(res.status).toBe(302);

      const riddleRes = await agent.get('/qr/scan');
      expect(riddleRes.text).toContain('Step 3 of 4');
      expect(riddleRes.text).toContain('ALONE'); // answer word
    });
  });

  describe('Step 4 - Final QR Scan (Secret Word Reveal)', () => {
    it('should show final secret word when step 4 unlocked with step 3 answer', async () => {
      const agent = request.agent(app);

      await agent.get('/qr/scan?id=path1_step4');

      const res = await agent
        .post('/qr/unlock')
        .send('word=ALONE')
        .type('form');

      expect(res.status).toBe(302);

      const finalRes = await agent.get('/qr/scan');
      expect(finalRes.text).toContain('Congratulations');
      expect(finalRes.text).toContain('Avengers'); // final secret word
      expect(finalRes.text).toContain('claim your treasure');
    });

    it('should not show riddle text on final page, only secret word', async () => {
      const agent = request.agent(app);

      await agent.get('/qr/scan?id=path1_step4');
      await agent.post('/qr/unlock').send('word=ALONE').type('form');

      const finalRes = await agent.get('/qr/scan');
      // Should show secret word and completion
      expect(finalRes.text).toContain('Avengers');
      expect(finalRes.text).toContain('Congratulations');
      // Should NOT show riddle header (step 4 has no riddle)
      expect(finalRes.text).not.toContain('Your Riddle');
    });
  });

  describe('All Paths - Start Words', () => {
    const paths = [
      { path: 'path1', startWord: 'Submarine', firstAnswer: 'BENEATH', finalWord: 'Avengers' },
      { path: 'path2', startWord: 'Switzerland', firstAnswer: 'ARMS', finalWord: 'Jumanji' },
      { path: 'path3', startWord: 'Pluto', firstAnswer: 'CLASH', finalWord: 'Magnesium' },
      { path: 'path4', startWord: 'Enthalpy', firstAnswer: 'BEYOND', finalWord: 'Pokemon' },
      { path: 'path5', startWord: 'Grenade', firstAnswer: 'TRUTH', finalWord: 'Venom' },
    ];

    paths.forEach(({ path, startWord, firstAnswer }) => {
      it(`should unlock ${path} with start word "${startWord}"`, async () => {
        const agent = request.agent(app);

        await agent.get(`/qr/scan?id=${path}_step1`);

        const res = await agent
          .post('/qr/unlock')
          .send(`word=${startWord}`)
          .type('form');

        expect(res.status).toBe(302);

        const riddleRes = await agent.get('/qr/scan');
        expect(riddleRes.text).toContain(firstAnswer);
      });
    });
  });

  describe('Error Handling', () => {
    it('should handle invalid riddle ID gracefully', async () => {
      const res = await request(app).get('/qr/scan?id=invalid_id');

      // Should still show unlock page (falls back to path1)
      expect(res.status).toBe(200);
    });

    it('should redirect to landing when posting unlock without session', async () => {
      const res = await request(app)
        .post('/qr/unlock')
        .send('word=test')
        .type('form');

      expect(res.status).toBe(302);
      expect(res.headers.location).toBe('/qr/scan');
    });
  });

  describe('Session Reset', () => {
    it('should reset session and redirect to landing', async () => {
      const agent = request.agent(app);

      // Create session
      await agent.get('/qr/scan?id=path1_step1');

      // Reset
      const res = await agent.get('/qr/reset');

      expect(res.status).toBe(302);
      expect(res.headers.location).toBe('/qr/scan');
    });
  });

  describe('Full Game Flow - Path 1', () => {
    it('should complete entire path 1 journey', async () => {
      const agent = request.agent(app);

      // Step 1: Scan first QR, unlock with start word
      await agent.get('/qr/scan?id=path1_step1');
      await agent.post('/qr/unlock').send('word=Submarine').type('form');
      let res = await agent.get('/qr/scan');
      expect(res.text).toContain('BENEATH');
      expect(res.text).toContain('Remember This Word');

      // Step 2: Scan second QR, unlock with step 1 answer
      await agent.get('/qr/scan?id=path1_step2');
      await agent.post('/qr/unlock').send('word=BENEATH').type('form');
      res = await agent.get('/qr/scan');
      expect(res.text).toContain('LIFE');

      // Step 3: Scan third QR, unlock with step 2 answer
      await agent.get('/qr/scan?id=path1_step3');
      await agent.post('/qr/unlock').send('word=LIFE').type('form');
      res = await agent.get('/qr/scan');
      expect(res.text).toContain('ALONE');

      // Step 4: Scan final QR, unlock with step 3 answer
      await agent.get('/qr/scan?id=path1_step4');
      await agent.post('/qr/unlock').send('word=ALONE').type('form');
      res = await agent.get('/qr/scan');
      expect(res.text).toContain('Congratulations');
      expect(res.text).toContain('Avengers');
    });
  });

  describe('Security - Text Selection', () => {
    it('should have user-select: none to prevent copying', async () => {
      const agent = request.agent(app);

      await agent.get('/qr/scan?id=path1_step1');
      await agent.post('/qr/unlock').send('word=Submarine').type('form');

      const res = await agent.get('/qr/scan');
      expect(res.text).toContain('user-select: none');
    });
  });
});
