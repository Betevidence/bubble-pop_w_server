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
    this.color = "red";
    this.isMarked = null;
    this.adjacent = [];
  }

  move_down(steps) {
    let moved = 0;
    let rate = 3;
    let interval = setInterval(() => {
      if (moved < 50 * steps) {
        this.y += rate;
        this.element.style.top = this.y + "px";
        moved += rate;
      } else clearInterval(interval);
    }, 50);

    this.update_center();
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
    this.color = "black";
    this.rotation = this.rotation.bind(this);
    this.shoot = this.shoot.bind(this);

    this.update_center();
  }
  rotation(event) {
    //console.log(event.x + " " + event.y)
    //console.log(this.center_x,this.center_y)
    let pos_x = event.x - this.center_x;
    let pos_y = event.y - this.center_y;
    let hypo = get_hypo(pos_x, pos_y, 0, 0);
    pos_x /= hypo;
    pos_y /= hypo;
    let tan_deg = pos_y / pos_x;
    let deg = Math.atan(tan_deg) * (180 / Math.PI);

    if (this.element) this.element.style.transform = "rotate(" + deg + "deg)";
  }
  shoot(event) {
    /*
        Get direction
        Create CannonBall at Cannon
        CannonBall moves in direction
        */

    if (cannon_ball) return;
    let adjacent = this.center_x - event.x;
    let opposite = this.center_y - event.y;
    let angle = Math.atan2(adjacent, opposite);
    cannon_ball = new CannonBall();
    cannon_ball.direction = angle;
    cannon_ball.x = this.center_x - BALL_HEIGHT / 2;
    cannon_ball.y = this.center_y - BALL_WIDTH / 2;
    cannon_ball.update_center();
    cannon_ball.calc_change();
    cannon_ball.element = cannon_ball.create_element(["ball"]);
    document.body.appendChild(cannon_ball.element);

    setInterval(cannon_ball.move, 5);

    //console.log(angle)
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
    this.element.style.top = this.y + "px";
    this.element.style.left = this.x + "px";
  }
}
class Signal {
  constructor(ball) {
    this.currentBall = ball;
  }

  propagate() {
    this.currentBall.isMarked = true;
    if(this.currentBall.adjacent){
      this.currentBall.adjacent.forEach((element) => {
      if (
        element &&
        !element.isMarked &&
        element.color == this.currentBall.color
      ) {
        element.isMarked = true;
        signals.push(new Signal(element));
        signals.at(-1).propagate();
      }
    });
    }
  
    ballsDict.get(this.currentBall.id).element.remove();
    ballsDict.delete(this.currentBall.id)
  }
}

class ClusteringSignal {
  constructor(ball,clusterId) {
    this.currentBall = ball;
    this.clusterId = clusterId
  }
  propagate() {
    if(this.currentBall){
      //currentCluster.push(this.currentBall.id)
      this.currentBall.isMarked = true;
      this.currentBall.element.textContent = this.currentBall.id + "-" + this.clusterId
      this.currentBall.clusterId = this.clusterId;
      this.currentBall.adjacent.forEach((element) => {
        if (element && !element.isMarked) {
          clusterSignals.push(new ClusteringSignal(element,this.clusterId))
          clusterSignals.at(-1).propagate()
        }
      });
    }
  }
}

class ClusterCheckSignal{
  constructor(ball){
    this.currentBall = ball;
  }
  propagate() {
    if(this.currentBall){
      this.currentBall.isMarked = true;
      checkCluster.push(this.currentBall.id)
      this.currentBall.adjacent.forEach((element) => {
        if (element && !element.isMarked) {
          clusterCheckSignals.push(new ClusterCheckSignal(element))
          clusterCheckSignals.at(-1).propagate()
        }
      });
    }
  }
}

class ClusterTallySignal{
  constructor(ball,array){
    this.currentBall = ball;
    this.array = array;
  }
  propagate(){
    if(this.currentBall && !this.currentBall.isMarked){
      this.currentBall.isMarked=true;
      this.array.push(this.currentBall)
      this.currentBall.adjacent.forEach((element) => {
        if (element && !element.isMarked) {
          let temp = new ClusterTallySignal(element,this.array)
          temp.propagate()
        }
      });
    }
  }
}
