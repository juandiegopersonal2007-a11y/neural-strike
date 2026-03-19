import * as THREE from 'three';

export default class PhysicsSystem {
    constructor() {
        this.colliders = [];
        this.playerRadius = 0.4;
        this.playerHeight = 1.8;
        this.stepHeight = 0.3;
        this.gravity = 29.4;
        this.friction = 0.1;
        this.airResistance = 0.02;
    }

    addCollider(mesh) {
        if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
        const box = new THREE.Box3().setFromObject(mesh);
        this.colliders.push({ 
            mesh, 
            box,
            staticBody: true
        });
    }

    clearColliders() {
        this.colliders = [];
    }

    getGroundDistance(position) {
        const checkPos = position.clone();
        let minDistance = Infinity;
        
        for (const collider of this.colliders) {
            if (checkPos.y > collider.box.max.y) {
                const closestPoint = collider.box.clampPoint(checkPos, new THREE.Vector3());
                if (Math.abs(closestPoint.x - checkPos.x) < this.playerRadius && 
                    Math.abs(closestPoint.z - checkPos.z) < this.playerRadius) {
                    const distance = checkPos.y - collider.box.max.y;
                    if (distance >= 0 && distance < minDistance) {
                        minDistance = distance;
                    }
                }
            }
        }
        
        return minDistance === Infinity ? Infinity : minDistance;
    }

    checkCollisionXZ(position) {
        let corrected = position.clone();
        
        let playerBoxXZ = new THREE.Box3(
            new THREE.Vector3(corrected.x - this.playerRadius, corrected.y, corrected.z - this.playerRadius),
            new THREE.Vector3(corrected.x + this.playerRadius, corrected.y + this.playerHeight, corrected.z + this.playerRadius)
        );

        for (const collider of this.colliders) {
            collider.box.setFromObject(collider.mesh);

            if (playerBoxXZ.intersectsBox(collider.box)) {
                const overlapX = Math.min(playerBoxXZ.max.x, collider.box.max.x) - Math.max(playerBoxXZ.min.x, collider.box.min.x);
                const overlapY = Math.min(playerBoxXZ.max.y, collider.box.max.y) - Math.max(playerBoxXZ.min.y, collider.box.min.y);
                const overlapZ = Math.min(playerBoxXZ.max.z, collider.box.max.z) - Math.max(playerBoxXZ.min.z, collider.box.min.z);

                if (overlapY <= 0.001) continue;

                const playerCenter = playerBoxXZ.getCenter(new THREE.Vector3());
                const colliderCenter = collider.box.getCenter(new THREE.Vector3());
                const eps = 0.001;

                if (overlapX < overlapZ) {
                    const dir = playerCenter.x >= colliderCenter.x ? 1 : -1;
                    corrected.x += dir * (overlapX + eps);
                } else {
                    const dir = playerCenter.z >= colliderCenter.z ? 1 : -1;
                    corrected.z += dir * (overlapZ + eps);
                }

                playerBoxXZ = new THREE.Box3(
                    new THREE.Vector3(corrected.x - this.playerRadius, corrected.y, corrected.z - this.playerRadius),
                    new THREE.Vector3(corrected.x + this.playerRadius, corrected.y + this.playerHeight, corrected.z + this.playerRadius)
                );
            }
        }
        
        return corrected;
    }

    checkCollisionY(position, velocity) {
        const playerBox = new THREE.Box3(
            new THREE.Vector3(position.x - this.playerRadius, position.y, position.z - this.playerRadius),
            new THREE.Vector3(position.x + this.playerRadius, position.y + this.playerHeight, position.z + this.playerRadius)
        );

        let corrected = position.clone();
        let canJump = false;

        for (const collider of this.colliders) {
            collider.box.setFromObject(collider.mesh);
            if (playerBox.intersectsBox(collider.box)) {
                const dy = playerBox.max.y - collider.box.max.y;
                const dyBottom = collider.box.min.y - playerBox.min.y;
                
                if (velocity.y < 0 && dy > -0.1 && dyBottom > -0.1) {
                    corrected.y = collider.box.max.y;
                    velocity.y = 0;
                    canJump = true;
                } else if (velocity.y > 0 && dy < 0.1) {
                    corrected.y = collider.box.min.y - this.playerHeight;
                    velocity.y = 0;
                }
            }
        }
        
        if (corrected.y < 0) {
            corrected.y = 0;
            velocity.y = 0;
            canJump = true;
        }

        return { position: corrected, canJump };
    }

    applyPhysics(position, velocity, delta) {
        velocity.y -= this.gravity * delta;
        velocity.y *= (1 - this.airResistance);

        position.x += velocity.x * delta;
        position.z += velocity.z * delta;
        
        position = this.checkCollisionXZ(position);

        position.y += velocity.y * delta;
        
        const result = this.checkCollisionY(position, velocity);
        position = result.position;

        return { position, velocity, canJump: result.canJump };
    }

    raycast(origin, direction) {
        const raycaster = new THREE.Raycaster(origin, direction);
        const intersects = raycaster.intersectObjects(this.colliders.map(c => c.mesh));
        return intersects.length > 0 ? intersects[0] : null;
    }
}
