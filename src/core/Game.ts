import * as THREE from "three";

import { Pitch } from "../stadium/Pitch";
import { Ball } from "../entities/Ball";
import { Player } from "../entities/Player";
import { InputManager } from "../controls/InputManager";

import { Goal } from "../stadium/Goal";
import { Stadium } from "../stadium/Stadium";
import { FieldLines } from "../stadium/FieldLines";
import { MobileHUD } from "../ui/MobileHUD";

export class Game {

    scene = new THREE.Scene();

    camera = new THREE.PerspectiveCamera(
        75,
        window.innerWidth / window.innerHeight,
        0.1,
        1000
    );

    renderer = new THREE.WebGLRenderer({
        antialias: true
    });

    player = new Player(0x0066ff);

    ball = new Ball();

    input = new InputManager();

    constructor(container: HTMLElement) {

        this.renderer.setSize(
            window.innerWidth,
            window.innerHeight
        );

        this.renderer.setPixelRatio(
            window.devicePixelRatio
        );

        container.appendChild(
            this.renderer.domElement
        );

        this.scene.background =
            new THREE.Color(0x87ceeb);

        const pitch = new Pitch();

        this.scene.add(
            pitch.mesh
        );

        const stadium =
            new Stadium();

        this.scene.add(
            stadium.group
        );

        const lines =
            new FieldLines();

        this.scene.add(
            lines.group
        );

        const goalNorth =
            new Goal(-25);

        const goalSouth =
            new Goal(25);

        this.scene.add(
            goalNorth.group
        );

        this.scene.add(
            goalSouth.group
        );

        this.scene.add(
            this.player.mesh
        );

        this.scene.add(
            this.ball.mesh
        );

        const sun =
            new THREE.DirectionalLight(
                0xffffff,
                3
            );

        sun.position.set(
            20,
            30,
            20
        );

        this.scene.add(
            sun
        );

        const ambient =
            new THREE.AmbientLight(
                0xffffff,
                1.5
            );

        this.scene.add(
            ambient
        );

        this.camera.position.set(
            0,
            18,
            20
        );

        this.camera.lookAt(
            this.player.mesh.position
        );

        new MobileHUD();

        window.addEventListener(
            "resize",
            () => {

                this.camera.aspect =
                    window.innerWidth /
                    window.innerHeight;

                this.camera.updateProjectionMatrix();

                this.renderer.setSize(
                    window.innerWidth,
                    window.innerHeight
                );
            }
        );

        console.log(
            "ULTIMATE FOOTBALL START"
        );

        this.animate();
    }

    updatePlayer() {

        if (this.input.pressed("KeyW"))
            this.player.mesh.position.z -= this.player.speed;

        if (this.input.pressed("KeyS"))
            this.player.mesh.position.z += this.player.speed;

        if (this.input.pressed("KeyA"))
            this.player.mesh.position.x -= this.player.speed;

        if (this.input.pressed("KeyD"))
            this.player.mesh.position.x += this.player.speed;
    }

    animate = () => {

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
