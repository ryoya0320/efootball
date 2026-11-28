import * as THREE from "three";

export class Goal {

    group = new THREE.Group();

    constructor(side:number) {

        const material =
            new THREE.MeshStandardMaterial({
                color:0xffffff
            });

        const post1 =
            new THREE.Mesh(
                new THREE.BoxGeometry(
                    0.2,
                    2.5,
                    0.2
                ),
                material
            );

        const post2 =
            post1.clone();

        const bar =
            new THREE.Mesh(
                new THREE.BoxGeometry(
                    7,
                    0.2,
                    0.2
                ),
                material
            );

        post1.position.set(
            -3.5,
            1.25,
            side
        );

        post2.position.set(
            3.5,
            1.25,
            side
        );

        bar.position.set(
            0,
            2.5,
            side
        );

        this.group.add(post1);
        this.group.add(post2);
        this.group.add(bar);
    }
}
