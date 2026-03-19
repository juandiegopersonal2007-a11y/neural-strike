import * as THREE from 'three';
import { ASSETS } from '../config/Assets.js';

export default class WeaponSystem {
    constructor(camera, scene) {
        this.camera = camera;
        this.scene = scene;
        this.isAiming = false;
        this.canShoot = true;
        this.ammo = 30;
        this.maxAmmo = 90;
        
        this.weaponGroup = new THREE.Group();
        this.createWeaponModel();
        this.camera.add(this.weaponGroup);
        
        this.weaponGroup.position.set(0.3, -0.3, -0.5);
        
        this.muzzleLight = new THREE.PointLight(0xffaa00, 0, 5);
        this.muzzleLight.position.set(0, 0.1, -1);
        this.weaponGroup.add(this.muzzleLight);
    }

    createWeaponModel() {
        const bodyGeo = new THREE.BoxGeometry(0.1, 0.15, 0.6);
        const bodyMat = new THREE.MeshStandardMaterial({ color: 0x333333 });
        const body = new THREE.Mesh(bodyGeo, bodyMat);
        
        const barrelGeo = new THREE.CylinderGeometry(0.03, 0.03, 0.4);
        const barrelMat = new THREE.MeshStandardMaterial({ color: 0x111111 });
        const barrel = new THREE.Mesh(barrelGeo, barrelMat);
        barrel.rotation.x = Math.PI / 2;
        barrel.position.z = -0.4;
        
        const scopeGeo = new THREE.BoxGeometry(0.06, 0.06, 0.2);
        const scopeMat = new THREE.MeshStandardMaterial({ color: 0x000000 });
        const scope = new THREE.Mesh(scopeGeo, scopeMat);
        scope.position.y = 0.12;
        
        this.weaponGroup.add(body, barrel, scope);
    }

    update(delta) {
        if (this.muzzleLight.intensity > 0) {
            this.muzzleLight.intensity -= delta * 20;
        }
    }

    shoot() {
        if (!this.canShoot || this.ammo <= 0) return false;
        
        this.ammo--;
        this.canShoot = false;
        setTimeout(() => { this.canShoot = true; }, 100);

        this.weaponGroup.position.z += 0.1;
        setTimeout(() => { this.weaponGroup.position.z -= 0.1; }, 50);

        this.muzzleLight.intensity = 2;

        return true;
    }
}