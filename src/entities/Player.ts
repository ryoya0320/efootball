import * as THREE from "three";

export class Player {

    mesh: THREE.Group;

    speed = 0.15;

    constructor(color:number) {

        this.mesh = new THREE.Group();

        const body = new THREE.Mesh(
            new THREE.CapsuleGeometry(
                0.4,
                1
            ),
            new THREE.MeshStandardMaterial({
                color
            })
        );

        body.position.y = 1;

        this.mesh.add(body);
    }

}
