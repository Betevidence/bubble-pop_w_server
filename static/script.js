let temp_div;
let deg = 0;
let center;
window.addEventListener("load",()=>{
    temp_div = document.createElement("div");
    temp_div.classList.add("cannon");
    document.body.appendChild(temp_div);
    window.addEventListener("mousemove",rotate_cannon);
    temp_center = document.createElement("div")
    temp_center.classList.add("show-center")
    document.body.appendChild(temp_center);
    
    center = get_center(temp_div);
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