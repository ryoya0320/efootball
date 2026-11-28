import { Game } from "./core/Game";

export class App {

    game: Game;

    constructor() {

        console.log("APP START");

        const container =
            document.createElement("div");

        container.id = "game";

        document.body.appendChild(
            container
        );

        this.game =
            new Game(container);
    }

}
