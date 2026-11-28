import * as THREE from "three";

export class Stadium {

    group =
        new THREE.Group();

    constructor() {

        const material =
            new THREE.MeshStandardMaterial({
                color:0x666666
            });

        const north =
            new THREE.Mesh(
                new THREE.BoxGeometry(
                    90,
                    5,
                    10
                ),
                material
            );

        north.position.set(
            0,
            2.5,
            -32
        );

        const south =
            north.clone();

        south.position.z = 32;

        this.group.add(north);
        this.group.add(south);
    }
}
