let gameObjects = {
    cannon: null,
    wall_left: null,
    wall_right: null,
    cannon_ball: null,
    cannon_ball_ghost: null,
    ball_mark: null,
}

let gameFlags = {
    paused: false,
    useAimGuide: false,
    useAnimatedBackground: false,
    useDeathParticles: true,
    useRestored: false,
}

/**
 * Data used to position and scale objects etc for responsivness
 */
let layoutData = {
    spawn: {
        x: 0,
        y: 0,
    },
    wall: {
        width: 0,
        height: 0,
        left_x: 0,
        right_x: 0,
        y: 0,
    },
    cannon: {
        width: 0,
        height: 0,
        x: 0,
        y: 0,
    },
    ball: {
        width: 0,
        height: 0,
    }

}

let gameData = {
    ballsDict: new Map(), // Map. Key: Ball.id. Value: Ball
    ball_id_counter: 0,
    row_counter: 0,
    cluster_id_counter: 0,
    score: 0,
    new_balls: [],  // Stores references to balls in the recently created row
    intervals: [],
    stock: [],
    user_mode: 0,
}

let animations = []
let ball_sprite;

const canvas = document.getElementById("canvas")
const canvas_top = document.getElementById("canvasTop")

let client_width = document.documentElement.clientWidth
let client_height = document.documentElement.clientHeight
const Colors = Object.freeze({
    RED: {name: "red", value: "0deg"},
    BLUE: {name: "blue", value: "270deg"},
    GREEN: {name: "green", value: "140deg"}
})

let clearing = false;
let ball_sprites = new Map()
let death_animations = new Map()
let snapshotCluster = []
let signal_timeout = 50;
let trace_interval;
let traces = []
let test_counter = 0;
let isMoving = true;
window.addEventListener("load",()=>{
    console.log(client_width,client_height)
    calculate_layout()
    preload_animations()
    ball_sprite = new Image()
    ball_sprite.src = "static/images/ball16.png"
    preload_ball_sprites()
    if(!DEBUG_NO_RESTORE)
        restore_gamestate() //<- Should go here or something
    init_objects()
    init_interface()
    canvas.width = client_width; // Client seems to give the correct dimensions (rather than window)
    canvas.height = client_height;
    canvas_top.width = client_width;
    canvas_top.height = client_height;
    /*canvas.width = 1920;
    canvas.height = 1080;
    canvas_top.width = 1920;
    canvas_top.height = 1080;*/
    console.log({
    width: window.innerWidth,
    height: window.innerHeight,
    clientWidth: document.documentElement.clientWidth,
    clientHeight: document.documentElement.clientHeight,
  });
})
function test_obj(){
    let testObj = document.createElement("div")
    testObj.classList.add("ball")
    testObj.style.backgroundColor = "red"
    testObj.style.width = "70px"
    testObj.style.height = "70px"
    testObj.style.top = "-20px"
    return testObj;
}
function init_objects(){
    //debug_spawn_ball(CANNON_X,CANNON_Y+100)
    //debug_spawn_ball(CANNON_X+100,CANNON_Y-50)
    //debug_spawn_ball(CANNON_X-100,CANNON_Y-50)
    gameObjects.cannon = new Cannon();
    gameObjects.cannon.element = gameObjects.cannon.create_element(["cannon"])
    gameObjects.cannon.update_element_position()
    gameObjects.cannon.element.classList.add("cannon");
    if(gameFlags.useRestored){
        gameObjects.cannon.stock = [ ...gameData.stock ]
    }
    gameObjects.cannon.stock_load();
    document.body.appendChild(gameObjects.cannon.element);
    window.addEventListener("mousemove",gameObjects.cannon.rotation)
    window.addEventListener("click",gameObjects.cannon.shoot)
    requestAnimationFrame((t) => animation_test(t))
    if(!gameFlags.useRestored){
        generate_balls2()
        next()
    }
    generate_walls()
    setInterval(check_collision, DETECTION_FREQUENCY);
    setInterval(check_collision_ghost,DETECTION_FREQUENCY_GHOST)
    let img = document.createElement("img")
    img.src = "../static/images/ball.png"
    img.style.width = "50px"
    document.body.appendChild(img)

    init_reticle()
    //init_background_rotation()
}

async function next() {
    delete_traces()
    for(let ball of gameData.new_balls){
        ball.isKillable = true;
    }
    
    setTimeout(() => {
        isMoving = true;
    }, 50);

    let save_timer = (MOVE_LENGTH/MOVE_PIXELS)*MOVE_INTERVAL // Calculate delay based on the time to completely move the balls
    setTimeout(() => {
        generate_balls2()
        setTimeout(() => {
            save_gamestate()
            group_balls()
            calculate_clusters()
        }, save_timer);
        setTimeout(() => {
        }, 25);
    }, 50);
}
/**
 * Set isMarked for all balls to FALSE
 */
async function reset_marks(){
    for(let ball of gameData.ballsDict.values()){
        if(ball && ball.isMarked === true)
            ball.isMarked = false;
    }
}

/**
 * Returns the distance between two points.
 * @param {number} x1 
 * @param {number} y1 
 * @param {number} x2 
 * @param {number} y2 
 * @returns {number} Distance
 */
function get_hypo(x1,y1,x2,y2){
    let opposite = Math.abs(y2-y1);
    let adjacent = Math.abs(x2-x1);
    return Math.sqrt(Math.pow(opposite,2) + Math.pow(adjacent,2))
}

/**
 * Check if 2 circles are in contact.
 * Used to check collision between ball/cannon_ball
 * @param {BaseObject} circle1 
 * @param {BaseObject} circle2 
 * @returns TRUE or FALSE
 */
function collision_circle(circle1,circle2){
    let radius1 = circle1.width/2;
    let radius2 = circle2.width/2;
    let distance = get_hypo(circle1.x,circle1.y,circle2.x,circle2.y)
    if(radius1+radius2>=distance)
        return true
    else
        return false
}

/**
 * Main function to check collision.
 */
async function check_collision(){
    signal_timeout = 50;

    if(gameObjects.cannon_ball != null)
        gameObjects.cannon_ball.update_center()
    if(gameObjects.cannon_ball && (gameObjects.cannon_ball.center_y>1000 || gameObjects.cannon_ball.center_y < 0)){{
        gameObjects.cannon_ball = null;
        requestAnimationFrame((t) => animation_test(t))
        next()
    }
    }
    // First: Collision with walls
    if(check_walls()){
        gameObjects.cannon_ball.direction *= -1
        gameObjects.cannon_ball.calc_change()
    }

    // Second: Collsion with balls. id of collided ball is returned.
    // Create snapshotCluster to calculate what balls should be deleted when split clusters are created
    let id = check_balls()
    if(id >= 0){
        requestAnimationFrame((t) => animation_test(t))
        if(DEBUG_SHOW_CENTERS)
            debug_visualize_centers(gameData.ballsDict.get(id),gameObjects.cannon_ball)
        if(gameData.ballsDict.get(id).color !== gameObjects.cannon_ball.color){
            paste_ball(gameData.ballsDict.get(id),get_angle(gameData.ballsDict.get(id),gameObjects.cannon_ball))
            gameObjects.cannon_ball = null;
            next()
            return;
        }
        
        snapshotCluster = get_cluster(gameData.ballsDict.get(id).clusterId)
        //console.log("Snapshot cluster:",snapshotCluster)
        let startSignal = new Signal(gameData.ballsDict.get(id))
        await startSignal.propagate()
        gameObjects.cannon_ball = null;
        await destroy_clusters();
        next();
    }


    /**
     * Returns id of ball in the collision
     */
    function check_balls() {
        if(gameObjects.cannon_ball){
            for (ball of gameData.ballsDict.values()){
                if(ball && collision_circle(gameObjects.cannon_ball,ball)){
                    return ball.id
                }
            }
            return -1;
        }
        
    }

    function check_walls(){
        if(gameObjects.cannon_ball){
            if(gameObjects.cannon_ball.x<=gameObjects.wall_left.x+gameObjects.wall_left.width)
                return true;
            else if(gameObjects.cannon_ball.x+gameObjects.cannon_ball.width>=gameObjects.wall_right.x)
                return true;
            return false;
        }
    }
}

function check_collision_ghost(){
    /*
    if(gameObjects.ball_mark){
        gameObjects.ball_mark.x = 500;
        gameObjects.ball_mark.y = 500;
        gameObjects.ball_mark.update_center()
        gameObjects.ball_mark.update_element_position()
    }
    */
    if(gameObjects.cannon_ball_ghost != null)
        gameObjects.cannon_ball_ghost.update_center()
    if(gameObjects.cannon_ball_ghost && (gameObjects.cannon_ball_ghost.center_y>1000 || gameObjects.cannon_ball_ghost.center_y < 0)){
        clearInterval(trace_interval)
        gameObjects.cannon_ball_ghost = null;
    }
    // First: Collision with walls
    if(check_walls()){
        gameObjects.cannon_ball_ghost.direction *= -1
        gameObjects.cannon_ball_ghost.calc_change()
    }

    let id = check_balls()
    if(id > -1){
        clearInterval(trace_interval)
        mark_prediction(gameData.ballsDict.get(id),get_angle(gameData.ballsDict.get(id),gameObjects.cannon_ball_ghost))
        gameObjects.cannon_ball_ghost = null;
    }


    function check_walls(){
        if(gameObjects.cannon_ball_ghost){
            if(gameObjects.cannon_ball_ghost.x<=gameObjects.wall_left.x+gameObjects.wall_left.width)
                return true;
            else if(gameObjects.cannon_ball_ghost.x+gameObjects.cannon_ball_ghost.width>=gameObjects.wall_right.x)
                return true;
            return false;
        }
    }

    /**
     * Returns id of ball in the collision
     */
    function check_balls() {
        if(gameObjects.cannon_ball_ghost){
            for (ball of gameData.ballsDict.values()){
                if(ball && collision_circle(gameObjects.cannon_ball_ghost,ball)){
                    return ball.id
                }
            }
            return -1;
        }
        
    }
    
}
/**
 * Create left and right walls
 */
function generate_walls(){
    gameObjects.wall_left = get_wall(layoutData.wall.left_x,layoutData.wall.y)
    gameObjects.wall_right = get_wall(layoutData.wall.right_x,layoutData.wall.y)

    document.body.appendChild(gameObjects.wall_left.element)
    document.body.appendChild(gameObjects.wall_right.element)

    function get_wall(x,y) {
        let temp = new BaseObject()
        temp.x = x;
        temp.y = y;
        temp.width = layoutData.wall.width;
        temp.height = layoutData.wall.height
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
            let ball_y = CREATION_Y + (layoutData.ball.height - 5) * i;
            let ball_x;
            if(i % 2 == 0)
                ball_x = CREATION_X + layoutData.ball.width * j
            else 
                ball_x = CREATION_X + (layoutData.ball.width/2) + (layoutData.ball.width) * j
            let noise = perlin.get(ball_x/100,ball_y/100)
            if(noise>0.1)
                continue;
            let new_ball = new Ball(id)
            gameData.ballsDict.set(id,new_ball)
            if(noise<COLOR_GROUP_BASE)
                gameData.ballsDict.get(id).color="red"
            if(noise>COLOR_GROUP_BASE && noise<COLOR_GROUP_BASE+COLOR_GROUP_OFFSET)
                gameData.ballsDict.get(id).color="blue"
            if(noise>COLOR_GROUP_BASE+COLOR_GROUP_OFFSET)
                gameData.ballsDict.get(id).color="green"
            gameData.ballsDict.get(id).x = ball_x
            gameData.ballsDict.get(id).y = ball_y

            gameData.ballsDict.get(id).update_center()
            
            id++;
            //console.log(balls[id].center_x,balls[id].center_y)
        }
    }

    for (let ball of gameData.ballsDict.values()){
        ball.element = ball.create_element(["ball"])
        ball.element.textContent = ball.id + ""
        document.body.appendChild(ball.element)
    }
}
/**
 * Calculates which balls are neighbors. Neighbors are stored in in "adjacent" in Ball.
 */
async function group_balls(){ //TODO: This is not working properly with continous creation, next fix
    for (let prime_ball of gameData.ballsDict.values()){
        if(!prime_ball)
            continue;
        else if(!prime_ball.isKillable)
            continue;
        prime_ball.adjacent = [];
        for(let sec_ball of gameData.ballsDict.values()){
            if(sec_ball.isKillable && prime_ball !== sec_ball){
                let distance = get_hypo(prime_ball.center_x,prime_ball.center_y,sec_ball.center_x,sec_ball.center_y)
                if( distance > 0 && distance < layoutData.ball.width + layoutData.ball.width/10){
                    prime_ball.adjacent.push(sec_ball)
                }
            }
        }
    }
}

function sort_compare(a,b){
    return a-b;
}

async function destroy_clusters(){
    let subclusters = []
    for(let ball of snapshotCluster){
        if(ball && !ball.isMarked){
            let tempArr = []
            let tallySignal = new ClusterTallySignal(ball,tempArr)
            await tallySignal.propagate(ball,tempArr)
            subclusters.push(tempArr)
        }
    }
    await reset_marks()
    if(subclusters.length<2)
        return;
    let save_cluster_index = compare_clusters(subclusters)
    //console.log(subclusters)
    //console.log("Save cluster", save_cluster_index)
    for(let i = 0;i<subclusters.length;i++){
        if(i===save_cluster_index){
            continue;
        }
        else{
            for(let ball of subclusters[i]){
                if(ball && ball.isKillable){
                    /*
                    ball.color = "grey"
                    ball.update_element_color();
                    */
                    if(gameFlags.useDeathParticles)
                        requestAnimationFrame((t) => ball.death_animation(t))
                    gameData.ballsDict.delete(ball.id)
                    gameData.score+=100;
                    document.getElementById("score").textContent = "" + gameData.score;
                }
                
            }
        }

    }
}

/**
 * Returns the index of the subcluster to not delete.
 * First compares max height.
 * If max heights are equal, cluster size is used.
 * @param {*} clusters
 * @returns 
 */
function compare_clusters(clusters){
    let max_heights = [] // Store max(min) height for each subcluster
    for(let i = 0;i<clusters.length;i++){
        let max_height = 9999;
        for(let ball of clusters[i]){
            if(ball.y<max_height)
                max_height=ball.y   
        }
        max_heights.push(max_height)
    }
    let min = Math.min(...max_heights) // Get the maximum (minimum) height of all subclusters
    let occurences = get_occurences(min,max_heights); // Get indicies where max (min) height occurs, index corresponds to subcluster
    if(occurences.length===1)
        return occurences[0] // If only 1 occurence -> one subcluster higher than the rest
    else{
        let temp = []
        for(let index of occurences){
            clusters[index].push(index); // Push cluster index to end of cluster array to store original index
            temp.push(clusters[index])
        }
        temp.sort((a,b) => b.length - a.length); // Sort cluster arrays
        return temp[0][temp[0].length-1] // Return the orignal index of the longest array (stored at the end of the array)

    }
}

/**
 * Returns the indicies of each occurence of the value in the array
 * @param {*} value
 * @param {*} array
 * @returns
 */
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
    for(let ball of gameData.ballsDict.values()){
        if(ball.clusterId===clusterId)
            clusterBalls.push(ball)
    }
    return clusterBalls;
}


async function calculate_clusters() {
    for(let ball of gameData.ballsDict.values()){
        if (ball && !ball.isMarked){
            let clusterSignal = new ClusteringSignal(ball,gameData.cluster_id_counter)
            await clusterSignal.propagate()
            gameData.cluster_id_counter++;
        }
    }
    reset_marks();
}
/* 
Generate 1 row of balls at a time
Use virtual coordinates to interact with noise
*/
function generate_balls2(){
    let count = CREATION_COUNT
    gameData.new_balls = []
    for (let i = 0;i<count;i++){
        let id = gameData.ball_id_counter;
        let ball_y = layoutData.spawn.y + (layoutData.ball.height - layoutData.ball.height/5);
        let ball_x;
        if(gameData.row_counter % 2 == 0)
            ball_x = layoutData.spawn.x + (layoutData.ball.width * i)
        else 
            ball_x = layoutData.spawn.x + (layoutData.ball.width/2) + (layoutData.ball.width * i)
        let noise = perlin.get((ball_x*gameData.row_counter)/100,(ball_y*gameData.row_counter)/100)
        if(noise>0.1)
            continue;
        let new_ball = new Ball(id)
        gameData.ballsDict.set(id,new_ball)
        gameData.new_balls.push(new_ball);
        if(noise<COLOR_GROUP_BASE)
            gameData.ballsDict.get(id).color=Colors.BLUE.value
        if(noise>COLOR_GROUP_BASE && noise<COLOR_GROUP_BASE+COLOR_GROUP_OFFSET)
            gameData.ballsDict.get(id).color=Colors.RED.value
        if(noise>COLOR_GROUP_BASE+COLOR_GROUP_OFFSET)
            gameData.ballsDict.get(id).color=Colors.GREEN.value
        gameData.ballsDict.get(id).x = ball_x
        gameData.ballsDict.get(id).y = ball_y

        gameData.ballsDict.get(id).update_center()
        gameData.ballsDict.get(id).element = gameData.ballsDict.get(id).create_element(["ball"])
        gameData.ballsDict.get(id).element.textContent = id + ""
        
        gameData.ball_id_counter++;
    }
    gameData.row_counter++;

    for(let i = gameData.ball_id_counter-(count);i<gameData.ball_id_counter;i++){
        if(gameData.ballsDict.get(i)){
           
        }
    }
}
/**
 * Picks random property from an object. Used for color randomization.
 * Taken from: https://stackoverflow.com/questions/2532218/pick-random-property-from-a-javascript-object
 */
function random_property (obj) {
      var keys = Object.keys(obj);
      return obj[keys[ keys.length * Math.random() << 0]]
    }

function get_angle(object1,object2){
    let pos_x = object1.center_x - object2.center_x;
    let pos_y = object1.center_y - object2.center_y;
    let deg = Math.atan2(pos_y,pos_x) * (180 / Math.PI);
    if(deg<0)
        return 360+deg
    return deg;
}

function determine_zone(ball,angle){
    let height_offset = (layoutData.ball.height - layoutData.ball.height/5);
    let width_offset = (layoutData.ball.width - layoutData.ball.width/2)
    if(angle>=270&&angle<330) //Upper left
        return {x: ball.x - width_offset, y: ball.y + height_offset}
    else if(angle>=330||(angle<30)) //Middle left
        return {x: ball.x - layoutData.ball.width, y: ball.y}
    else if(angle>=30&&angle<90) // Lower left
        return {x: ball.x - width_offset, y: ball.y - height_offset}
    else if(angle>=210&&angle<270) // Upper right
        return {x: ball.x + width_offset, y: ball.y + height_offset}
    else if(angle>=150&&angle<210) // Middle right
        return {x: ball.x + layoutData.ball.width, y: ball.y}
    else if(angle>=90&&angle<150) // Lower right
        return {x: ball.x + width_offset, y: ball.y - height_offset}

}
function paste_ball(ball,angle){
    let new_ball = new Ball()
    new_ball.id = gameData.ball_id_counter++;
    new_ball.color = gameObjects.cannon_ball.color
    new_ball.isKillable = true;
    let res = determine_zone(ball,angle)
    gameData.ballsDict.set(new_ball.id,new_ball)
    new_ball.x = res.x;
    new_ball.y = res.y;
    new_ball.update_center()
    //new_ball.element = new_ball.create_element(["ball"])
    group_balls()
    calculate_clusters()

    //document.body.appendChild(new_ball.element)

}

function mark_prediction(ball,angle){
    if(gameObjects.ball_mark == null){
        gameObjects.ball_mark = new Ball()
        gameObjects.ball_mark.id = -10;
        gameObjects.ball_mark.element = gameObjects.ball_mark.create_element(["ball"])
        gameObjects.ball_mark.element.src = "../static/images/ball16_dotted.png"
        gameObjects.ball_mark.update_center()
        gameObjects.ball_mark.element.setAttribute("id","mark")
        document.body.appendChild(gameObjects.ball_mark.element)
    }
    let res = determine_zone(ball,angle)
    gameObjects.ball_mark.x = res.x;
    gameObjects.ball_mark.y = res.y;
    gameObjects.ball_mark.update_center()
    gameObjects.ball_mark.update_element_position()
    
}


function init_reticle() {
    let value = 0;
    let timer;
    window.addEventListener("mousemove",(event)=>{
        clearTimeout(timer)
        timer = setTimeout(() => {
            gameObjects.cannon.shoot_ghost(event)
        }, 50);
        //document.getElementById("sampleText").textContent=value++;
        
    })
}

function init_background_rotation(){
    let deg = 5;
    let angles = {
        base: 0,
        clouds3_1: 0,
        clouds3_2: 0,
        clouds4: 0,
        clouds5: 0,
        clouds6: 0,
    }
    gameData.intervals.push(setInterval(() => {
        document.getElementById("backgroundBase").style.transform = "rotate(" + angles.base + "deg)"
        angles.base += 0.1
    }, 100))
    gameData.intervals.push(setInterval(() => {
        document.getElementById("clouds3_1").style.transform = "rotate(" + angles.clouds3_1 + "deg)"
        angles.clouds3_1 -= 0.3
    }, 75));
    gameData.intervals.push(setInterval(() => {
        document.getElementById("clouds3_2").style.transform = "rotate(" + angles.clouds3_2 + "deg)"
        angles.clouds3_2 -= 0.1
    }, 200));
    gameData.intervals.push(setInterval(() => {
        document.getElementById("clouds4").style.transform = "rotate(" + angles.clouds4 + "deg)"
        angles.clouds4 -= 0.1
    }, 50));
    gameData.intervals.push(setInterval(() => {
        document.getElementById("clouds5").style.transform = "rotate(" + angles.clouds5 + "deg)"
        angles.clouds5 -= 0.1
    }, 80))
    gameData.intervals.push(setInterval(() => {
        document.getElementById("clouds6").style.transform = "rotate(" + angles.clouds6 + "deg)"
        angles.clouds6 -= 0.1
    }, 150))

}

function cancel_background_rotation(){
    if(gameData.intervals){
        for(let interval of gameData.intervals)
            clearInterval(interval)
    }
}

function spawn_trace(){
    let new_trace = document.createElement("div")
    new_trace.classList.add("traceParticle")
    new_trace.style.left = gameObjects.cannon_ball_ghost.center_x - 5 + "px"
    new_trace.style.top = gameObjects.cannon_ball_ghost.center_y - 5 + "px"
    traces.push(new_trace)
    document.getElementById("traceContainer").appendChild(new_trace)
}

function delete_traces(){
    if(gameObjects.ball_mark){
        gameObjects.ball_mark.x = -100; // Any coords to put them off-screen
        gameObjects.ball_mark.y = -100;
        gameObjects.ball_mark.update_center()
        gameObjects.ball_mark.update_element_position()
    }
    for(let trace of traces){
        trace.remove()
    }
}

/**
 * Sets a cookie based on the current gamedata in order to store the current gamestate clientside
 */
function save_gamestate(){
    gameData.stock = gameObjects.cannon.stock;
    let gameData_intermediary = { ...gameData };
    gameData_intermediary.ballsDict = new Map(gameData.ballsDict) // Make new map, notation above didn't work expected (does not duplicate Map values)
    for(let ball of gameData_intermediary.ballsDict.values()){
        ball.adjacent = [] // Remove adjacent to avoid circular references
    }
    gameData_intermediary.ballsDict = Array.from(gameData_intermediary.ballsDict)

    document.cookie = "gameData=" + JSON.stringify(gameData_intermediary)
    let gameFlags_intermediary = { ...gameFlags }
    delete gameFlags_intermediary.paused;
    delete gameFlags_intermediary.useRestored;
    document.cookie = "gameFlags=" + JSON.stringify(gameFlags_intermediary)
}

/**
 * Uses data set by save_gamestate() to restore the saved gamestate
 */
function restore_gamestate(){
    /**
     * Recreate balls
     * Set score
     */
    let cookies = decodeURIComponent(document.cookie).split(';')
    let gameData_intermediary;
    gameFlags.useRestored = false;
    for(let cookie of cookies){
        let name = cookie.substring(0,cookie.indexOf('=')).trim()
        if(name=="gameData"){
            gameData_intermediary = JSON.parse(cookie.substring(cookie.indexOf('=')+1))
            gameFlags.useRestored = true;
            for(let entry of gameData_intermediary.ballsDict){
                let new_ball = new Ball(entry[1].id)
                new_ball.color = entry[1].color;
                new_ball.isMarked = entry[1].isMarked;
                new_ball.isKillable = entry[1].isKillable;
                new_ball.x = entry[1].x;
                new_ball.y = entry[1].y;
                new_ball.update_center()
                new_ball.draw_sprite()
                gameData.ballsDict.set(entry[0],new_ball)
            }
            gameData.ball_id_counter = gameData_intermediary.ball_id_counter;
            gameData.cluster_id_counter = gameData_intermediary.cluster_id_counter;
            gameData.row_counter = gameData_intermediary.row_counter;
            gameData.score = gameData_intermediary.score;
            //gameData.new_balls = [ ...gameData_intermediary.new_balls ]
            for(let entry of gameData_intermediary.new_balls){
                gameData.new_balls.push(gameData.ballsDict.get(entry.id))
            }
            gameData.stock = gameData_intermediary.stock;
            group_balls()
            calculate_clusters()

        }
        else if(name=="gameFlags"){
            gameFlags_intermediary = JSON.parse(cookie.substring(cookie.indexOf('=')+1))
            gameFlags.useAimGuide = gameFlags_intermediary.useAimGuide;
            gameFlags.useAnimatedBackground = gameFlags_intermediary.useAnimatedBackground;
            gameFlags.useDeathParticles = gameFlags_intermediary.useDeathParticles

        }
     }
    /*
    gameData.ballsDict.get(id).update_center()
    gameData.ballsDict.get(id).element = gameData.ballsDict.get(id).create_element(["ball"])
    gameData.ballsDict.get(id).element.textContent = id + ""
    document.body.appendChild(gameData.ballsDict.get(id).element)
    */
}

function init_interface(){
    let switchAim = document.getElementById("switchUseAimGuide")
    let switchAnimatedBackground = document.getElementById("switchUseAnimatedBackground")
    let switchDeathParticles = document.getElementById("switchUseDeathParticles")
    if(gameFlags.useAimGuide)
        switchAim.checked = true;
    if(gameFlags.useAnimatedBackground){
        switchAnimatedBackground.checked = true;
        init_background_rotation()
    }
    if(gameFlags.useDeathParticles)
        switchDeathParticles.checked = true;
    const modal = new bootstrap.Modal(document.getElementById("settingsModal")) // jQuery reference API removed :D
    if(gameData.user_mode == MODE_PORTRAIT){document.getElementById("menuBtn").addEventListener("click",()=>{
       modal.show()
        gameFlags.paused = true;
        delete_traces() 
    })}
    else{
        document.addEventListener("keypress",(event)=>{
            if(event.key === 'm'){
                modal.show()
                gameFlags.paused = true;
                delete_traces()
            }
        })
    }
    document.getElementById("settingsModal").addEventListener("hidden.bs.modal",()=>{
        setTimeout(() => {
            gameFlags.paused = false;
            let gameFlags_intermediary = { ...gameFlags }
            delete gameFlags_intermediary.paused;
            delete gameFlags_intermediary.useRestored;
            document.cookie = "gameFlags=" + JSON.stringify(gameFlags_intermediary)
        }, 5);
    })
    switchAim.addEventListener("change",()=>{
        if(switchAim.checked)
                gameFlags.useAimGuide = true
        else
                gameFlags.useAimGuide = false;
    })
    switchAnimatedBackground.addEventListener("change",()=>{
        if(switchAnimatedBackground.checked){
            gameFlags.useAnimatedBackground = true;
            init_background_rotation()
        }
        else{
            console.log("cancel")
            gameFlags.useAnimatedBackground = false;
            cancel_background_rotation()
        }

    })
    switchDeathParticles.addEventListener("change",()=>{
        if(switchDeathParticles.checked)
            gameFlags.useDeathParticles = true;
        else
            gameFlags.useDeathParticles = false;
    })
    setInterval(() => {
        document.getElementById("score").textContent = gameData.score + ""
    }, 1000);
}

function animation_test(timestamp_base){
    let ctx = canvas.getContext('2d')
    let k = 0;
    let moved = 0;
    let zero = timestamp_base;
    requestAnimationFrame(animate)
    function animate(timestamp){
        k = Math.floor((timestamp-zero)/ANIMATION_FRAME_TIMING)
        if(k<ANIMATION_DURATION){
            ctx.clearRect(0,0,canvas.width,canvas.height)
            if(isMoving && moved < layoutData.ball.height-(layoutData.ball.height/10))
                moved += MOVE_PIXELS;
            for(let ball of gameData.ballsDict.values()){
                if(isMoving && ball.isKillable && moved < layoutData.ball.height-(layoutData.ball.height/10)){
                    ball.y += MOVE_PIXELS;
                    ball.update_center();
                }
                ball.draw_sprite()
            }
            requestAnimationFrame(animate)
        }

    }
}

function preload_ball_sprites(){
    for(let attribute of Object.values(Colors)){
        const temp_canvas = document.createElement("canvas")
        temp_canvas.width = BALL_SPRITE_WIDTH;
        temp_canvas.height = BALL_SPRITE_HEIGHT;

        const ctx = temp_canvas.getContext('2d')
        ctx.filter = "hue-rotate(" + attribute.value + ")";
        ctx.drawImage(ball_sprite,0,0,BALL_SPRITE_WIDTH,BALL_SPRITE_HEIGHT)
        console.log(temp_canvas.toDataURL())

        ball_sprites.set(attribute.value,temp_canvas)
    }
}

/*
Plan: Use a map: key -> hue, value -> 2d array containing the different versions
*/
async function preload_animations(){
    let temp_arr = []
    let temp_arr_2d = []
    for(let attribute of Object.values(Colors)){
        temp_arr_2d = []
        for(let i_animation = 1;i_animation <= ANIMATIONS_COUNT;i_animation++){
            temp_arr = []
            for(let i_frame = 1;i_frame <= ANIMATIONS_FRAMES;i_frame++){
                let frame_string = String(i_frame).padStart(2,'0')
                
                const temp_canvas = await new Promise((resolve) => {
                    let temp_img = new Image()
                    temp_img.src = "static/images/" + i_animation + "/" + "00" + frame_string + ".png"
                    temp_img.onload = () => { // Needs to be async since images load too slow
                        const canvas = document.createElement("canvas")
                        canvas.width = DEATH_ANIMATION_WIDTH; // image width
                        canvas.height = DEATH_ANIMATION_HEIGHT; // image height
                        const ctx = canvas.getContext("2d")
                        ctx.imageSmoothingEnabled = false;
                        ctx.filter = "hue-rotate(" + attribute.value + ")";
                        ctx.drawImage(temp_img,0,0,DEATH_ANIMATION_WIDTH,DEATH_ANIMATION_HEIGHT)
                        resolve(canvas)
                    }
                })

                temp_arr.push(temp_canvas)
            }
            temp_arr_2d.push(temp_arr)
            animations.push(temp_arr)
        }
        death_animations.set(attribute.value,temp_arr_2d)
    }
}

/**
 * Function used to animate either cannon ball or cannon ball ghost (TODO)
 */
function move_cannon_ball(timestamp_base, target, type ){
    let ctx = canvas_top.getContext('2d')
    ctx.imageSmoothingEnabled = false
    requestAnimationFrame((t) => animate(t,timestamp_base))
    function animate(timestamp,timestamp_previous){
        let delta = (timestamp-timestamp_previous)/ANIMATION_FRAME_TIMING
        ctx.clearRect(0,0,canvas_top.width,canvas_top.height)
        if(type === IS_CANNON_BALL && !gameObjects.cannon_ball)
            return;
        else if (type === IS_CANNON_BALL_GHOST && !gameObjects.cannon_ball_ghost)
            return;
        target.x += target.change_x * delta;
        target.y += target.change_y * delta;
        ctx.drawImage(ball_sprites.get(target.color),target.x,target.y,target.width,target.height)
        requestAnimationFrame((t) => animate(t,timestamp))
    }
}

function calculate_layout(){
    if(client_width > client_height)
        gameData.user_mode = MODE_LANDSCAPE;
    else
        gameData.user_mode = MODE_PORTRAIT

    if(gameData.user_mode === MODE_LANDSCAPE)
        layout_landscape()
    else if(gameData.user_mode === MODE_PORTRAIT)
        layout_portrait()
}

function layout_landscape(){
    let side = (client_width/4)/(CREATION_COUNT + 0.5) // Add .5 since one row is adjusted .5 balls
    
    // Spawn
    layoutData.spawn.x = (client_width/2)-(side*3.75)
    layoutData.spawn.y = client_height/100;
    let spawn_width = side * 7.5

    // Walls
    layoutData.wall.height = client_height-(client_height/4);
    layoutData.wall.width = client_width/100;
    layoutData.wall.y = client_height/8;
    layoutData.wall.left_x = (client_width/2)-(spawn_width/2)-layoutData.wall.width
    layoutData.wall.right_x = (client_width/2)+(spawn_width/2)

    // Ball
    layoutData.ball.width = side;
    layoutData.ball.height = side;

    // Cannon
    layoutData.cannon.width = client_height/7;
    layoutData.cannon.height = client_height/7;
    layoutData.cannon.x = client_width/2-layoutData.cannon.width;
    layoutData.cannon.y = client_height-(client_height/5);

    
}

function layout_portrait(){
    // Spawn
    layoutData.spawn.x = client_width/30*2
    layoutData.spawn.y = client_height/100;

    // Walls
    layoutData.wall.height = client_height-(client_height/4);
    layoutData.wall.width = client_width/30;
    layoutData.wall.y = client_height/8;
    layoutData.wall.left_x = client_width/30;
    layoutData.wall.right_x = client_width-(client_width/30)-layoutData.wall.width

    // Ball
    let side = (client_width - (client_width/30)*4)/(CREATION_COUNT + 0.5) // Add .5 since one row is adjusted .5 balls
    layoutData.ball.width = side;
    layoutData.ball.height = side;

    // Cannon
    layoutData.cannon.width = client_height/6;
    layoutData.cannon.height = client_height/6;
    layoutData.cannon.x = client_width/2-layoutData.cannon.width;
    layoutData.cannon.y = client_height-(client_height/5);
}


