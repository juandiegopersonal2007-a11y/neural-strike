import * as THREE from 'three';

export default class ItemSystem {
    constructor(scene) {
        this.scene = scene;
        this.items = [];
    }

    update(delta, playerPosition, player) {
        this.items.forEach(item => {
            item.mesh.rotation.y += 2 * delta;
            item.mesh.position.y = 1 + Math.sin(Date.now() * 0.003) * 0.2;
        });

        this.checkCollection(playerPosition, player);
    }

    spawnItem(type, position) {
        let color = 0xFFFFFF;
        let geometry;

        if (type === 'ammo') {
            color = 0x00FF00;
            geometry = new THREE.IcosahedronGeometry(0.35, 0);
        } else {
            color = 0xFFA500;
            geometry = new THREE.SphereGeometry(0.3, 8, 8);
        }

        const material = new THREE.MeshStandardMaterial({
            color: color,
            emissive: color,
            emissiveIntensity: 0.5
        });

        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.copy(position);

        this.scene.add(mesh);

        this.items.push({ mesh, type });
    }

    checkCollection(playerPos, player) {
        for (let i = this.items.length - 1; i >= 0; i--) {
            const item = this.items[i];
            if (item.mesh.position.distanceTo(playerPos) < 1.5) {
                this.applyEffect(item.type, player);

                this.scene.remove(item.mesh);
                this.items.splice(i, 1);
            }
        }
    }

    applyEffect(type, player) {
        console.log(`Collected ${type}`);

        if (type === 'ammo') {
            if (window.gameInstance && window.gameInstance.weaponSystem) {
                window.gameInstance.weaponSystem.ammo = Math.min(
                    window.gameInstance.weaponSystem.ammo + 30,
                    window.gameInstance.weaponSystem.maxAmmo
                );
                window.gameInstance.updateHUD();
            }
        } else if (type === 'grenade') {
            if (window.gameInstance) {
                if (!window.gameInstance.user.grenades) window.gameInstance.user.grenades = 0;
                window.gameInstance.user.grenades += 1;
                console.log("Grenades:", window.gameInstance.user.grenades);
                window.gameInstance.updateHUD();
            }
        }
    }
}
