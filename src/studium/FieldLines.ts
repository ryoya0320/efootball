import * as THREE from "three";

export class FieldLines {

    group = new THREE.Group();

    constructor() {

        const material =
            new THREE.LineBasicMaterial({
                color:0xffffff
            });

        const points = [

            new THREE.Vector3(-40,0.02,-25),
            new THREE.Vector3(-40,0.02,25),
            new THREE.Vector3(40,0.02,25),
            new THREE.Vector3(40,0.02,-25),
            new THREE.Vector3(-40,0.02,-25)

        ];

        const geometry =
            new THREE.BufferGeometry()
            .setFromPoints(points);

        const line =
            new THREE.Line(
                geometry,
                material
            );

        this.group.add(line);
    }

}
