import { Riddle } from '../types';

// Pre-generated stable IDs using nanoid
const IDS = {
    nature1: 'Xt7kP2mQwL9vN3hR',
    nature2: 'Bf4jY8cZaE1sK6uD',
    nature3: 'Hm2nW5xVgT0pJ9qA',
    ocean1: 'Cz6rF3bUoI8yS4eL',
    ocean2: 'Qk1dM7wXnG5tH2vP',
    ocean3: 'Uj9sA4fRcY0mE8iB',
    space1: 'Lw3pK6hZbN2qD7xT',
    space2: 'Ov5tJ1gMaS9rF4cU',
    space3: 'Yn8eH2kWdP6vB0jQ',
    kitchen1: 'Gi4xR7mLfT3sA9nZ',
    kitchen2: 'Xc0qU5bYhK8wE2pJ',
    kitchen3: 'Md6vN1tFoS4jH7rC',
    music1: 'Pk9aW3eZgB5xQ8mL',
    music2: 'Tf2hJ6cRnY0dU4sV',
    music3: 'Aw7iM1pKbE9qG5tO',
};

export const categories = ['nature', 'ocean', 'space', 'kitchen', 'music'];

export const riddles: Riddle[] = [
    // Category: Nature (IDs nature1-nature3)
    {
        id: IDS.nature1,
        category: 'nature',
        riddle: 'I have branches but no fruit, trunk but no car, leaves but no book. What am I?',
        password: 'START',
        nextStep: IDS.nature2
    },
    {
        id: IDS.nature2,
        category: 'nature',
        riddle: 'I fall from the sky but I am not rain, I am white and cold but not ice cream. What am I?',
        password: 'TREE',
        nextStep: IDS.nature3
    },
    {
        id: IDS.nature3,
        category: 'nature',
        riddle: 'I bloom in spring, wilt in winter, bees love me and I smell divine. What am I?',
        password: 'SNOW',
        nextStep: null
    },

    // Category: Ocean (IDs ocean1-ocean3)
    {
        id: IDS.ocean1,
        category: 'ocean',
        riddle: 'I have waves but no beach, depth but no measure, salt but no pepper. What am I?',
        password: 'START',
        nextStep: IDS.ocean2
    },
    {
        id: IDS.ocean2,
        category: 'ocean',
        riddle: 'Eight arms I have, ink I spray, in the deep ocean is where I stay. What am I?',
        password: 'SEA',
        nextStep: IDS.ocean3
    },
    {
        id: IDS.ocean3,
        category: 'ocean',
        riddle: 'I am the king of the ocean, with fins so grand, feared by all who swim or stand. What am I?',
        password: 'OCTOPUS',
        nextStep: null
    },

    // Category: Space (IDs space1-space3)
    {
        id: IDS.space1,
        category: 'space',
        riddle: 'I light up the night but I am not a lamp, I have craters but no acne. What am I?',
        password: 'START',
        nextStep: IDS.space2
    },
    {
        id: IDS.space2,
        category: 'space',
        riddle: 'I twinkle at night, millions of miles away, nuclear fusion keeps me burning every day. What am I?',
        password: 'MOON',
        nextStep: IDS.space3
    },
    {
        id: IDS.space3,
        category: 'space',
        riddle: 'I have rings but no fingers, I am a giant but not alive, sixth from the sun I thrive. What am I?',
        password: 'STAR',
        nextStep: null
    },

    // Category: Kitchen (IDs kitchen1-kitchen3)
    {
        id: IDS.kitchen1,
        category: 'kitchen',
        riddle: 'I am hot inside, door opens wide, food goes in raw and comes out fried. What am I?',
        password: 'START',
        nextStep: IDS.kitchen2
    },
    {
        id: IDS.kitchen2,
        category: 'kitchen',
        riddle: 'I am sharp but not smart, I cut but do not hurt feelings, found in every kitchen. What am I?',
        password: 'OVEN',
        nextStep: IDS.kitchen3
    },
    {
        id: IDS.kitchen3,
        category: 'kitchen',
        riddle: 'I keep things cold, I hum all day, open my door and take food away. What am I?',
        password: 'KNIFE',
        nextStep: null
    },

    // Category: Music (IDs music1-music3)
    {
        id: IDS.music1,
        category: 'music',
        riddle: 'I have keys but no locks, I am grand or upright, black and white make my sound so bright. What am I?',
        password: 'START',
        nextStep: IDS.music2
    },
    {
        id: IDS.music2,
        category: 'music',
        riddle: 'Six strings I have, strum me with care, acoustic or electric, music fills the air. What am I?',
        password: 'PIANO',
        nextStep: IDS.music3
    },
    {
        id: IDS.music3,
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