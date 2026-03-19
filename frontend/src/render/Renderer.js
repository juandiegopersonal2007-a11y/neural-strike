import * as THREE from 'three';

export default class Renderer {
    constructor(container) {
        this.container = container;
        this.width = container.clientWidth;
        this.height = container.clientHeight;

        this.camera = new THREE.PerspectiveCamera(75, this.width / this.height, 0.1, 1000);
        this.camera.position.set(0, 2, 5);
        this.camera.lookAt(0, 0, 0);

        this.webGLRenderer = new THREE.WebGLRenderer({
            antialias: true,
            powerPreference: "high-performance"
        });
    }

    init() {
        this.webGLRenderer.setSize(this.width, this.height);
        this.webGLRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.container.appendChild(this.webGLRenderer.domElement);
    }

    resize() {
        this.width = this.container.clientWidth;
        this.height = this.container.clientHeight;

        this.camera.aspect = this.width / this.height;
        this.camera.updateProjectionMatrix();

        this.webGLRenderer.setSize(this.width, this.height);
    }

    render(scene) {
        this.webGLRenderer.render(scene, this.camera);
    }
}
