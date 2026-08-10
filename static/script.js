let temp_div;
let deg = 0;
let center;
let balls = []
let ballsDict = new Map()
let signals = []
let clusterSignals = []
let clusterCheckSignals = []

let currentCluster = []
let clustersPrev = []
let clustersNew = []
let checkCluster = []
let snapshotCluster = []

let cannon;
let wall_left;
let wall_right;
let cannon_ball;
window.addEventListener("load",()=>{
    cannon = new Cannon();
    cannon.element = cannon.create_element(["cannon"])
    cannon.update_element_position()
    cannon.element.classList.add("cannon");
    document.body.appendChild(cannon.element);
    window.addEventListener("mousemove",cannon.rotation)
    window.addEventListener("click",cannon.shoot)
    generate_balls();
    console.log(balls)
    generate_walls();
    group_balls();
    move_balls();
    setInterval(check_collision, DETECTION_FREQUENCY);
    calculate_clusters();
})

function reset_marks(){
    for(let ball of ballsDict.values()){
        if(ball)
            ball.isMarked = false;
    }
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
        //console.log((cannon_ball.direction*180)/Math.PI)
        cannon_ball.direction *= -1
        cannon_ball.calc_change()
    }

    let id = check_balls()
    if(id >= 0){
        snapshotCluster = get_cluster(ballsDict.get(id).clusterId)
        console.log("Snapshot cluster:",snapshotCluster)
        signals.push(new Signal(ballsDict.get(id)))
        signals.at(-1).propagate()
        cannon_ball.element.remove()
        cannon_ball = null;
        destroy_clusters();
        calculate_clusters()
        /*
        for(let i = 0; i<balls.length;i++){
            if(balls[i] && balls[i].id === id){
                clustersPrev = calculate_clusters()
                signals.push(new Signal(balls[i]))
                signals.at(-1).propagate()
                cannon_ball.element.remove()
                cannon_ball = null;
                clustersNew = calculate_clusters()
                destroy_clusters();
            }
        }
        */
    }
    function check_balls() {
        if(cannon_ball){
            for (ball of ballsDict.values()){
                if(ball && collision_sphere(cannon_ball,ball)){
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
            let new_ball = new Ball(id)
            balls.push(new_ball);
            ballsDict.set(id,new_ball)
            if(noise<COLOR_GROUP_BASE)
                ballsDict.get(id).color="red"
                //balls[id].color="red"
            if(noise>COLOR_GROUP_BASE && noise<COLOR_GROUP_BASE+COLOR_GROUP_OFFSET)
                ballsDict.get(id).color="blue"
                //balls[id].color="blue"
            if(noise>COLOR_GROUP_BASE+COLOR_GROUP_OFFSET)
                ballsDict.get(id).color="green"
                //balls[id].color="green"
            ballsDict.get(id).x = ball_x
            ballsDict.get(id).y = ball_y

            //balls[id].x = ball_x;
            //balls[id].y = ball_y;
            
            ballsDict.get(id).update_center()
            //balls[id].update_center();
            id++;
            //console.log(balls[id].center_x,balls[id].center_y)
        }
    }

    for (let ball of ballsDict.values()){
        ball.element = ball.create_element(["ball"])
        ball.element.textContent = ball.id + ""
        document.body.appendChild(ball.element)
    }
    /*
    for (ball of balls){
        ball.element = ball.create_element(["ball"])
        ball.element.textContent = ball.id + ""
        document.body.appendChild(ball.element)
    }
    */
}
/**
 * Group balls based on distance
 */
function group_balls(){
    for (let prime_ball of ballsDict.values()){
        for(let sec_ball of ballsDict.values()){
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
    for (let ball of ballsDict.values()){
        ball.move_down(1)
    }
}

function sort_compare(a,b){
    return a-b;
}

function destroy_clusters(){
    let subclusters = []
    for(let ball of snapshotCluster){
        if(ball && !ball.isMarked){
            let tempArr = []
            let tallySignal = new ClusterTallySignal(ball,tempArr)
            tallySignal.propagate(ball,tempArr)
            subclusters.push(tempArr)
        }
    }
    if(subclusters.length<2)
        return;
    let save_cluster_index = compare_clusters(subclusters)
    console.log(subclusters)
    console.log("Save cluster", save_cluster_index)
    for(let i = 0;i<subclusters.length;i++){
        if(i===save_cluster_index){
            continue;
        }
        else{
            for(let ball of subclusters[i]){
                if(ball){
                    ball.color = "grey"
                    ball.update_element_color();
                    ballsDict.delete(ball.id)
                }
                
            }
        }

    }
    reset_marks()
}

// Returns the index of the subcluster to not delete
function compare_clusters(clusters){
    let max_heights = []
    for(let i = 0;i<clusters.length;i++){
        let max_height = 9999;
        for(let ball of clusters[i]){
            if(ball.y<max_height)
                max_height=ball.y   
        }
        max_heights.push(max_height)
    }
    let min = Math.min(max_heights)
    let occurences = get_occurences(min,max_heights);
    if(occurences.length===1)
        return occurences[0]
    else{
        let temp = []
        for(let index of occurences){
            temp.push(clusters[index])
        }
        return compare_sizes(temp)
    }
}

function compare_sizes(clusters) {
    let biggest = 0
    for(let i = 1;i<clusters.length;i++){
        if(clusters[i].length>clusters[biggest].length)
            biggest = 1;
    }
    return biggest;
}

function get_occurences(value,array){
    let temp = []
    for(let i = 0;i<array.length;i++){
        if(array[i]===value)
            temp.push(i)
    }
    return temp;
}

function get_cluster(clusterId){
    let clusterBalls = []
    for(let ball of ballsDict.values()){
        if(ball.clusterId===clusterId)
            clusterBalls.push(ball)
    }
    return clusterBalls;
}

function delete_balls(balls){
    for(let ball of balls){
        ball.color="grey"
        ball.update_element_color()
        ballsDict.delete(ball.id)
        /* 
        ball.element.remove()
        ballsDict.delete(ball.id)
        */
    }
}


function calculate_clusters() {
    let clusterId = 0;
    for(let ball of ballsDict.values()){
        if (ball && !ball.isMarked){
            let clusterSignal = new ClusteringSignal(ball,clusterId)
            clusterSignal.propagate()
            clusterId++;
            //clusters.push(currentCluster)
            //currentCluster = [];
        }
    }
    reset_marks();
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
