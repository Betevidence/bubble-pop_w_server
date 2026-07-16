class Cannon {
    constructor () {
        this.x;
        this.y;
        this.center_x;
        this.center_y;
        this.stock = []
    }

    
}
/*
location
dimensions
element reference
color
id
is marked
neighbours[6]
*/
class Ball {
    constructor(id){
        this.id = id;
        this.color;
        this.width = BALL_WIDTH;
        this.height = BALL_HEIGHT;
        this.x;
        this.y;
        this.center_x;
        this.center_y;
        this.isMarked = null;
        this.adjacent = [];
    }
    /**
     * Update center position
     */
    update_center() {
        this.center_x = this.x + BALL_WIDTH/2;
        this.center_y = this.y + BALL_HEIGHT/2;
    }    
}

class Signal{
    constructor(id,ball){
        this.id;
        this.currentBall = ball;
    }

    propagate(){
        this.currentBall.adjacent.array.forEach(element => {
            if(element && !element.isMarked){
                // Create new signal for that ball
            }
        });
    }
}