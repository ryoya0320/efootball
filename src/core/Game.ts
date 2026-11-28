import * as THREE from "three";

import { Pitch } from "../stadium/Pitch";
import { Ball } from "../entities/Ball";
import { Player } from "../entities/Player";
import { InputManager } from "../controls/InputManager";

export class Game {

    scene = new THREE.Scene();

    camera =
        new THREE.PerspectiveCamera(
            75,
            window.innerWidth /
            window.innerHeight,
            0.1,
            1000
        );

    renderer =
        new THREE.WebGLRenderer({
            antialias:true
        });

    player = new Player(0x0066ff);

    ball = new Ball();

    input = new InputManager();

    constructor(
        container:HTMLElement
    ) {

        this.renderer.setSize(
            window.innerWidth,
            window.innerHeight
        );

        container.appendChild(
            this.renderer.domElement
        );

        const pitch = new Pitch();

        this.scene.add(
            pitch.mesh
        );

        this.scene.add(
            this.player.mesh
        );

        this.scene.add(
            this.ball.mesh
        );

        const light =
            new THREE.DirectionalLight(
                0xffffff,
                3
            );

        light.position.set(
            20,
            30,
            20
        );

        this.scene.add(light);

        this.scene.add(
            new THREE.AmbientLight(
                0xffffff,
                1.2
            )
        );

        this.camera.position.set(
            0,
            18,
            20
        );

        this.camera.lookAt(
            this.player.mesh.position
        );

        this.animate();
    }

    updatePlayer() {

        if(this.input.pressed("KeyW"))
            this.player.mesh.position.z -= this.player.speed;

        if(this.input.pressed("KeyS"))
            this.player.mesh.position.z += this.player.speed;

        if(this.input.pressed("KeyA"))
            this.player.mesh.position.x -= this.player.speed;

        if(this.input.pressed("KeyD"))
            this.player.mesh.position.x += this.player.speed;
    }

    animate = ()=> {

        requestAnimationFrame(
            this.animate
        );

        this.updatePlayer();

        this.camera.position.x =
            this.player.mesh.position.x;

        this.camera.lookAt(
            this.player.mesh.position
        );

        this.renderer.render(
            this.scene,
            this.camera
        );
    };

}
import { Goal } from "../stadium/Goal";
import { Stadium } from "../stadium/Stadium";
import { FieldLines } from "../stadium/FieldLines";
import { MobileHUD } from "../ui/MobileHUD";
