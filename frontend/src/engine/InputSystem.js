export default class InputSystem {
    constructor() {
        this.keys = {};
        this.mouse = { x: 0, y: 0, locked: false };
        this.buttons = {};

        this._onKeyDown = this._onKeyDown.bind(this);
        this._onKeyUp = this._onKeyUp.bind(this);
        this._onMouseMove = this._onMouseMove.bind(this);
        this._onMouseDown = this._onMouseDown.bind(this);
        this._onMouseUp = this._onMouseUp.bind(this);
        this._onPointerLockChange = this._onPointerLockChange.bind(this);

        this.init();
    }

    init() {
        window.addEventListener('keydown', this._onKeyDown);
        window.addEventListener('keyup', this._onKeyUp);
        window.addEventListener('mousemove', this._onMouseMove);
        window.addEventListener('mousedown', this._onMouseDown);
        window.addEventListener('mouseup', this._onMouseUp);
        document.addEventListener('pointerlockchange', this._onPointerLockChange);
    }

    _onKeyDown(e) {
        this.keys[e.code] = true;
    }

    _onKeyUp(e) {
        this.keys[e.code] = false;
    }

    _onMouseMove(e) {
        if (this.mouse.locked) {
            this.mouse.x = e.movementX || 0;
            this.mouse.y = e.movementY || 0;
        }
    }

    _onMouseDown(e) {
        this.buttons[e.button] = true;
        if (!this.mouse.locked && document.body.requestPointerLock) {
            document.body.requestPointerLock();
        }
    }

    _onMouseUp(e) {
        this.buttons[e.button] = false;
    }

    _onPointerLockChange() {
        this.mouse.locked = document.pointerLockElement === document.body;
    }

    getMovement() {
        const x = (this.keys['KeyD'] ? 1 : 0) - (this.keys['KeyA'] ? 1 : 0);
        const z = (this.keys['KeyS'] ? 1 : 0) - (this.keys['KeyW'] ? 1 : 0);
        return { x, z };
    }

    update() {
        this.mouse.x = 0;
        this.mouse.y = 0;
    }
}
