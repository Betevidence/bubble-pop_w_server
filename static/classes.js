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
}

class Cannon extends BaseObject{
    constructor () {
        super()
        this.width = 100;
        this.height = 100;
        this.x = 650;
        this.y = 500;
        this.stock = []
        this.rotation = this.rotation.bind(this)

        this.update_center()
    }
    rotation(event){
        console.log(event.x + " " + event.y)
        console.log(this.center_x,this.center_y)
        let pos_x = event.x - this.center_x;
        let pos_y = event.y - this.center_y;
        let hypo = get_hypo(pos_x,pos_y,0,0);
        pos_x/=hypo;
        pos_y/=hypo;
        let tan_deg = pos_y/pos_x;
        let deg = Math.atan(tan_deg) * (180/Math.PI)
        
        if(this.element)
            this.element.style.transform = 'rotate(' + deg + 'deg)';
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