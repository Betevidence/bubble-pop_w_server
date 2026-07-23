class BaseObject{
    constructor(){
        this.id;
        this.color;
        this.width;
        this.height;
        this.x;
        this.y;
        this.center_x;
        this.center_y;
        this.element;
    }
    /**
     * Update center position
     */
    update_center() {
        this.center_x = this.x + this.width/2;
        this.center_y = this.y + this.height/2;
    }
    update_element(){
        this.element.style.top = this.y + "px";
        this.element.style.left = this.x + "px";
        this.element.style.width = this.width + "px"
        this.element.style.height = this.height + "px"
    }
    create_element(classes){
        let temp = document.createElement("div")
        for (let classname of classes){
            temp.classList.add(classname)
        }
        temp.style.width = this.width + "px"
        temp.style.height = this.height + "px"
        temp.style.top = this.y + "px"
        temp.style.left = this.x + "px"
        temp.style.backgroundColor = this.color;
        return temp;

    }
}

class Ball extends BaseObject{
    constructor(id){
        super()
        this.id = id;
        this.width = BALL_WIDTH;
        this.height = BALL_HEIGHT;
        this.isMarked = null;
        this.adjacent = [];
    }
    
    move_down(steps){
        let moved = 0;
        let rate = 3
        let interval = setInterval(() => {
            if(moved<(50*steps)){
                this.y += rate;
                this.element.style.top = this.y + "px";
                moved += rate;
            }
            else
                clearInterval(interval)
        }, 50 );
            
        
        this.update_center()
    }    
}
class CannonBall extends BaseObject{
    constructor(){
        super();
        this.velocity;
        this.direction;
        this.change_x;
        this.change_y;
    }
    
    /*
    change_y = sin (deg) * hyp
    change_x = cos (deg) * hyp
    */
    calc_change(){
        change_y = Math.sin(this.direction) * this.velocity;
        change_x = Math.cos(this.direction) * this.velocity;
    }

    move(){
        this.x += change_x;
        this.y += change_y;
        this.element.style.top = this.y + "px";
        this.element.style.left = this.x + "px";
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