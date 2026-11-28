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
console.log("APP START");
