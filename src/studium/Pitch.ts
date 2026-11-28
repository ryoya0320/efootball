import * as THREE from "three";

export class Pitch {

    mesh: THREE.Mesh;

    constructor() {

        const geo = new THREE.PlaneGeometry(
            80,
            50
        );

        const mat =
            new THREE.MeshStandardMaterial({
                color: 0x2e8b57
            });

        this.mesh =
            new THREE.Mesh(
                geo,
                mat
            );

        this.mesh.rotation.x =
            -Math.PI / 2;
    }
}
