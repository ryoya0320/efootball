import { Game } from "./core/Game";

export class App {

    game: Game;

    constructor() {

        const container = document.createElement("div");
        container.id = "game";

        document.body.appendChild(container);

        this.game = new Game(container);
    }
}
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

new MobileHUD();

console.log("APP START");
