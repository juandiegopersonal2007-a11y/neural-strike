export const ASSETS = {
    textures: {
        floors: {
            urban: 'https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/terrain/grasslight-big.jpg',
            factory: 'https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/crate.gif',
            desert: 'https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/terrain/backgroundsummer.jpg',
            space: 'https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/metal/Sci-Fi_Hull_002_basecolor.jpg'
        },
        skybox: {
            day: 'https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/cube/skyboxsun25deg/',
            night: 'https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/cube/MilkyWay/'
        }
    },
    skins: {
        soldier_1: {
            name: "Commando Green",
            url: "https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/uv_grid_opengl.jpg", // Placeholder mapping
            color: 0x2E8B57
        },
        soldier_2: {
            name: "Urban Ops",
            url: "https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/brick_diffuse.jpg",
            color: 0x708090
        },
        soldier_3: {
            name: "Sand Storm",
            url: "https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/disturb.jpg",
            color: 0xF4A460
        },
        soldier_4: {
            name: "Cyber Punk",
            url: "https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/colors.png",
            color: 0xFF00FF
        }
    },
    weapons: {
        rifle: {
            model: null, // Procedural
            texture: 'https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/hardwood2_diffuse.jpg',
            sound: 'shoot.mp3'
        }
    }
};