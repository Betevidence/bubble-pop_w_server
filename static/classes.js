class Cannon {
    constructor () {
        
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
        this.isMarked = null;
        this.adjacent = [];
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