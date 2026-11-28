export class VirtualJoystick {

    x = 0;
    y = 0;

    constructor() {

        window.addEventListener(
            "touchmove",
            e=>{

                const touch =
                    e.touches[0];

                if(!touch) return;

                this.x =
                    (touch.clientX /
                    window.innerWidth)
                    *2-1;

                this.y =
                    (touch.clientY /
                    window.innerHeight)
                    *2-1;

            }
        );

    }

}
