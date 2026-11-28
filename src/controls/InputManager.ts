export class InputManager {

    keys:{[key:string]:boolean} = {};

    constructor() {

        window.addEventListener(
            "keydown",
            e=>{
                this.keys[e.code]=true;
            }
        );

        window.addEventListener(
            "keyup",
            e=>{
                this.keys[e.code]=false;
            }
        );
    }

    pressed(key:string) {
        return this.keys[key];
    }

}
