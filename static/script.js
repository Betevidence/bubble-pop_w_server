let temp_div;
let deg = 0;
let center;
let balls = []
let signals = []
let cannon;
let wall_left;
let wall_right;
let cannon_ball;
window.addEventListener("load",()=>{
    cannon = new Cannon();
    cannon.element = cannon.create_element(["cannon"])
    cannon.update_element()
    cannon.element.classList.add("cannon");
    document.body.appendChild(cannon.element);
    window.addEventListener("mousemove",cannon.rotation)
    window.addEventListener("click",cannon.shoot)
    generate_balls();
    generate_walls();
    group_balls();
    move_balls();
    setInterval(check_collision, DETECTION_FREQUENCY);
})

function get_hypo(x1,y1,x2,y2){
    let opposite = Math.abs(y2-y1);
    let adjacent = Math.abs(x2-x1);
    return Math.sqrt(Math.pow(opposite,2) + Math.pow(adjacent,2))
}

function get_center(element){
    let point = {
        x: 0,
        y: 0,
    }
    let box = element.getBoundingClientRect()
    point.x = box.left + (box.width/2)
    point.y = box.top + (box.height/2)
    return point
}

function collision_sphere(sphere1,sphere2){
    let radius1 = sphere1.width/2;
    let radius2 = sphere2.width/2;
    let distance = get_hypo(sphere1.x,sphere1.y,sphere2.x,sphere2.y)
    if(radius1+radius2>=distance)
        return true
    else
        return false
}
function check_collision(){
    if(check_walls()){
        //redirect
        console.log((cannon_ball.direction*180)/Math.PI)
        cannon_ball.direction *= -1
        cannon_ball.calc_change()
    }

    let id = check_balls()
    if(id >= 0){
        for(let i = 0; i<balls.length;i++){
            if(balls[i] && balls[i].id === id){
                signals.push(new Signal(balls[i]))
                signals.at(-1).propagate()
                /*
                let neighbors = balls[i].adjacent;
                for(let j = 0;j<neighbors.length;j++){
                    neighbors[j].element.remove()
                    balls[neighbors[j].id] = null;
                }
                balls[i].element.remove()
                balls[i] = null;
                */
                cannon_ball.element.remove()
                cannon_ball = null;
            }
        }
    }
    function check_balls() {
        if(cannon_ball){
            for (ball of balls){
                if(ball && collision_sphere(cannon_ball,ball)){
                    console.log("TRÄFF")
                    return ball.id
                }
            }
            return -1;
        }
        
    }

    function check_walls(){
        if(cannon_ball){
            if(cannon_ball.x<=wall_left.x+wall_left.width){
                console.log("TRÄFF")
                return true;
            }
            else if(cannon_ball.x+cannon_ball.width>=wall_right.x){
                console.log("TRÄFF")
                return true;
            }
            return false;
        }
    }
}

function generate_walls(){
    wall_left = get_wall(WALL_LEFT_X,WALL_Y)
    wall_right = get_wall(WALL_LEFT_X + WALL_RIGHT_OFFSET_X,WALL_Y)

    document.body.appendChild(wall_left.element)
    document.body.appendChild(wall_right.element)

    function get_wall(x,y) {
        let temp = new BaseObject()
        temp.x = x;
        temp.y = y;
        temp.width = WALL_WIDTH;
        temp.height = WALL_HEIGHT;
        temp.color = "black"
        temp.element = temp.create_element(["wall"])
        return temp;

    }
}

function generate_balls(){
    let count = 7
    let id = 0;
    for (let i = 0;i<count;i++){
        for (let j = 0;j<count;j++){
            let ball_y = CREATION_Y + (BALL_HEIGHT - 5) * i;
            let ball_x;
            if(i % 2 == 0)
                ball_x = CREATION_X + BALL_WIDTH * j
            else 
                ball_x = CREATION_X + (BALL_WIDTH/2) + (BALL_WIDTH) * j
            let noise = perlin.get(ball_x/100,ball_y/100)
            if(noise>0.1)
                continue;
            console.log(noise)
            balls.push(new Ball(id));
            if(noise<COLOR_GROUP_BASE)
                balls[id].color="red"
            if(noise>COLOR_GROUP_BASE && noise<COLOR_GROUP_BASE+COLOR_GROUP_OFFSET)
                balls[id].color="blue"
            if(noise>COLOR_GROUP_BASE+COLOR_GROUP_OFFSET)
                balls[id].color="green"
            balls[id].x = ball_x;
            balls[id].y = ball_y;
            
            balls[id].update_center();
            id++;
            //console.log(balls[id].center_x,balls[id].center_y)
        }
    }

    for (ball of balls){
        ball.element = ball.create_element(["ball"])
        ball.element.textContent = ball.id + ""
        document.body.appendChild(ball.element)
    }
}
/**
 * Group balls based on distance
 */
function group_balls(){
    for (prime_ball of balls){
        for(sec_ball of balls){
            let distance = get_hypo(prime_ball.center_x,prime_ball.center_y,sec_ball.center_x,sec_ball.center_y)
            if( distance > 0 && distance < 55){
                prime_ball.adjacent.push(sec_ball)
            }
        }
        //console.log("Ball " + prime_ball.id + " has neighbors")
        //for(neighbor of prime_ball.adjacent)
          //      console.log(neighbor.id)
        //console.log("\n")
    }
}

function move_balls(){
    for (ball of balls){
        ball.move_down(1)
    }
}

/*
Ska alltså göra så att cannonen riktas mot musen
Subtrahera pekarens koordinater med cannonens koordinater -> gör så att cannonen blir 0,0
*/
/*
function rotate_cannon(event){
    let pos_x = event.x - center.x
    let pos_y = event.y - center.y
    let hypo = get_hypo(pos_x,pos_y,0,0);
    pos_x/=hypo;
    pos_y/=hypo;
    let tan_deg = pos_y/pos_x;
    let deg = Math.atan(tan_deg) * (180/Math.PI)
    
    temp_div.style.transform = 'rotate(' + deg + 'deg)';
}
*/
