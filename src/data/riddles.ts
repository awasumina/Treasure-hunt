import { Riddle } from '../types';

// 5 categories, 3 riddles each = 15 riddles
// Each category follows: riddle1 -> riddle2 -> riddle3 -> final answer

export const riddles: Riddle[] = [
    // Category: Nature (IDs 1-3)
    {
        id: 1,
        category: 'nature',
        riddle: 'I have branches but no fruit, trunk but no car, leaves but no book. What am I?',
        password: 'START',
        nextStep: 2
    },
    {
        id: 2,
        category: 'nature',
        riddle: 'I fall from the sky but I am not rain, I am white and cold but not ice cream. What am I?',
        password: 'TREE',
        nextStep: 3
    },
    {
        id: 3,
        category: 'nature',
        riddle: 'I bloom in spring, wilt in winter, bees love me and I smell divine. What am I?',
        password: 'SNOW',
        nextStep: null
    },

    // Category: Ocean (IDs 4-6)
    {
        id: 4,
        category: 'ocean',
        riddle: 'I have waves but no beach, depth but no measure, salt but no pepper. What am I?',
        password: 'START',
        nextStep: 5
    },
    {
        id: 5,
        category: 'ocean',
        riddle: 'Eight arms I have, ink I spray, in the deep ocean is where I stay. What am I?',
        password: 'SEA',
        nextStep: 6
    },
    {
        id: 6,
        category: 'ocean',
        riddle: 'I am the king of the ocean, with fins so grand, feared by all who swim or stand. What am I?',
        password: 'OCTOPUS',
        nextStep: null
    },

    // Category: Space (IDs 7-9)
    {
        id: 7,
        category: 'space',
        riddle: 'I light up the night but I am not a lamp, I have craters but no acne. What am I?',
        password: 'START',
        nextStep: 8
    },
    {
        id: 8,
        category: 'space',
        riddle: 'I twinkle at night, millions of miles away, nuclear fusion keeps me burning every day. What am I?',
        password: 'MOON',
        nextStep: 9
    },
    {
        id: 9,
        category: 'space',
        riddle: 'I have rings but no fingers, I am a giant but not alive, sixth from the sun I thrive. What am I?',
        password: 'STAR',
        nextStep: null
    },

    // Category: Kitchen (IDs 10-12)
    {
        id: 10,
        category: 'kitchen',
        riddle: 'I am hot inside, door opens wide, food goes in raw and comes out fried. What am I?',
        password: 'START',
        nextStep: 11
    },
    {
        id: 11,
        category: 'kitchen',
        riddle: 'I am sharp but not smart, I cut but do not hurt feelings, found in every kitchen. What am I?',
        password: 'OVEN',
        nextStep: 12
    },
    {
        id: 12,
        category: 'kitchen',
        riddle: 'I keep things cold, I hum all day, open my door and take food away. What am I?',
        password: 'KNIFE',
        nextStep: null
    },

    // Category: Music (IDs 13-15)
    {
        id: 13,
        category: 'music',
        riddle: 'I have keys but no locks, I am grand or upright, black and white make my sound so bright. What am I?',
        password: 'START',
        nextStep: 14
    },
    {
        id: 14,
        category: 'music',
        riddle: 'Six strings I have, strum me with care, acoustic or electric, music fills the air. What am I?',
        password: 'PIANO',
        nextStep: 15
    },
    {
        id: 15,
        category: 'music',
        riddle: 'Beat me with sticks, I make rhythm and sound, in every band I can be found. What am I?',
        password: 'GUITAR',
        nextStep: null
    }
];

// Final answers for each category (revealed after 3rd riddle is solved)
export const finalAnswers: Record<string, { password: string; secretWord: string; message: string }> = {
    nature: {
        password: 'FLOWER',
        secretWord: 'BLOSSOM',
        message: 'Say "BLOSSOM" to the person at the garden gazebo to claim your treasure!'
    },
    ocean: {
        password: 'SHARK',
        secretWord: 'POSEIDON',
        message: 'Say "POSEIDON" to the person at the aquarium entrance to claim your treasure!'
    },
    space: {
        password: 'SATURN',
        secretWord: 'COSMOS',
        message: 'Say "COSMOS" to the person at the planetarium to claim your treasure!'
    },
    kitchen: {
        password: 'FRIDGE',
        secretWord: 'CULINARY',
        message: 'Say "CULINARY" to the person at the cafeteria to claim your treasure!'
    },
    music: {
        password: 'DRUMS',
        secretWord: 'HARMONY',
        message: 'Say "HARMONY" to the person at the music room to claim your treasure!'
    }
};

export const categories = ['nature', 'ocean', 'space', 'kitchen', 'music'];