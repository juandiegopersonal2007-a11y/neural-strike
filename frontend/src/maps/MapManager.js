import * as THREE from 'three';

export default class MapManager {
    constructor(scene, physics, resourceManager) {
        this.scene = scene;
        this.physics = physics;
        this.resourceManager = resourceManager;
        this.maps = [
            { id: 'urban', name: 'Urban City', color: 0x888888, sky: 'urban' },
            { id: 'industrial', name: 'Factory', color: 0x555555, sky: 'industrial' },
            { id: 'desert', name: 'Desert Ops', color: 0xEEDD82, sky: 'desert' },
            { id: 'scifi', name: 'Space Station', color: 0x111111, sky: 'scifi' }
        ];
        this.currentMap = null;
        this.environmentMeshes = [];
    }

    loadMap(mapId) {
        this.clearMap();
        const mapConfig = this.maps.find(m => m.id === mapId) || this.maps[0];
        this.currentMap = mapConfig;

        if (this.resourceManager) {
            this.scene.background = this.resourceManager.getSkyTexture(mapConfig.sky || 'urban');
        }

        const floorGeo = new THREE.PlaneGeometry(200, 200);
        const floorTex = this.resourceManager?.getFloorTexture(mapConfig.id) || null;
        const floorMat = new THREE.MeshStandardMaterial({
            color: floorTex ? 0xffffff : mapConfig.color,
            map: floorTex || null,
            roughness: 1.0,
            metalness: 0.0
        });
        const floor = new THREE.Mesh(floorGeo, floorMat);
        floor.rotation.x = -Math.PI / 2;
        floor.receiveShadow = true;
        this.scene.add(floor);
        this.environmentMeshes.push(floor);

        this.generateObstacles(mapConfig.id);
    }

    generateObstacles(type) {
        const boxGeo = new THREE.BoxGeometry(1, 1, 1);
        let material;

        if (type === 'urban') {
            material = new THREE.MeshStandardMaterial({ color: 0x4f5b66, roughness: 0.9, metalness: 0.05, flatShading: true });
            for (let i = 0; i < 20; i++) {
                const w = 5 + Math.random() * 10;
                const h = 10 + Math.random() * 20;
                const d = 5 + Math.random() * 10;
                const x = (Math.random() - 0.5) * 100;
                const z = (Math.random() - 0.5) * 100;
                if (Math.abs(x) < 10 && Math.abs(z) < 10) continue;

                this.spawnBox(x, h / 2, z, w, h, d, material);
            }
        } else if (type === 'industrial') {
            material = new THREE.MeshStandardMaterial({ color: 0x7a4c2a, roughness: 0.6, metalness: 0.35, flatShading: true });
            for (let i = 0; i < 15; i++) {
                const size = 3;
                const x = (Math.random() - 0.5) * 80;
                const z = (Math.random() - 0.5) * 80;
                if (Math.abs(x) < 5 && Math.abs(z) < 5) continue;

                this.spawnBox(x, size / 2, z, size, size, size * 2, material);
            }
        } else if (type === 'desert') {
            material = new THREE.MeshStandardMaterial({ color: 0xd8c38a, roughness: 0.95, metalness: 0.0, flatShading: true });
            for (let i = 0; i < 30; i++) {
                const s = 2 + Math.random() * 5;
                const x = (Math.random() - 0.5) * 100;
                const z = (Math.random() - 0.5) * 100;
                this.spawnBox(x, s / 2, z, s, s, s, material);
            }
        } else {
            material = new THREE.MeshStandardMaterial({ color: 0x00d5ff, emissive: 0x001f2a, roughness: 0.25, metalness: 0.75, flatShading: true });
            for (let i = 0; i < 10; i++) {
                const x = (Math.random() - 0.5) * 60;
                const z = (Math.random() - 0.5) * 60;
                this.spawnBox(x, 2, z, 1, 4, 10, material);
            }
        }
    }

    spawnBox(x, y, z, w, h, d, material) {
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
        mesh.position.set(x, y, z);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        this.scene.add(mesh);
        this.physics.addCollider(mesh);
        this.environmentMeshes.push(mesh);
    }

    clearMap() {
        this.environmentMeshes.forEach(mesh => {
            this.scene.remove(mesh);
            if (mesh.geometry) mesh.geometry.dispose();
            if (mesh.material) mesh.material.dispose();
        });
        this.environmentMeshes = [];
        this.physics.clearColliders(); // Needs implementation in PhysicsSystem
    }
}
