let temp_div;
let deg = 0;
let center;
let balls = []
let cannon;
window.addEventListener("load",()=>{
    cannon = new Cannon();
    cannon.element = document.createElement("div");
    cannon.element.classList.add("cannon");
    console.log(cannon.element)
    document.body.appendChild(cannon.element);
    //temp_div = document.createElement("div");
    //temp_div.classList.add("cannon");
    //document.body.appendChild(temp_div);
    window.addEventListener("mousemove",cannon.rotation)
    generate_balls();
    group_balls();
    move_balls();
})
/*
Ska alltså göra så att cannonen riktas mot musen
Subtrahera pekarens koordinater med cannonens koordinater -> gör så att cannonen blir 0,0
*/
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
            if(perlin.get(ball_x/100,ball_y/100)>0.001)
                continue;
                
            balls.push(new Ball(id));
            balls[id].x = ball_x;
            balls[id].y = ball_y;
            
            balls[id].update_center();
            id++;
            //console.log(balls[id].center_x,balls[id].center_y)
        }
    }
    console.log(balls)

    for (ball of balls){
        temp_ball = document.createElement("div")
        temp_ball.textContent = ball.id + ""
        temp_ball.style.position = "absolute"
        temp_ball.style.backgroundColor = "red"
        temp_ball.style.left = ball.x + "px";
        temp_ball.style.top = ball.y + "px";
        temp_ball.style.width=ball.width + "px"
        temp_ball.style.height=ball.height + "px"
        temp_ball.style.borderRadius = "30px"
        ball.element = temp_ball;
        document.body.appendChild(temp_ball)
    }
}
/**
 * Group balls based on distance
 */
function group_balls(){
    for (prime_ball of balls){
        console.log("hej");
        for(sec_ball of balls){
            let distance = get_hypo(prime_ball.center_x,prime_ball.center_y,sec_ball.center_x,sec_ball.center_y)
            if( distance > 0 && distance < 55){
                prime_ball.adjacent.push(sec_ball)
            }
        }
        console.log("Ball " + prime_ball.id + " has neighbors")
        for(neighbor of prime_ball.adjacent)
                console.log(neighbor.id)
        console.log("\n")
    }
}

function move_balls(){
    for (ball of balls){
        ball.move_down(1)
    }
}

