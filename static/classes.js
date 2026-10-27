class BaseObject {
  constructor() {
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
    this.center_x = this.x + this.width / 2;
    this.center_y = this.y + this.height / 2;
  }
  update_element_position() {
    this.element.style.top = this.y + "px";
    this.element.style.left = this.x + "px";
  }
  update_element_dimensions(){
    this.element.style.width = this.width + "px";
    this.element.style.height = this.height + "px";
  }
  update_element_color(){
    this.element.style.backgroundColor = this.color;
  }
  
  create_element(classes) {
    let temp = document.createElement("div");
    for (let classname of classes) {
      temp.classList.add(classname);
    }
    temp.style.width = this.width + "px";
    temp.style.height = this.height + "px";
    temp.style.top = this.y + "px";
    temp.style.left = this.x + "px";
    temp.style.backgroundColor = this.color;
    return temp;
  }
}

class Ball extends BaseObject {
  constructor(id) {
    super();
    this.id = id;
    this.clusterId;
    this.width = BALL_WIDTH;
    this.height = BALL_HEIGHT;
    this.color = "0deg"
    this.isMarked = false;
    this.isKillable = false;
    this.adjacent = [];
    this.isMoving = false;

  }
  create_element(classes) {
    let temp;
    if(DEBUG_SHOW_BALL_DATA){
      temp = document.createElement("div")
      temp.classList.add("ballDebug")
      temp.textContent += this.id + this.isKillable.toString()
    }
    else{
      temp = document.createElement("img");
      temp.src = "../static/images/ball16.png"
    }
    temp.style.filter = "hue-rotate(" + this.color + ")"
    temp.style.width = this.width + "px";
    temp.style.height = this.height + "px";
    temp.style.top = this.y + "px";
    temp.style.left = this.x + "px";
    for (let classname of classes) {
      temp.classList.add(classname);
    }
    return temp;
  }

  move_down(steps) {
    this.isMoving = true
    let moved = 0;
    let interval = setInterval(() => {
      if (moved < MOVE_LENGTH * steps) {
        this.y += MOVE_PIXELS;
        this.element.style.top = this.y + "px";
        moved += MOVE_PIXELS;
      } else {
        clearInterval(interval);}
        this.update_center();
        this.isMoving = false;
    }, MOVE_INTERVAL);

  }

  draw_sprite(){
    let ctx = canvas.getContext('2d')
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(ball_sprites.get(this.color),this.x,this.y,this.width,this.height)
  }

  death_animation(timestamp_base){
    let ctx = canvas.getContext('2d')
    let k;
    let random = Math.round((Math.random()*4))
    let color = this.color
    let center_x = this.center_x;
    let center_y = this.center_y;
    let zero = timestamp_base
    requestAnimationFrame(animation)
    function animation(timestamp){
      k = Math.floor((timestamp-zero)/ANIMATION_FRAME_TIMING)+1 //Should restrain the timing to 60hz. +1 since frames are 1-20.
        if(k>=0 && k<20){
            let width = DEATH_ANIMATION_WIDTH * DEATH_ANIMATION_SCALE;
            let height = DEATH_ANIMATION_HEIGHT * DEATH_ANIMATION_SCALE;
            ctx.imageSmoothingEnabled = false;
            ctx.drawImage(death_animations.get(color)[random][k],center_x-(width/2),center_y-(BALL_HEIGHT/2),91*3,190*3)
            requestAnimationFrame(animation)
          }

    }
  }
}

class Cannon extends BaseObject {
  constructor() {
    super();
    this.width = CANNON_WIDTH;
    this.height = CANNON_HEIGHT;
    this.x = CANNON_X;
    this.y = CANNON_Y;
    this.stock = [];
    this.stock_elements = [];
    this.color = "black";
    this.rotation = this.rotation.bind(this);
    this.shoot = this.shoot.bind(this);

    this.update_center();
  }
  rotation(event) {
    if(gameFlags.paused)
      return;
    let pos_x = event.x - this.center_x;
    let pos_y = event.y - this.center_y;
    let deg = (Math.atan2(pos_y,pos_x) * (180 / Math.PI) + 90);

    if (this.element) this.element.style.transform = "rotate(" + deg + "deg)";
  }
  shoot(event) {
    if(gameFlags.paused)
      return;
    /*
        Get direction
        Create CannonBall at Cannon
        CannonBall moves in direction
        */

    if (gameObjects.cannon_ball) return;
    this.element.children[0].style.filter = "brightness(0)"
    let x = this.center_x - event.x;
    let y = this.center_y - event.y;
    let angle = Math.atan2(x, y)
    gameObjects.cannon_ball = new CannonBall();
    gameObjects.cannon_ball.direction = angle;
    gameObjects.cannon_ball.color = this.stock.shift().value
    this.stock_load()
    gameObjects.cannon_ball.x = this.center_x - BALL_HEIGHT / 2;
    gameObjects.cannon_ball.y = this.center_y - BALL_WIDTH / 2;
    gameObjects.cannon_ball.update_center();
    gameObjects.cannon_ball.calc_change();
    gameObjects.cannon_ball.element = gameObjects.cannon_ball.create_element(["ball"]);
    document.body.appendChild(gameObjects.cannon_ball.element);

    setInterval(gameObjects.cannon_ball.move, 3);
  }

  shoot_ghost(event){
    if(gameFlags.paused || !gameFlags.useAimGuide)
      return;
    delete_traces()
    if(gameObjects.cannon_ball_ghost){
      gameObjects.cannon_ball_ghost.x = gameObjects.cannon.center_x - BALL_HEIGHT / 2;
      gameObjects.cannon_ball_ghost.y = gameObjects.cannon.center_y - BALL_WIDTH / 2;
      let x = this.center_x - event.x;
      let y = this.center_y - event.y;
      let angle = Math.atan2(x, y)
      gameObjects.cannon_ball_ghost.direction = angle;
      gameObjects.cannon_ball_ghost.update_center();
      gameObjects.cannon_ball_ghost.calc_change();
    }
    else{
      let x = this.center_x - event.x;
      let y = this.center_y - event.y;
      let angle = Math.atan2(x, y)
      gameObjects.cannon_ball_ghost = new CannonBall();
      gameObjects.cannon_ball_ghost.direction = angle;
      gameObjects.cannon_ball_ghost.velocity = GHOST_VELOCITY
      gameObjects.cannon_ball_ghost.x = this.center_x - BALL_HEIGHT / 2;
      gameObjects.cannon_ball_ghost.y = this.center_y - BALL_WIDTH / 2;
      gameObjects.cannon_ball_ghost.update_center();
      gameObjects.cannon_ball_ghost.calc_change();
      gameObjects.cannon_ball_ghost.element = gameObjects.cannon_ball_ghost.create_element(["ball"])
      document.body.appendChild(gameObjects.cannon_ball_ghost.element)
      setInterval(gameObjects.cannon_ball_ghost.move, 3);
      trace_interval = setInterval(spawn_trace,1);
    }
    
  }

  stock_load(){
    for(let i = 0;i<4;i++){
      if(DEBUG_USE_HARDCODE_STOCK)
        this.stock.push(Colors.GREEN)
      else{
        if(this.stock[i]==null){
          this.stock.push(random_property(Colors))
          
        }
      }
    }
    document.getElementById("currentColor").textContent = this.stock[0].name
    let delay = 500;
    for(let i = 0;i<4;i++){
      setTimeout(() => {
        this.element.children[i].style.filter = "hue-rotate(" + this.stock[i].value + ")"
      }, delay);
      delay+=200
    }
    //this.element.children[1].style.filter = "hue-rotate(" + this.stock[0].value + ")"
    
  }

  create_element(classes) {
    let temp = document.createElement("div")
    let cannon = document.createElement("img")
    cannon.src = "static/images/cannon/cannon.png"
    cannon.style.width = this.width + "px"
    cannon.style.height = this.height + "px"
    for(let i = 0;i<4;i++){
      let stock_element = document.createElement("img")
      stock_element.src = "static/images/cannon/cannon_c" + i + ".png"
      stock_element.style.width = this.width + "px"
      stock_element.style.height = this.height + "px"
      stock_element.setAttribute("id","stock" + i)
      stock_element.classList.add("cannon")
      temp.appendChild(stock_element)
      this.stock_elements[i-1] = stock_element;
    }
    /*
    let stock = document.createElement("img")
    stock.src="static/images/cannon_test_charge.png"
    stock.style.width = this.width + "px"
    stock.style.height = this.height + "px"
    stock.setAttribute("id","stock")
    */
    temp.style.top = this.y + "px";
    temp.style.left = this.x + "px";
    temp.style.width = this.width + "px"
    temp.style.height = this.height + "px"
    temp.appendChild(cannon)
    //temp.appendChild(stock)
    cannon.classList.add("cannon");
    //stock.classList.add("cannon")
    for (let classname of classes) {
      temp.classList.add(classname);

    }
    return temp;
  }


}

class CannonBall extends BaseObject {
  constructor() {
    super();
    this.velocity = CANNONBALL_VELOCITY;
    this.direction; // Radians
    this.change_x;
    this.change_y;
    this.color = "blue";
    this.width = BALL_WIDTH;
    this.height = BALL_HEIGHT;

    this.move = this.move.bind(this);
  }

  /*
    change_y = sin (deg) * hyp
    change_x = cos (deg) * hyp
    */
  calc_change() {
    this.change_y = Math.cos(this.direction) * this.velocity * -1;
    this.change_x = Math.sin(this.direction) * this.velocity * -1;
  }

  move() {
    this.x += this.change_x;
    this.y += this.change_y;
    if(this.element){
      this.element.style.top = this.y + "px";
      this.element.style.left = this.x + "px";
    }
  }
  create_element(classes) {
    let temp;
    if(DEBUG_SHOW_BALL_DATA){
      temp = document.createElement("div")
      temp.classList.add("ballDebug")
    }
    else{
      temp = document.createElement("img");
      temp.src = "../static/images/ball16.png"
    }
    temp.style.filter = "hue-rotate(" + this.color + ")"
    temp.style.width = this.width + "px";
    temp.style.height = this.height + "px";
    temp.style.top = this.y + "px";
    temp.style.left = this.x + "px";
    for (let classname of classes) {
      temp.classList.add(classname);
    }
    return temp;
  }
}
class Signal {
  constructor(ball) {
    this.currentBall = ball;
  }

  async propagate() {
    this.currentBall.isMarked = true;
    if(this.currentBall.adjacent){
      for(let element of this.currentBall.adjacent){
        if (
          element &&
          !element.isMarked &&
          element.isKillable &&
          element.color === this.currentBall.color
        ) {
          element.isMarked = true;
          let temp = new Signal(element)
          temp.propagate()
        }
      }
    }
    
    if(gameData.ballsDict.get(this.currentBall.id).isKillable){
      setTimeout(() => {     
        if(gameFlags.useDeathParticles){
          let ball = gameData.ballsDict.get(this.currentBall.id)
          requestAnimationFrame((t) => ball.death_animation(t))
        }
        gameData.ballsDict.delete(this.currentBall.id)
        gameData.score += 100;
      }, signal_timeout);
      signal_timeout+=10;

    }
  }
}

class ClusteringSignal {
  constructor(ball,clusterId) {
    this.currentBall = ball;
    this.clusterId = clusterId
  }
  async propagate() {
    if(this.currentBall && this.currentBall.isKillable){
      this.currentBall.isMarked = true;
      //this.currentBall.element.textContent = this.currentBall.id + "-" + this.clusterId
      this.currentBall.clusterId = this.clusterId;
      for(let element of this.currentBall.adjacent){
        if (element && !element.isMarked) {
          let temp = new ClusteringSignal(element,this.clusterId)
          await temp.propagate()
        }
      }
    }
  }
}

class ClusterTallySignal{
  constructor(ball,array){
    this.currentBall = ball;
    this.array = array;
  }
  async propagate(){
    if(this.currentBall && !this.currentBall.isMarked){
      this.currentBall.isMarked=true;
      this.array.push(this.currentBall)
      for(let element of this.currentBall.adjacent){
        if (element && !element.isMarked) {
          let temp = new ClusterTallySignal(element,this.array)
          await temp.propagate()
        }
      }
    }
  }
}
