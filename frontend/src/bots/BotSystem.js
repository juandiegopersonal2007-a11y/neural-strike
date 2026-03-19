import * as THREE from 'three';

export default class BotSystem {
    constructor(scene, physics, mapManager, resourceManager) {
        this.scene = scene;
        this.physics = physics;
        this.mapManager = mapManager;
        this.resourceManager = resourceManager;
        this.bots = [];
        this.enabled = false;
        this.playerTeam = 'blue';
    }

    setPlayerTeam(team) {
        this.playerTeam = team === 'red' ? 'red' : 'blue';
    }

    start(options = 5) {
        this.enabled = true;

        const opts = typeof options === 'number'
            ? { friendlyCount: Math.max(1, Math.floor(options / 3)), enemyCount: Math.max(1, options - Math.max(1, Math.floor(options / 3))) }
            : options;

        const friendlyCount = Math.max(0, opts.friendlyCount ?? 2);
        const enemyCount = Math.max(0, opts.enemyCount ?? 3);
        const playerTeam = opts.playerTeam ?? this.playerTeam;

        this.setPlayerTeam(playerTeam);

        for (let i = 0; i < friendlyCount; i++) this.spawnBot(`ally_${i}`, this.playerTeam);
        for (let i = 0; i < enemyCount; i++) this.spawnBot(`enemy_${i}`, this.playerTeam === 'blue' ? 'red' : 'blue');
    }

    spawnBot(id, team) {
        const x = (Math.random() - 0.5) * 50;
        const z = (Math.random() - 0.5) * 50;

        const bodyGeo = new THREE.CapsuleGeometry(0.48, 1.3, 6, 10);
        const toonGrad = this.resourceManager?.getToonGradientMap?.() || null;
        const skinId = team === 'red' ? 'soldier_3' : 'soldier_2';
        const skinTex = this.resourceManager?.getSkinTexture?.(skinId) || null;

        const bodyMat = new THREE.MeshToonMaterial({
            color: team === 'red' ? 0xff5c5c : 0x4bb3ff,
            map: skinTex,
            gradientMap: toonGrad
        });

        const mesh = new THREE.Mesh(bodyGeo, bodyMat);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.position.set(x, 1.0, z);

        const headGeo = new THREE.SphereGeometry(0.33, 14, 12);
        const headMat = new THREE.MeshToonMaterial({
            color: 0xf2f2f7,
            gradientMap: toonGrad
        });
        const head = new THREE.Mesh(headGeo, headMat);
        head.position.set(0, 1.05, 0);
        head.castShadow = true;
        mesh.add(head);

        const visorGeo = new THREE.BoxGeometry(0.45, 0.18, 0.08);
        const visorMat = new THREE.MeshStandardMaterial({
            color: 0x0a0f1a,
            emissive: team === 'red' ? 0x3a0000 : 0x001a3a,
            roughness: 0.2,
            metalness: 0.8
        });
        const visor = new THREE.Mesh(visorGeo, visorMat);
        visor.position.set(0, 1.05, 0.32);
        mesh.add(visor);

        this.scene.add(mesh);
        this.physics.addCollider(mesh);

        this.bots.push({
            id,
            team,
            mesh,
            hp: 100,
            state: 'patrol',
            timer: 0,
            velocity: new THREE.Vector3(),
            fireCooldown: 0.4 + Math.random() * 0.4,
            fireRate: 0.75 + Math.random() * 0.45,
            attackRange: 22,
            chaseRange: 44
        });
    }

    update(delta, playerPosition) {
        if (!this.enabled) return;

        this.bots.forEach(bot => {
            bot.fireCooldown -= delta;

            const target = this.pickTarget(bot, playerPosition);
            if (target.type === 'player_follow') {
                const dist = bot.mesh.position.distanceTo(playerPosition);
                bot.state = dist > 12 ? 'chase' : 'patrol';
                if (bot.state === 'chase') {
                    const dir = new THREE.Vector3().subVectors(playerPosition, bot.mesh.position);
                    dir.y = 0;
                    dir.normalize();
                    bot.mesh.position.addScaledVector(dir, 3.0 * delta);
                    bot.mesh.lookAt(playerPosition.x, bot.mesh.position.y, playerPosition.z);
                }
                if (bot.mesh.position.y > 1.0) bot.mesh.position.y = 1.0;
                return;
            }

            const targetPos = target.type === 'player' ? playerPosition : target.bot.mesh.position;
            const dist = bot.mesh.position.distanceTo(targetPos);

            if (dist < bot.attackRange) bot.state = 'attack';
            else if (dist < bot.chaseRange) bot.state = 'chase';
            else bot.state = 'patrol';

            if (bot.state === 'chase' || bot.state === 'attack') {
                const dir = new THREE.Vector3().subVectors(targetPos, bot.mesh.position);
                dir.y = 0;
                dir.normalize();

                const speed = bot.team === this.playerTeam ? 3.3 : 3.6;
                if (dist > 6 || bot.state === 'chase') bot.mesh.position.addScaledVector(dir, speed * delta);

                bot.mesh.lookAt(targetPos.x, bot.mesh.position.y, targetPos.z);

                if (bot.state === 'attack') this.botShoot(bot, target, playerPosition);
            } else {
                bot.timer += delta;
                if (bot.timer > 2.2) {
                    bot.timer = 0;
                    bot.velocity.set((Math.random() - 0.5) * 3.2, 0, (Math.random() - 0.5) * 3.2);
                }
                bot.mesh.position.addScaledVector(bot.velocity, delta);
            }

            if (bot.mesh.position.y > 1.0) bot.mesh.position.y = 1.0;
        });
    }

    pickTarget(bot, playerPosition) {
        if (bot.team !== this.playerTeam) return { type: 'player' };

        let best = null;
        let bestDist = Infinity;
        for (const other of this.bots) {
            if (other.team === bot.team) continue;
            const d = bot.mesh.position.distanceTo(other.mesh.position);
            if (d < bestDist) {
                best = other;
                bestDist = d;
            }
        }

        if (best && bestDist < bot.chaseRange) return { type: 'bot', bot: best };
        return { type: 'player_follow' };
    }

    botShoot(bot, target, playerPosition) {
        if (bot.fireCooldown > 0) return;
        bot.fireCooldown = bot.fireRate;

        const origin = bot.mesh.position.clone().add(new THREE.Vector3(0, 1.35, 0));
        const targetPos = target.type === 'bot'
            ? target.bot.mesh.position.clone().add(new THREE.Vector3(0, 1.2, 0))
            : playerPosition.clone().add(new THREE.Vector3(0, 0.9, 0));

        const dist = origin.distanceTo(targetPos);
        if (dist > bot.attackRange) return;

        const dir = new THREE.Vector3().subVectors(targetPos, origin).normalize();
        const spread = (target.type === 'bot' ? 0.04 : 0.035) + (dist / bot.attackRange) * 0.05;
        dir.x += (Math.random() - 0.5) * spread;
        dir.y += (Math.random() - 0.5) * spread;
        dir.z += (Math.random() - 0.5) * spread;
        dir.normalize();

        const allEnv = this.mapManager?.environmentMeshes || [];
        const obstacles = allEnv.filter(m => m?.geometry?.type !== 'PlaneGeometry');

        const raycaster = new THREE.Raycaster(origin, dir, 0, dist);
        const wallHits = raycaster.intersectObjects(obstacles, true);
        const blocked = wallHits.length && wallHits[0].distance < dist;
        const lineEnd = blocked ? wallHits[0].point : origin.clone().addScaledVector(dir, dist);
        const lineMat = new THREE.LineBasicMaterial({ color: bot.team === 'red' ? 0xff3b3b : 0x2aa7ff });
        const lineGeo = new THREE.BufferGeometry().setFromPoints([origin, lineEnd]);
        const line = new THREE.Line(lineGeo, lineMat);
        this.scene.add(line);
        setTimeout(() => {
            this.scene.remove(line);
            lineGeo.dispose();
            lineMat.dispose();
        }, 70);

        if (target.type === 'bot') {
            if (blocked) return;
            const botMeshes = this.bots.filter(b => b.id !== bot.id).map(b => b.mesh);
            const hitCheck = raycaster.intersectObjects([...botMeshes], true);
            if (!hitCheck.length) return;
            if (hitCheck[0].object !== target.bot.mesh) return;
            this.applyDamageToBot(target.bot, 12 + Math.floor(Math.random() * 4));
            return;
        }

        if (bot.team === this.playerTeam) return;
        if (blocked) return;

        const hitChance = THREE.MathUtils.clamp(0.08 + (1 - dist / bot.attackRange) * 0.22, 0.06, 0.35);
        if (Math.random() < hitChance) window.gameInstance?.takeDamage?.(5 + Math.floor(Math.random() * 3));
    }

    applyDamageToBot(bot, dmg) {
        bot.hp -= dmg;
        const mat = bot.mesh.material;
        if (mat && mat.color) mat.color.setHex(0xffffff);
        setTimeout(() => {
            const base = bot.team === 'red' ? 0xff5c5c : 0x4bb3ff;
            if (mat && mat.color) mat.color.setHex(base);
        }, 80);

        if (bot.hp <= 0) {
            const dropPos = bot.mesh.position.clone();
            const team = bot.team;
            this.removeBot(bot.id);
            setTimeout(() => this.spawnBot(`respawn_${Math.floor(Math.random() * 99999)}`, bot.team), 2500);
            return { killed: true, dropPos, team };
        }
        return { killed: false, dropPos: null, team: bot.team };
    }

    checkHit(raycaster, attackerTeam = this.playerTeam) {
        const intersects = raycaster.intersectObjects(this.bots.map(b => b.mesh));
        if (intersects.length > 0) {
            const hitBotMesh = intersects[0].object;
            const bot = this.bots.find(b => b.mesh === hitBotMesh);
            if (bot) {
                if (bot.team === attackerTeam) return { hit: false, killed: false };
                const res = this.applyDamageToBot(bot, 25);
                return { hit: true, killed: res.killed, dropPos: res.dropPos, team: res.team };
            }
        }
        return { hit: false, killed: false };
    }

    removeBot(id) {
        const index = this.bots.findIndex(b => b.id === id);
        if (index !== -1) {
            const bot = this.bots[index];
            this.scene.remove(bot.mesh);
            this.bots.splice(index, 1);
        }
    }
}
