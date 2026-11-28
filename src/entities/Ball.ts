import * as THREE from "three";

export class Ball {

    mesh: THREE.Mesh;

    constructor() {

        const geo = new THREE.SphereGeometry(
            0.35,
            32,
            32
        );

        const mat = new THREE.MeshStandardMaterial({
            color: 0xffffff
        });

        this.mesh = new THREE.Mesh(
            geo,
            mat
        );

        this.mesh.position.set(
            0,
            0.35,
            0
        );
    }
}

