import { RiddleService } from './riddleService';

describe('RiddleService', () => {
  describe('getPathFromRiddleId', () => {
    it('should extract path from riddle ID', () => {
      expect(RiddleService.getPathFromRiddleId('path1_step1')).toBe('path1');
      expect(RiddleService.getPathFromRiddleId('path2_step3')).toBe('path2');
      expect(RiddleService.getPathFromRiddleId('path5_step4')).toBe('path5');
    });

    it('should return empty string for invalid ID', () => {
      expect(RiddleService.getPathFromRiddleId('invalid')).toBe('');
    });
  });

  describe('getStepNumber', () => {
    it('should extract step number from riddle ID', () => {
      expect(RiddleService.getStepNumber('path1_step1')).toBe(1);
      expect(RiddleService.getStepNumber('path1_step2')).toBe(2);
      expect(RiddleService.getStepNumber('path1_step3')).toBe(3);
      expect(RiddleService.getStepNumber('path1_step4')).toBe(4);
    });

    it('should return 1 for invalid ID', () => {
      expect(RiddleService.getStepNumber('invalid')).toBe(1);
    });
  });

  describe('getRiddleById', () => {
    it('should return riddle for valid ID', () => {
      const riddle = RiddleService.getRiddleById('path1_step1');
      expect(riddle).toBeDefined();
      expect(riddle?.id).toBe('path1_step1');
      expect(riddle?.word).toBe('BENEATH');
    });

    it('should return undefined for invalid ID', () => {
      expect(RiddleService.getRiddleById('invalid')).toBeUndefined();
    });

    it('should return riddle with null values for step 4 (final)', () => {
      const riddle = RiddleService.getRiddleById('path1_step4');
      expect(riddle).toBeDefined();
      expect(riddle?.riddle).toBeNull();
      expect(riddle?.word).toBeNull();
      expect(riddle?.nextStep).toBeNull();
    });
  });

  describe('getPreviousRiddle', () => {
    it('should return undefined for step 1', () => {
      expect(RiddleService.getPreviousRiddle('path1_step1')).toBeUndefined();
    });

    it('should return previous riddle for step 2+', () => {
      const prev = RiddleService.getPreviousRiddle('path1_step2');
      expect(prev?.id).toBe('path1_step1');
      expect(prev?.word).toBe('BENEATH');
    });

    it('should return step 3 riddle for step 4', () => {
      const prev = RiddleService.getPreviousRiddle('path1_step4');
      expect(prev?.id).toBe('path1_step3');
      expect(prev?.word).toBe('ALONE');
    });
  });

  describe('validateUnlockWord', () => {
    describe('Step 1 - Start Words', () => {
      const startWordTests = [
        { path: 'path1_step1', word: 'Submarine' },
        { path: 'path2_step1', word: 'Switzerland' },
        { path: 'path3_step1', word: 'Pluto' },
        { path: 'path4_step1', word: 'Enthalpy' },
        { path: 'path5_step1', word: 'Grenade' },
      ];

      startWordTests.forEach(({ path, word }) => {
        it(`should validate start word "${word}" for ${path}`, () => {
          expect(RiddleService.validateUnlockWord(path, word)).toBe(true);
        });

        it(`should be case-insensitive for "${word}"`, () => {
          expect(RiddleService.validateUnlockWord(path, word.toLowerCase())).toBe(true);
          expect(RiddleService.validateUnlockWord(path, word.toUpperCase())).toBe(true);
        });
      });

      it('should reject wrong start word', () => {
        expect(RiddleService.validateUnlockWord('path1_step1', 'WRONG')).toBe(false);
      });
    });

    describe('Step 2+ - Previous Answer Words', () => {
      it('should validate step 1 answer for step 2', () => {
        expect(RiddleService.validateUnlockWord('path1_step2', 'BENEATH')).toBe(true);
        expect(RiddleService.validateUnlockWord('path1_step2', 'beneath')).toBe(true);
      });

      it('should validate step 2 answer for step 3', () => {
        expect(RiddleService.validateUnlockWord('path1_step3', 'LIFE')).toBe(true);
      });

      it('should validate step 3 answer for step 4', () => {
        expect(RiddleService.validateUnlockWord('path1_step4', 'ALONE')).toBe(true);
      });

      it('should reject wrong answer word', () => {
        expect(RiddleService.validateUnlockWord('path1_step2', 'WRONG')).toBe(false);
      });

      it('should reject start word for step 2', () => {
        expect(RiddleService.validateUnlockWord('path1_step2', 'Submarine')).toBe(false);
      });
    });
  });

  describe('getFinalAnswer', () => {
    const finalAnswers = [
      { path: 'path1', answer: 'Avengers' },
      { path: 'path2', answer: 'Jumanji' },
      { path: 'path3', answer: 'Magnesium' },
      { path: 'path4', answer: 'Pokemon' },
      { path: 'path5', answer: 'Venom' },
    ];

    finalAnswers.forEach(({ path, answer }) => {
      it(`should return "${answer}" for ${path}`, () => {
        expect(RiddleService.getFinalAnswer(path)).toBe(answer);
      });
    });

    it('should return undefined for invalid path', () => {
      expect(RiddleService.getFinalAnswer('invalid')).toBeUndefined();
    });
  });

  describe('initializeSession', () => {
    it('should create session with correct initial state', () => {
      const session = RiddleService.initializeSession('path1_step1');

      expect(session.currentStep).toBe('path1_step1');
      expect(session.path).toBe('path1');
      expect(session.completedSteps).toEqual([]);
      expect(session.unlocked).toBe(false);
    });

    it('should never auto-unlock (unlocked always false)', () => {
      const session1 = RiddleService.initializeSession('path1_step1');
      const session2 = RiddleService.initializeSession('path1_step2');

      expect(session1.unlocked).toBe(false);
      expect(session2.unlocked).toBe(false);
    });

    it('should fallback to path1 for invalid riddle', () => {
      const session = RiddleService.initializeSession('invalid');

      expect(session.currentStep).toBe('path1_step1');
      expect(session.path).toBe('path1');
    });
  });

  describe('validateAnswer', () => {
    it('should validate correct answer for step 1', () => {
      const result = RiddleService.validateAnswer('path1_step1', 'BENEATH');

      expect(result.valid).toBe(true);
      expect(result.nextRiddle?.id).toBe('path1_step2');
      expect(result.isFinal).toBeFalsy();
    });

    it('should be case-insensitive', () => {
      const result = RiddleService.validateAnswer('path1_step1', 'beneath');
      expect(result.valid).toBe(true);
    });

    it('should trim whitespace', () => {
      const result = RiddleService.validateAnswer('path1_step1', '  BENEATH  ');
      expect(result.valid).toBe(true);
    });

    it('should reject wrong answer', () => {
      const result = RiddleService.validateAnswer('path1_step1', 'WRONG');
      expect(result.valid).toBe(false);
    });

    it('should return next riddle for step 3 (step 4 is now final)', () => {
      const result = RiddleService.validateAnswer('path1_step3', 'ALONE');

      expect(result.valid).toBe(true);
      // Step 3 leads to step 4, which is the final reveal
      expect(result.nextRiddle?.id).toBe('path1_step4');
    });
  });

  describe('All Paths Complete Flow', () => {
    const paths = [
      {
        name: 'path1',
        answers: ['BENEATH', 'LIFE', 'ALONE'],
        final: 'Avengers'
      },
      {
        name: 'path2',
        answers: ['ARMS', 'BEAN', 'GUARDING'],
        final: 'Jumanji'
      },
      {
        name: 'path3',
        answers: ['CLASH', 'ABOVE', 'BOARDS'],
        final: 'Magnesium'
      },
      {
        name: 'path4',
        answers: ['BEYOND', 'TREASURES', 'SENTINEL'],
        final: 'Pokemon'
      },
      {
        name: 'path5',
        answers: ['TRUTH', 'PAIRS', 'STREAM'],
        final: 'Venom'
      },
    ];

    paths.forEach(({ name, answers, final }) => {
      it(`should have correct answer chain for ${name}`, () => {
        // Step 1
        const step1 = RiddleService.getRiddleById(`${name}_step1`);
        expect(step1?.word).toBe(answers[0]);

        // Step 2
        const step2 = RiddleService.getRiddleById(`${name}_step2`);
        expect(step2?.word).toBe(answers[1]);

        // Step 3
        const step3 = RiddleService.getRiddleById(`${name}_step3`);
        expect(step3?.word).toBe(answers[2]);

        // Final answer
        expect(RiddleService.getFinalAnswer(name)).toBe(final);
      });
    });
  });
});
