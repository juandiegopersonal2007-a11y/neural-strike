import * as THREE from 'three';
import { PointerLockControls } from 'three/examples/jsm/controls/PointerLockControls.js';
import NetworkManager from '../network/NetworkManager.js';
import MapManager from '../maps/MapManager.js';
import PhysicsSystem from '../physics/PhysicsSystem.js';
import ResourceManager from '../render/ResourceManager.js';
import WeaponSystem from '../weapons/WeaponSystem.js';
import BotSystem from '../bots/BotSystem.js';
import ItemSystem from './ItemSystem.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';

export class Game {
    constructor() {
        this.container = document.getElementById('game-container');
        window.gameInstance = this;
        this.hp = 100;
        this.itemSystem = null;
        this._lastDamageAt = -Infinity;
    }

    takeDamage(amount) {
        const now = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
        if (now - this._lastDamageAt < 250) return;
        this._lastDamageAt = now;

        if (!this.hp) this.hp = 100;
        this.hp -= amount;
        this.updateHUD();
        this.flashDamage();
        if (this.hp <= 0) {
            this.hp = 100;
            this.camera.position.set(0, 2, 5);
        }
    }

    flashDamage() {
        const el = document.getElementById('damage-vignette');
        if (!el) return;
        el.classList.remove('active');
        void el.offsetWidth;
        el.classList.add('active');
        clearTimeout(this._damageT);
        this._damageT = setTimeout(() => el.classList.remove('active'), 140);
    }

    flashHitmarker() {
        const el = document.getElementById('hitmarker');
        if (!el) return;
        el.classList.remove('active');
        void el.offsetWidth;
        el.classList.add('active');
        clearTimeout(this._hitT);
        this._hitT = setTimeout(() => el.classList.remove('active'), 120);
    }

    init(user) {
        this.user = user || {
            username: 'Player',
            coins: 0,
            skin: 'soldier_1',
            map: 'urban',
            team: 'blue'
        };

        if (!this.renderer) {
            this.setupScene();
            this.setupSystems();
            this.setupInputs();
            this.setupNetwork();
        }

        this.clock = new THREE.Clock();
        this.animate();
        this.updateHUD();
    }

    setupScene() {
        this.scene = new THREE.Scene();
        this.scene.fog = new THREE.Fog(0x87CEEB, 0, 100);

        this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        this.camera.position.y = 1.6;

        this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.renderer.outputColorSpace = THREE.SRGBColorSpace;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.05;

        this.renderer.domElement.style.position = 'absolute';
        this.renderer.domElement.style.top = '0';
        this.renderer.domElement.style.zIndex = '0';
        this.container.appendChild(this.renderer.domElement);

        this.composer = new EffectComposer(this.renderer);
        this.composer.addPass(new RenderPass(this.scene, this.camera));
        this.bloomPass = new UnrealBloomPass(
            new THREE.Vector2(window.innerWidth, window.innerHeight),
            0.22,
            0.9,
            0.2
        );
        this.composer.addPass(this.bloomPass);

        const ambientLight = new THREE.AmbientLight(0xffffff, 0.35);
        this.scene.add(ambientLight);

        const hemi = new THREE.HemisphereLight(0x9bd6ff, 0x1b1027, 0.65);
        this.scene.add(hemi);

        const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
        dirLight.position.set(50, 100, 50);
        dirLight.castShadow = true;
        dirLight.shadow.camera.top = 100;
        dirLight.shadow.camera.bottom = -100;
        dirLight.shadow.camera.left = -100;
        dirLight.shadow.camera.right = 100;
        this.scene.add(dirLight);

        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
            this.composer?.setSize(window.innerWidth, window.innerHeight);
        });
    }

    setupSystems() {
        this.resourceManager = new ResourceManager();
        this.physics = new PhysicsSystem();
        this.mapManager = new MapManager(this.scene, this.physics, this.resourceManager);
        this.controls = new PointerLockControls(this.camera, document.body);

        this.weaponSystem = new WeaponSystem(this.camera, this.scene);
        this.botSystem = new BotSystem(this.scene, this.physics, this.mapManager, this.resourceManager);
        this.itemSystem = new ItemSystem(this.scene);

        this.mapManager.loadMap(this.user.map || 'urban');
        this.botSystem.start({ playerTeam: this.user.team || 'blue', friendlyCount: 2, enemyCount: 4 });

        this.players = new Map();
    }

    setupInputs() {
        this.move = { forward: false, backward: false, left: false, right: false };
        this.moveAxis = null;
        this.velocity = new THREE.Vector3();
        this.direction = new THREE.Vector3();
        this.canJump = false;
        this.isTouch = !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
        this.camera.rotation.order = 'YXZ';

        document.addEventListener('keydown', (e) => this.onKey(e, true));
        document.addEventListener('keyup', (e) => this.onKey(e, false));

        if (!this.isTouch) {
            document.addEventListener('click', () => {
                if (!this.controls.isLocked) this.controls.lock();
                else this.shoot();
            });
        } else {
            this.setupTouchControls();
        }
    }

    doJump() {
        if (this.canJump) {
            this.velocity.y += 15;
            this.canJump = false;
        }
    }

    onKey(e, active) {
        switch (e.code) {
            case 'KeyW': this.move.forward = active; break;
            case 'KeyS': this.move.backward = active; break;
            case 'KeyA': this.move.left = active; break;
            case 'KeyD': this.move.right = active; break;
            case 'Space':
                if (active) this.doJump();
                break;
        }
    }

    setupTouchControls() {
        const mobileControls = document.getElementById('mobile-controls');
        const base = document.getElementById('joystick-base');
        const knob = document.getElementById('joystick-knob');
        const btnFire = document.getElementById('btn-fire');
        const btnJump = document.getElementById('btn-jump');

        if (mobileControls) mobileControls.classList.remove('hidden');

        const state = {
            joyId: null,
            lookId: null,
            baseRect: null,
            baseCx: 0,
            baseCy: 0,
            lastLookX: 0,
            lastLookY: 0
        };

        const radius = 55;
        this.moveAxis = { x: 0, z: 0 };

        const setKnob = (dx, dy) => {
            const len = Math.hypot(dx, dy);
            const k = len > radius ? radius / len : 1;
            const nx = dx * k;
            const ny = dy * k;
            if (knob) knob.style.transform = `translate(calc(-50% + ${nx}px), calc(-50% + ${ny}px))`;
            this.moveAxis.x = nx / radius;
            this.moveAxis.z = -ny / radius;
        };

        const resetKnob = () => {
            if (knob) knob.style.transform = 'translate(-50%, -50%)';
            this.moveAxis.x = 0;
            this.moveAxis.z = 0;
        };

        const onTouchStart = (e) => {
            for (const t of e.changedTouches) {
                const target = t.target;
                const isJoy = base && (target === base || base.contains(target));
                const isBtn = (btnFire && (target === btnFire || btnFire.contains(target))) || (btnJump && (target === btnJump || btnJump.contains(target)));
                if (isJoy && state.joyId === null) {
                    state.joyId = t.identifier;
                    state.baseRect = base.getBoundingClientRect();
                    state.baseCx = state.baseRect.left + state.baseRect.width / 2;
                    state.baseCy = state.baseRect.top + state.baseRect.height / 2;
                    setKnob(t.clientX - state.baseCx, t.clientY - state.baseCy);
                } else if (!isJoy && !isBtn && state.lookId === null) {
                    state.lookId = t.identifier;
                    state.lastLookX = t.clientX;
                    state.lastLookY = t.clientY;
                }
            }
        };

        const onTouchMove = (e) => {
            for (const t of e.changedTouches) {
                if (t.identifier === state.joyId) {
                    setKnob(t.clientX - state.baseCx, t.clientY - state.baseCy);
                    e.preventDefault();
                } else if (t.identifier === state.lookId) {
                    const dx = t.clientX - state.lastLookX;
                    const dy = t.clientY - state.lastLookY;
                    state.lastLookX = t.clientX;
                    state.lastLookY = t.clientY;

                    const sens = 0.0042;
                    this.camera.rotation.y -= dx * sens;
                    this.camera.rotation.x -= dy * sens;
                    this.camera.rotation.x = THREE.MathUtils.clamp(this.camera.rotation.x, -1.35, 1.35);
                    e.preventDefault();
                }
            }
        };

        const onTouchEnd = (e) => {
            for (const t of e.changedTouches) {
                if (t.identifier === state.joyId) {
                    state.joyId = null;
                    resetKnob();
                } else if (t.identifier === state.lookId) {
                    state.lookId = null;
                }
            }
        };

        this.renderer.domElement.addEventListener('touchstart', onTouchStart, { passive: false });
        this.renderer.domElement.addEventListener('touchmove', onTouchMove, { passive: false });
        this.renderer.domElement.addEventListener('touchend', onTouchEnd, { passive: false });
        this.renderer.domElement.addEventListener('touchcancel', onTouchEnd, { passive: false });

        if (btnFire) {
            btnFire.addEventListener('touchstart', (e) => {
                e.preventDefault();
                this.shoot();
            }, { passive: false });
        }
        if (btnJump) {
            btnJump.addEventListener('touchstart', (e) => {
                e.preventDefault();
                this.doJump();
            }, { passive: false });
        }
    }

    setupNetwork() {
        const join = () => {
            NetworkManager.emit('join_game', {
                username: this.user.username,
                skin: this.user.skin || 'soldier_1',
                map: this.user.map || 'urban'
            });
        };

        NetworkManager.on('connect', join);
        NetworkManager.connectGame();
        if (NetworkManager.socket?.connected) join();

        NetworkManager.on('current_players', (players) => {
            players.forEach(p => this.updateRemotePlayer(p));
        });

        NetworkManager.on('player_joined', (p) => {
            console.log('Player Joined:', p.username);
            this.updateRemotePlayer(p);
        });

        NetworkManager.on('player_moved', (p) => {
            this.updateRemotePlayer(p);
        });

        NetworkManager.on('player_left', (id) => {
            if (this.players.has(id)) {
                this.scene.remove(this.players.get(id).mesh);
                this.players.delete(id);
            }
        });

        NetworkManager.on('player_shoot', (data) => {
        });

        NetworkManager.on('player_hit', (data) => {
            this.takeDamage(data.damage);
        });
    }

    updateRemotePlayer(data) {
        if (data.id === NetworkManager.socket.id) return;

        let player = this.players.get(data.id);
        if (!player) {
            const geometry = new THREE.CapsuleGeometry(0.4, 1.8, 4, 8);
            const texture = this.resourceManager.getSkinTexture(data.skin);
            const material = new THREE.MeshToonMaterial({ map: texture, gradientMap: this.resourceManager.getToonGradientMap() });
            const mesh = new THREE.Mesh(geometry, material);
            this.scene.add(mesh);
            player = { id: data.id, mesh: mesh };
            this.players.set(data.id, player);
        }

        if (data.x !== undefined) player.mesh.position.set(data.x, data.y, data.z);
        if (data.ry !== undefined) player.mesh.rotation.y = data.ry;
    }

    shoot() {
        if (this.weaponSystem.shoot()) {
            const raycaster = new THREE.Raycaster();
            raycaster.setFromCamera(new THREE.Vector2(0, 0), this.camera);

            const botHit = this.botSystem.checkHit(raycaster, this.user.team || 'blue');
            if (botHit.hit) this.flashHitmarker();
            if (botHit.killed) {
                this.user.coins += 10;
                if (botHit.team && botHit.team !== (this.user.team || 'blue') && botHit.dropPos && this.itemSystem) {
                    const dropPos = botHit.dropPos.clone();
                    dropPos.y = 1;
                    this.itemSystem.spawnItem('ammo', dropPos);
                }
                this.updateHUD();
            }

            const playerMeshes = Array.from(this.players.values()).map(p => p.mesh);
            const playerHits = raycaster.intersectObjects(playerMeshes);

            if (playerHits.length > 0) {
                const hitObject = playerHits[0].object;
                const targetPlayer = Array.from(this.players.values()).find(p => p.mesh === hitObject);

                if (targetPlayer) {
                    console.log(`Hit Player: ${targetPlayer.id}`);
                    NetworkManager.emit('player_hit', {
                        targetId: targetPlayer.id,
                        damage: 15
                    });
                    this.flashHitmarker();
                }
            }

            NetworkManager.emit('shoot', {
                origin: this.camera.position,
                direction: this.camera.getWorldDirection(new THREE.Vector3())
            });

            this.updateHUD();
        }
    }

    animate() {
        requestAnimationFrame(() => this.animate());

        const delta = this.clock.getDelta();

        this.weaponSystem.update(delta);
        this.botSystem.update(delta, this.camera.position);
        if (this.itemSystem) this.itemSystem.update(delta, this.camera.position, this.user);

        if (this.controls.isLocked || this.isTouch) {
            const forward = new THREE.Vector3();
            this.camera.getWorldDirection(forward);
            forward.y = 0;
            forward.normalize();

            const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();

            const inputZ = (this.moveAxis?.z ?? (Number(this.move.forward) - Number(this.move.backward)));
            const inputX = (this.moveAxis?.x ?? (Number(this.move.right) - Number(this.move.left)));

            const wishDir = new THREE.Vector3()
                .addScaledVector(forward, inputZ)
                .addScaledVector(right, inputX);

            if (wishDir.lengthSq() > 0) wishDir.normalize();

            const accel = 45;
            const maxSpeed = 10;
            const friction = 10;

            this.velocity.x += wishDir.x * accel * delta;
            this.velocity.z += wishDir.z * accel * delta;

            const speedXZ = Math.hypot(this.velocity.x, this.velocity.z);
            if (speedXZ > maxSpeed) {
                const scale = maxSpeed / speedXZ;
                this.velocity.x *= scale;
                this.velocity.z *= scale;
            }

            this.velocity.x -= this.velocity.x * friction * delta;
            this.velocity.z -= this.velocity.z * friction * delta;

            const feetPos = this.camera.position.clone();
            feetPos.y -= 1.6;

            const result = this.physics.applyPhysics(feetPos, this.velocity, delta);
            this.velocity.copy(result.velocity);
            this.canJump = result.canJump;

            this.camera.position.set(result.position.x, result.position.y + 1.6, result.position.z);

            if (NetworkManager.socket) {
                NetworkManager.emit('player_input', {
                    x: this.camera.position.x,
                    y: this.camera.position.y - 1.6,
                    z: this.camera.position.z,
                    ry: this.camera.rotation.y
                });
            }
        }

        if (this.composer) this.composer.render();
        else this.renderer.render(this.scene, this.camera);
    }

    updateHUD() {
        const healthEl = document.getElementById('hud-health-val');
        const healthBarEl = document.getElementById('hud-health-bar-fill');
        const ammoEl = document.getElementById('hud-ammo-val');
        const userEl = document.getElementById('hud-username');
        const coinsEl = document.getElementById('hud-coins-val');

        const hp = Math.max(0, this.hp ?? 100);
        if (healthEl) healthEl.innerText = hp;
        if (healthBarEl) healthBarEl.style.width = `${Math.max(0, Math.min(1, hp / 100)) * 100}%`;
        if (ammoEl) ammoEl.innerText = `${this.weaponSystem.ammo}/${this.weaponSystem.maxAmmo}`;
        if (userEl) userEl.innerText = `${this.user.username || 'Player'} [${this.user.team === 'red' ? 'BRAVO' : 'ALPHA'}]`;
        if (coinsEl) coinsEl.innerText = this.user.coins ?? 0;
    }
}
