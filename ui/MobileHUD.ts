export class MobileHUD {

    constructor() {

        const shoot =
            document.createElement("button");

        shoot.innerText =
            "SHOOT";

        shoot.style.position =
            "absolute";

        shoot.style.right =
            "30px";

        shoot.style.bottom =
            "120px";

        shoot.style.width =
            "90px";

        shoot.style.height =
            "90px";

        document.body.appendChild(
            shoot
        );
    }

}
