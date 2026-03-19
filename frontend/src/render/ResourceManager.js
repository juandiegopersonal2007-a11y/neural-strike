import * as THREE from 'three';
import { ASSETS } from '../config/Assets.js';

export default class ResourceManager {
    constructor() {
        this.textureLoader = new THREE.TextureLoader();
        this.cache = new Map();

        this.foodSkins = [
            'burger', 'pizza', 'hotdog', 'sushi', 'donut',
            'taco', 'fries', 'soda', 'icecream', 'cookie',
            'popcorn', 'bacon', 'egg', 'cheese', 'sandwich', 'watermelon'
        ];
    }

    loadTexture(url) {
        if (this.cache.has(url)) return this.cache.get(url);

        const texture = this.textureLoader.load(url, (tex) => {
            tex.colorSpace = THREE.SRGBColorSpace;
            tex.wrapS = THREE.RepeatWrapping;
            tex.wrapT = THREE.RepeatWrapping;
            tex.anisotropy = 8;
        });

        this.cache.set(url, texture);
        return texture;
    }

    getToonGradientMap() {
        const key = 'toon_gradient_map';
        if (this.cache.has(key)) return this.cache.get(key);

        const canvas = document.createElement('canvas');
        canvas.width = 256;
        canvas.height = 1;
        const ctx = canvas.getContext('2d');
        const gradient = ctx.createLinearGradient(0, 0, 256, 0);
        gradient.addColorStop(0.0, '#0b0f18');
        gradient.addColorStop(0.55, '#3a4a6a');
        gradient.addColorStop(0.75, '#a6d8ff');
        gradient.addColorStop(1.0, '#ffffff');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 256, 1);

        const tex = new THREE.CanvasTexture(canvas);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.minFilter = THREE.NearestFilter;
        tex.magFilter = THREE.NearestFilter;
        tex.generateMipmaps = false;

        this.cache.set(key, tex);
        return tex;
    }

    getFloorTexture(mapId) {
        const key = `floor_${mapId}`;
        if (this.cache.has(key)) return this.cache.get(key);

        const floorKey = mapId === 'industrial' ? 'factory' : mapId === 'scifi' ? 'space' : mapId;
        const url = ASSETS?.textures?.floors?.[floorKey];
        if (!url) return null;

        const tex = this.loadTexture(url);
        tex.repeat.set(32, 32);
        this.cache.set(key, tex);
        return tex;
    }

    getSkinTexture(skinId) {
        if (this.foodSkins.includes(skinId)) {
            return this.generateFoodSkin(skinId);
        }

        if (ASSETS.skins && ASSETS.skins[skinId]) {
            return this.loadTexture(ASSETS.skins[skinId].url);
        }

        return this.generateFoodSkin(this.foodSkins[Math.floor(Math.random() * this.foodSkins.length)]);
    }

    getSkinColor(skinId) {
        return 0xffffff;
    }

    generateFoodSkin(type) {
        const key = `skin_${type}`;
        if (this.cache.has(key)) return this.cache.get(key);

        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 512;
        const ctx = canvas.getContext('2d');

        ctx.fillStyle = '#FFE0BD';
        ctx.fillRect(0, 0, 512, 512);

        switch (type) {
            case 'burger':
                this.drawPattern(ctx, '#8B4513', 'bun');
                this.drawLayer(ctx, 100, '#008000');
                this.drawLayer(ctx, 200, '#8B0000');
                this.drawLayer(ctx, 300, '#FFFF00');
                break;
            case 'hotdog':
                ctx.fillStyle = '#DAA520';
                ctx.fillRect(0, 0, 512, 512);
                ctx.fillStyle = '#8B0000';
                ctx.fillRect(200, 0, 112, 512);
                ctx.strokeStyle = '#FFFF00';
                ctx.lineWidth = 10;
                ctx.beginPath();
                ctx.moveTo(256, 0);
                for (let i = 0; i < 512; i += 20) ctx.lineTo(256 + Math.sin(i * 0.1) * 20, i);
                ctx.stroke();
                break;
            case 'sushi':
                ctx.fillStyle = '#FFFFFF';
                ctx.fillRect(0, 0, 512, 512);
                ctx.fillStyle = '#000000';
                ctx.fillRect(100, 0, 312, 512);
                ctx.fillStyle = '#FA8072';
                ctx.beginPath();
                ctx.arc(256, 256, 80, 0, Math.PI * 2);
                ctx.fill();
                break;
            case 'donut':
                ctx.fillStyle = '#D4A574';
                ctx.beginPath();
                ctx.arc(256, 256, 150, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = '#FFFFFF';
                ctx.beginPath();
                ctx.arc(256, 256, 70, 0, Math.PI * 2);
                ctx.fill();
                this.drawSprinkles(ctx);
                break;
            case 'taco':
                ctx.fillStyle = '#D2B48C';
                ctx.fillRect(0, 0, 512, 512);
                this.drawLayer(ctx, 150, '#8B4513');
                this.drawLayer(ctx, 250, '#00FF00');
                this.drawLayer(ctx, 350, '#FF0000');
                break;
            case 'fries':
                ctx.fillStyle = '#FF0000';
                ctx.fillRect(0, 0, 512, 512);
                ctx.fillStyle = '#FFFF00';
                for (let i = 0; i < 10; i++) ctx.fillRect(100 + i * 30, 0, 20, 300);
                break;
            case 'soda':
                ctx.fillStyle = '#FF4500';
                ctx.fillRect(0, 0, 512, 512);
                ctx.fillStyle = '#FFFFFF';
                ctx.font = 'bold 100px Arial';
                ctx.fillText('COLA', 100, 250);
                break;
            case 'icecream':
                ctx.fillStyle = '#D2B48C';
                ctx.fillRect(0, 0, 512, 512);
                this.drawGrid(ctx, '#8B4513');
                ctx.fillStyle = '#FFC0CB';
                ctx.beginPath();
                ctx.arc(256, 100, 150, 0, Math.PI * 2);
                ctx.fill();
                break;
            case 'cookie':
                ctx.fillStyle = '#D2691E';
                ctx.fillRect(0, 0, 512, 512);
                this.drawCircles(ctx, '#3E2723', 30);
                break;
            case 'popcorn':
                ctx.fillStyle = '#FFFFFF';
                ctx.fillRect(0, 0, 512, 512);
                this.drawCircles(ctx, '#FFFF00', 100);
                break;
            case 'bacon':
                ctx.fillStyle = '#8B0000';
                ctx.fillRect(0, 0, 512, 512);
                ctx.fillStyle = '#FFC0CB';
                for (let i = 0; i < 512; i += 60) ctx.fillRect(0, i, 512, 20);
                break;
            case 'egg':
                ctx.fillStyle = '#FFFFFF';
                ctx.fillRect(0, 0, 512, 512);
                ctx.fillStyle = '#FFD700';
                ctx.beginPath();
                ctx.arc(256, 256, 100, 0, Math.PI * 2);
                ctx.fill();
                break;
            case 'cheese':
                ctx.fillStyle = '#FFD700';
                ctx.fillRect(0, 0, 512, 512);
                this.drawCircles(ctx, '#DAA520', 15);
                break;
            case 'sandwich':
                ctx.fillStyle = '#F5DEB3';
                ctx.fillRect(0, 0, 512, 512);
                this.drawLayer(ctx, 100, '#8B4513');
                this.drawLayer(ctx, 200, '#FFFF00');
                break;
            case 'watermelon':
                ctx.fillStyle = '#006400';
                ctx.fillRect(0, 0, 512, 512);
                ctx.fillStyle = '#FF0000';
                ctx.fillRect(50, 50, 412, 412);
                this.drawCircles(ctx, '#000000', 40);
                break;
        }

        const texture = new THREE.CanvasTexture(canvas);
        this.cache.set(key, texture);
        return texture;
    }

    drawLayer(ctx, y, color) {
        ctx.fillStyle = color;
        ctx.fillRect(0, y, 512, 50);
    }

    drawCircles(ctx, color, count) {
        ctx.fillStyle = color;
        for (let i = 0; i < count; i++) {
            ctx.beginPath();
            ctx.arc(Math.random() * 512, Math.random() * 512, 20 + Math.random() * 30, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    drawSprinkles(ctx) {
        const colors = ['#FF0000', '#00FF00', '#0000FF', '#FFFF00'];
        for (let i = 0; i < 50; i++) {
            ctx.fillStyle = colors[Math.floor(Math.random() * colors.length)];
            ctx.fillRect(Math.random() * 512, Math.random() * 512, 10, 30);
        }
    }

    drawGrid(ctx, color) {
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        for (let i = 0; i < 512; i += 50) {
            ctx.beginPath();
            ctx.moveTo(0, i);
            ctx.lineTo(512, i);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(i, 0);
            ctx.lineTo(i, 512);
            ctx.stroke();
        }
    }

    getSkyTexture(type) {
        return this.generateSkyTexture(type);
    }

    generateSkyTexture(type) {
        const key = `sky_${type}`;
        if (this.cache.has(key)) return this.cache.get(key);

        const canvas = document.createElement('canvas');
        canvas.width = 1024;
        canvas.height = 512;
        const ctx = canvas.getContext('2d');

        const gradient = ctx.createLinearGradient(0, 0, 0, 512);

        switch (type) {
            case 'urban':
                gradient.addColorStop(0, '#1E90FF');
                gradient.addColorStop(1, '#87CEEB');
                break;
            case 'industrial':
                gradient.addColorStop(0, '#2F4F4F');
                gradient.addColorStop(0.5, '#CD5C5C');
                gradient.addColorStop(1, '#696969');
                break;
            case 'desert':
                gradient.addColorStop(0, '#87CEEB');
                gradient.addColorStop(1, '#E0FFFF');
                break;
            case 'scifi':
                gradient.addColorStop(0, '#000000');
                gradient.addColorStop(1, '#191970');
                break;
            default:
                gradient.addColorStop(0, '#87CEEB');
                gradient.addColorStop(1, '#FFFFFF');
        }

        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 1024, 512);

        if (type === 'scifi') {
            this.drawCircles(ctx, '#FFFFFF', 500);
        } else if (type === 'desert') {
            ctx.fillStyle = '#FFD700';
            ctx.beginPath();
            ctx.arc(800, 100, 60, 0, Math.PI * 2);
            ctx.fill();
        }

        const texture = new THREE.CanvasTexture(canvas);
        texture.mapping = THREE.EquirectangularReflectionMapping;
        this.cache.set(key, texture);
        return texture;
    }

    drawPattern(ctx, color, style) {
        ctx.fillStyle = color;
        ctx.fillRect(0, 0, 512, 512);
    }
}
