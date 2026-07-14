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
    constructor(){
        this.id;
        this.color;
        this.width;
        this.height;
        this.x;
        this.y;
        this.isMarked = null;
        this.adjacent[6];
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